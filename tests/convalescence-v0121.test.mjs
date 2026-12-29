import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {riskEvent,setRiskMode} from '../docs/aleas.mjs';
import {recoveryStatus,recoveryPay,recoveryMembers,planRecovery} from '../docs/convalescence.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {enroll} from '../docs/metiers.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {timeUse,extraJobs} from '../docs/foyer.mjs';
import {lastYearHighlights} from '../docs/carnet.mjs';
const first=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
const play=s=>E.choose(s,s.year,first(s));
function adult(region='village'){
 let s=E.create('Louise','f',region,'aise');
 while(s.year<1906)s=play(s);
 for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;
 s=enroll(s,s.year,s.actorId,'vente');
 while(s.year<1909)s=play(s);
 return s;
}
function target(s,predicate){
 s=setRiskMode(s,'gentle');
 for(let i=0;i<20000;i++){s.risks.seed='test-recovery-'+i;const d=riskEvent(s);if(predicate(d))return s;}
 throw Error('Tirage ciblé introuvable');
}
test('accident grave : salaire qualifié une seule fois, choix réversible, temps, prévision et import',()=>{
 let s=adult();
 s=enableBalance(activateTreasury(activateEconomy(s)));
 s=target(s,d=>d?.personId===s.actorId&&d.severity==='grave'&&d.kind!=='tb');
 s=play(s);const baseline=structuredClone(s.professional);
 const r=recoveryStatus(s);assert.equal(r.grave,true);assert.equal(r.percent,75);assert.deepEqual(r.seasons,['Hiver','Printemps']);
 assert.equal(careerStatus(s).pay,Math.round(Math.round(careerStatus(s).normalPay*.75)*careerStatus(s).capacity/100));
 const rest=planRecovery(s,s.year,s.actorId,'rest');
 assert.equal(recoveryStatus(s).mode,'adapt');assert.equal(recoveryStatus(rest).percent,45);
 assert.equal(careerStatus(rest).pay,Math.round(Math.round(careerStatus(rest).normalPay*.45)*careerStatus(rest).capacity/100));
 assert.ok(timeUse(rest,E.activePerson(rest)).recovery>timeUse(s,E.activePerson(s)).recovery);
 assert.ok(extraJobs(rest,E.activePerson(rest)).every(o=>o.blocked));
 assert.deepEqual(rest.professional,baseline);
 const restored=planRecovery(rest,rest.year,rest.actorId,'adapt');assert.deepEqual(restored,s);
 const calm=leisure(rest).offers.find(o=>o.id==='recovery-spring');assert.ok(calm&&!calm.blocked);
 assert.ok(leisure(rest).offers.find(o=>o.id==='season-sow')?.recoveryBlocked);
 const planned=planLeisure(rest,rest.year,rest.actorId,calm.id,calm.season);
 const expected=annualPlan(planned,first(planned)),pay=careerStatus(planned).pay;
 const next=play(planned);assert.equal(next.treasury.cash,expected.balance);
 assert.equal(next.professional.entries.find(e=>e.year===planned.year&&e.actorId===planned.actorId).amount,pay);
 assert.deepEqual(next.professional.entries.slice(0,baseline.entries.length),baseline.entries);
 assert.ok(next.leisure.history.some(e=>e.id===calm.id));assert.ok(lastYearHighlights(next).items.some(e=>e.type==='Convalescence'));
 assert.ok(E.validate(next));assert.deepEqual(E.importRun([],JSON.stringify(next))[0].recovery,next.recovery);
 const forged=structuredClone(next);forged.recovery.history[0].mode='keep';assert.equal(E.validate(forged),false);
});
test('les anciennes sauvegardes ne recalculent pas les salaires passés ; choix prospectif',()=>{
 let s=adult();s=target(s,d=>d?.personId===s.actorId&&d.severity==='grave');s=play(s);
 delete s.recovery;const old=JSON.stringify(s.professional);
 assert.ok(E.validate(s));assert.ok(recoveryStatus(s));assert.equal(JSON.stringify(s.professional),old);
 const n=play(s);assert.equal(n.recovery.from,s.year);assert.ok(E.validate(n));
 assert.equal(JSON.stringify({since:n.professional.since,entries:n.professional.entries.filter(e=>e.year<s.year)}),old);
});
test('tuberculose : deuxième année modérée, sans cumuler les pertes ; fin de la convalescence',()=>{
 let s=adult();s=target(s,d=>d?.personId===s.actorId&&d.kind==='tb');s=play(s);
 assert.equal(recoveryStatus(s).percent,75);
 for(let i=0;i<10000;i++){s.risks.seed='quiet-'+i;if(!riskEvent(s))break;}
 s=play(s);assert.equal(recoveryStatus(s).prolonged,true);assert.equal(recoveryStatus(s).percent,90);
 assert.equal(recoveryPay(s,s.actorId,1000),900);
 for(let i=0;i<10000;i++){s.risks.seed='quiet2-'+i;if(!riskEvent(s))break;}
 s=play(s);assert.equal(recoveryStatus(s),null);assert.ok(E.validate(s));
});
test('incident enfant : deux choix adaptés à son âge, aucun revenu inventé',()=>{
 let s=E.create('Louise','f','paris','aise');s=target(s,d=>d?.personId===s.actorId&&d.severity==='grave');
 s=play(s);assert.deepEqual(recoveryMembers(s)[0].options,['adapt','rest']);
 assert.throws(()=>planRecovery(s,s.year,s.actorId,'keep'));
 const rest=planRecovery(s,s.year,s.actorId,'rest');const next=play(rest);
 assert.ok(E.validate(next));assert.equal(E.activePerson(next).cash,E.activePerson(s).cash);
});
test('activité prévue mais devenue indisponible : report et aucun débit',()=>{
 let s=adult();s=target(s,d=>d?.personId===s.actorId&&d.severity==='grave');s=play(s);
 // Une activité peut avoir été préparée dans l’ancienne version avant l’activation de la convalescence.
 s.leisure={history:[],plans:[{year:s.year,actorId:s.actorId,id:'season-sow'}]};
 assert.ok(E.validate(s));assert.ok(leisure(s).plans[0].recoveryBlocked);
 const before=annualPlan(s,first(s));assert.ok(before.rows.find(e=>e.activityId==='season-sow').cancelled);
 const next=play(s);assert.ok(!next.leisure.history.some(e=>e.id==='season-sow'&&e.year===s.year));
 assert.ok(next.journal.at(-1).echoes.some(e=>e.includes('reporté en raison de la convalescence')));
 assert.ok(E.validate(next));
});
