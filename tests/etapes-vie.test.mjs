import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {stages,paceOptions,setWorkMode,workMode,transmissionOptions,transmit} from '../docs/etapes-vie.mjs';
import {enroll,access,jobs} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {careerEventFor} from '../docs/evenements-metiers.mjs';
import {planHome,timeUse,extraJobs,forecast} from '../docs/foyer.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {priceAt} from '../docs/economie.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';

const index=(s,want)=>{const a=E.currentEvent(s).choices;const i=a.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want));assert.ok(i>=0,want+' '+s.year);return i};
const step=(s,want)=>E.choose(s,s.year,index(s,want));
const until=(s,y)=>{while(s.year<y){if(s.ended)s=E.continue1940(s);s=step(s)}return s};
const start=()=>E.create('Louise','f','paris','aise');
const pace=(s,mode)=>setWorkMode(s,s.year,s.actorId,mode);
const valid=s=>{assert.ok(E.validate(s),'year '+s.year);return s};
const base=()=>enroll(until(activateTreasury(start()),1898),1898,'p0','vente');
function family(){
 let s=step(until(base(),1907),'partner');s=step(s,'child');return s;
}
test('repères de vie calculés sans inventer des événements ou réécrire une ancienne sauvegarde',()=>{
 const s=start(),copy=structuredClone(s),m=stages(s);assert.equal(m.band,'Petite enfance');assert.equal(m.steps.find(x=>x.title==='Majorité civile').year,1905);
 assert.equal(m.steps.find(x=>x.title==='Formation professionnelle').status,'optional');assert.equal(m.steps.find(x=>x.title==='Âge de l’instruction').status,'future');
 assert.deepEqual(E.migrate(s),copy);assert.deepEqual(s,copy);
 const n=base(),p=stages(n);assert.equal(p.first.jobId,'vente');assert.equal(p.qualification,undefined);
 const next=until(n,p.first.finish);assert.equal(stages(next).qualification.finish,p.first.finish);
 const old=until(start(),1936);assert.ok(!stages(old).moves.length);assert.equal(stages(old).steps.find(x=>x.title==='Départ du foyer').year,null);
});
test('rythme réduit à 55 ans, modifiable et paie/temps/budget cohérents',()=>{
 let s=until(base(),1938);assert.equal(paceOptions(s).length,0);assert.throws(()=>pace(s,'reduced'));
 s=step(s);assert.equal(s.age,55);assert.ok(!paceOptions(s).some(x=>x.mode==='retired'));const old=careerStatus(s);
 let n=valid(pace(s,'reduced'));assert.equal(careerStatus(n).pay,Math.round(old.pay/2));assert.equal(timeUse(n,E.activePerson(n)).main,20);assert.equal(n.year,s.year);
 assert.equal(workMode(n),'reduced');assert.equal(workMode(s),'full');
 assert.deepEqual(pace(n,'full').lifeStages.work,[]);
 n=valid(pace(s,'reduced'));const expected=annualPlan(n,index(n)),q=valid(step(n));
 assert.equal(q.professional.entries.find(e=>e.year===1939&&e.actorId==='p0').amount,careerStatus(n).pay);
 assert.equal(q.treasury.cash,expected.balance);
 const resumed=valid(pace(E.continue1940(q),'full'));assert.equal(workMode(resumed),'full');assert.equal(timeUse(resumed,E.activePerson(resumed)).main,40);
 const end=valid(step(resumed));assert.equal(end.professional.entries.find(e=>e.year===1940&&e.actorId==='p0').amount,careerStatus(resumed).pay);
 assert.ok(lineageTimeline(end).some(e=>e.title.startsWith('Ralentir')));
});
test('retrait à 60 ans sans pension ni salaire, pas d’appoint et reprise possible',()=>{
 let s=until(base(),1943);assert.throws(()=>pace(s,'retired'));s=step(s);assert.equal(s.age,60);
 const n=valid(pace(s,'retired'));assert.equal(careerStatus(n).pay,0);assert.equal(timeUse(n,E.activePerson(n)).main,0);assert.deepEqual(extraJobs(n,E.activePerson(n)),[]);assert.equal(careerEventFor(n),null);
 assert.ok(access(n,jobs.find(j=>j.id==='couture')).errors.some(e=>e.includes('Reprendre')));
 const prev=E.activePerson(n).cash,forecasted=annualPlan(n,index(n)),q=valid(step(n));
 assert.equal(q.professional.entries.filter(e=>e.year===1944&&e.actorId==='p0').length,0);assert.equal(E.activePerson(q).cash,prev);assert.equal(q.treasury.cash,forecasted.balance);
 const resumed=valid(pace(q,'full'));assert.ok(careerStatus(resumed).pay>0);
 const end=valid(step(resumed));assert.equal(end.ended,true);assert.ok(end.professional.entries.some(e=>e.year===1945));
 assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([end])))[0].lifeStages,end.lifeStages);
});
test('départ du foyer, prévision sans mutation, retour et hébergement réellement enregistrés',()=>{
 let s=until(family(),1927);const kid=E.childrenOf(s)[0];assert.equal(s.year-kid.birthYear,18);
 s=planHome(s,s.year,s.actorId,'residence',kid.id,'leave');const copy=structuredClone(s);forecast(s);assert.deepEqual(s,copy);
 s=valid(step(s));assert.equal(s.family.find(p=>p.id===kid.id).residence,'leave');assert.deepEqual(s.lifeStages.moves,[{year:1927,actorId:kid.id,from:'stay',to:'leave'}]);
 assert.equal(stages(s,kid.id).steps.find(x=>x.title==='Départ du foyer').year,1927);
 s=planHome(s,s.year,s.actorId,'residence',kid.id,'stay');s=valid(step(s));
 assert.equal(s.lifeStages.moves.at(-1).from,'leave');assert.equal(s.lifeStages.moves.at(-1).to,'stay');
 s=until(s,1939);s=planHome(s,s.year,s.actorId,'residence',kid.id,'host');s=valid(step(s));assert.equal(s.lifeStages.moves.at(-1).to,'host');
 assert.ok(lineageTimeline(s).some(e=>e.title.startsWith('Héberger')));
 const bad=structuredClone(s);bad.lifeStages.moves.at(-1).from='leave';assert.equal(E.validate(bad),false);
});
test('aide financière réelle et transmission d’un geste, non cumulable en changeant de personnage',()=>{
 let s=until(family(),1930);const kid=E.childrenOf(s)[0],p=E.activePerson(s);assert.equal(s.year-kid.birthYear,21);
 p.cash=10000;const prev=kid.cash,treasury=structuredClone(s.treasury);
 const option=transmissionOptions(s).find(t=>t.targetId===kid.id).options.find(o=>o.kind==='grant'&&o.value===50);
 assert.equal(option.amount,priceAt(s,50));
 let n=valid(transmit(s,s.year,s.actorId,kid.id,'grant',50));
 assert.equal(E.activePerson(n).cash,10000-option.amount);assert.equal(n.family.find(q=>q.id===kid.id).cash,prev+option.amount);
 assert.deepEqual(n.treasury,treasury);assert.equal(n.year,s.year);
 assert.equal(transmissionOptions(n).length,0);assert.equal(transmissionOptions(E.switchPerson(n,kid.id)).length,0);
 assert.throws(()=>transmit(n,n.year,n.actorId,kid.id,'grant',25));
 n=step(n);const a=E.activePerson(n),b=n.family.find(q=>q.id===kid.id);a.stats.habilete=n.stats.habilete=60;a.stats.energie=n.stats.energie=45;b.stats.habilete=10;
 n=valid(transmit(n,n.year,n.actorId,kid.id,'skill',0));assert.equal(n.family.find(q=>q.id===kid.id).stats.habilete,13);
 assert.equal(n.stats.energie,42);assert.equal(n.lifeStages.transfers.length,2);
 for(const fn of [x=>x.lifeStages.transfers[0].amount++,x=>x.lifeStages.transfers[1].after+=4,x=>x.lifeStages.transfers[1].targetId='p2',x=>x.lifeStages.transfers.push(structuredClone(x.lifeStages.transfers.at(-1)))]){const bad=structuredClone(n);fn(bad);assert.equal(E.validate(bad),false)}
});
test('pas de droit inventé au retrait sur une partie sans métier qualifié',()=>{
 const s=until(start(),1944);assert.equal(s.age,60);assert.deepEqual(paceOptions(s),[]);assert.throws(()=>pace(s,'retired'));
});
