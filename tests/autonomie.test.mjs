import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {autonomy,planAutonomy,autonomyProfile} from '../docs/autonomie.mjs';
import {planCare,care} from '../docs/hygiene.mjs';
import {planHome,timeUse,forecast} from '../docs/foyer.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {loveChoice} from '../docs/sentiments.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';

const create=(region='paris')=>E.create('Louise','f',region,'aise');
const index=(s,want)=>{const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want));assert.ok(i>=0,want+' '+s.year);return i};
const step=(s,want)=>{const n=E.choose(s,s.year,index(s,want));assert.ok(E.validate(n),'année '+n.year);return n};
const until=(s,y)=>{while(s.year<y){if(s.ended)s=E.continue1940(s);s=step(s)}return s};
const family=(money=false)=>{let s=money?activateTreasury(create()):create();s=step(until(s,1907),'partner');return step(s,'child')};
const actor=E.activePerson;
const find=(s,id)=>s.family.find(p=>p.id===id);
const plan=(s,id,h=s.actorId,t=s.actorId)=>planAutonomy(s,s.year,s.actorId,id,h,t);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];

test('autonomie évaluée sur les jauges, sans déclin automatique ni âge inventé',()=>{
 const old=until(create(),1938),copy=structuredClone(old);
 assert.deepEqual(autonomy(old).people,[]);assert.deepEqual(old,copy);assert.deepEqual(E.migrate(old),copy);
 const n=step(old),p=actor(n);assert.equal(n.age,55);
 assert.equal(autonomy(n).people.length,1);assert.equal(autonomyProfile(p,n.year).age,55);
 p.stats.energie=100;p.stats.sante=100;assert.equal(autonomyProfile(p,n.year).level,'steady');
 p.stats.energie=50;assert.equal(autonomyProfile(p,n.year).level,'occasional');
 p.stats.sante=25;assert.equal(autonomyProfile(p,n.year).level,'support');
 assert.equal(autonomyProfile(find(n,'p1'),n.year),null);
 assert.equal(autonomyProfile(find(n,'p2'),n.year),null);
});
test('aide planifiée, remplaçable, non cumulable et temps comptabilisé sans dépense monétaire',()=>{
 let s=until(family(true),1939),c=E.childrenOf(s)[0];
 s=planHome(s,s.year,s.actorId,'residence',c.id,'leave');s=step(s);s=E.continue1940(s);
 const kid=find(s,c.id);kid.stats.energie=90;actor(s).stats.energie=s.stats.energie=40;
 const old=structuredClone(s),time=timeUse(s,kid).free;
 let n=plan(s,'tasks',c.id,s.actorId);
 assert.equal(timeUse(n,find(n,c.id)).free,time-8);assert.deepEqual(n.treasury,s.treasury);
 assert.deepEqual(s,old);assert.equal(n.autonomy.history.length,0);
 assert.equal(plan(n,null).autonomy.plan,null);
 n=plan(n,'room',c.id,n.actorId);assert.equal(n.autonomy.plan.id,'room');assert.equal(timeUse(n,find(n,c.id)).elder,6);
 n=plan(n,'tasks',c.id,n.actorId);
 assert.equal(autonomy(n).offers.filter(o=>o.helperId===c.id&&o.targetId===s.actorId).length,3);
 const switched=E.switchPerson(n,c.id);assert.equal(switched.autonomy.plan.id,'tasks');
 const one=plan(switched,'papers',c.id,s.actorId);assert.equal(one.autonomy.plan.id,'papers');assert.equal(one.autonomy.history.length,0);
 const draft=structuredClone(n),estimate=annualPlan(n,index(n));forecast(n);assert.deepEqual(n,draft);
 const q=step(restore(n)),record=q.autonomy.history[0];
 assert.equal(record.helperId,c.id);assert.equal(record.helperEnergy.before-record.helperEnergy.after,3);
 assert.equal(record.after.energie,Math.min(100,record.before.energie+4));
 assert.equal(estimate.rows.find(r=>r.view==='autonomy').cancelled,false);
 assert.equal(estimate.balance,q.treasury.cash);assert.equal(q.autonomy.plan,null);
 assert.equal(timeUse(q,find(q,c.id)).elder,0);
 assert.ok(lineageTimeline(q).some(e=>e.title.startsWith('Prendre le relais')));
 assert.deepEqual(restore(q).autonomy,q.autonomy);
 for(const mutate of [x=>x.autonomy.history[0].helperEnergy.after++,x=>x.autonomy.history[0].after.energie=101,x=>x.autonomy.history[0].targetId='p2',x=>x.autonomy.history.push(structuredClone(x.autonomy.history[0]))]){
  const altered=structuredClone(q);mutate(altered);assert.equal(E.validate(altered),false);
 }
});
test('aide seule et soin distinct, aux côtés du conjoint dont les jauges sont inconnues',()=>{
 let s=until(family(),1940);s=E.continue1940(s);
 const spouse=E.partnerOf(s);assert.equal(spouse.stats,null);assert.equal(autonomy(s).people.find(p=>p.id===spouse.id).level,'unknown');
 s.stats.reserve=100;actor(s).stats.energie=s.stats.energie=90;
 const n=planCare(plan(s,'tasks',s.actorId,spouse.id),s.year,s.actorId,'doctor-home',s.actorId);
 const a=annualPlan(n,index(n));assert.ok(a.rows.some(r=>r.view==='autonomy')&&a.rows.some(r=>r.view==='care'));
 const q=step(n),e=q.autonomy.history[0];assert.equal(e.targetId,spouse.id);assert.equal(e.before,null);assert.equal(e.after,null);assert.equal(q.care.history[0].id,'doctor-home');
 assert.equal(find(q,spouse.id).stats,null);
 const next=step(plan(q,'organize'));assert.equal(next.autonomy.history[1].helperEnergy,null);assert.equal(next.autonomy.history[1].after.energie,Math.min(100,next.autonomy.history[1].before.energie+3));
});
test('aide reportée si le proche est épuisé ; pas de fatigue ni de temps imputé',()=>{
 let s=until(family(true),1939),child=E.childrenOf(s)[0];
 find(s,child.id).stats.energie=20;
 s=plan(s,'tasks',child.id,s.actorId);find(s,child.id).stats.energie=0;
 assert.ok(E.validate(s));assert.equal(timeUse(s,find(s,child.id)).elder,0);
 const estimate=annualPlan(s,index(s));const q=step(s);
 assert.equal(q.autonomy.history.length,0);assert.equal(q.autonomy.plan,null);assert.equal(estimate.rows.find(r=>r.view==='autonomy').cancelled,true);
 assert.ok(q.journal.at(-1).echoes.some(e=>e.includes('aide reportée')));
 assert.throws(()=>plan(q,'tasks','p1','p0'));
});
test('consultations à domicile, renseignements sur les secours et dates historiques',()=>{
 let p=create(),v=create('village');
 assert.equal(care(p).offers.find(o=>o.id==='doctor-home').cost,10);
 assert.equal(care(v).offers.find(o=>o.id==='doctor-home').cost,12);
 assert.ok(!care(p).offers.some(o=>o.id==='medical-info'));
 p=until(p,1893);assert.ok(care(p).milestones.some(x=>x.year===1893));
 assert.equal(care(p).offers.find(o=>o.id==='medical-info').cost,0);
 p=step(planCare(p,p.year,p.actorId,'medical-info'));assert.equal(p.care.history[0].cost,0);assert.deepEqual(restore(p).care,p.care);
 p=until(p,1905);assert.ok(care(p).milestones.some(x=>x.year===1905));
 const legacy=until(create(),1940);assert.throws(()=>plan(legacy,'organize'));
});

test('séparation après préparation : l’aide au conjoint est reportée sans effet et reste annulable',()=>{
 let s=E.continue1940(until(family(),1940)),spouse=E.partnerOf(s);
 s=plan(s,'tasks',s.actorId,spouse.id);
 s=loveChoice(s,s.year,s.actorId,'separate');assert.ok(E.validate(s));
 assert.equal(autonomy(s).offers.find(o=>o.id==='tasks'&&o.targetId===spouse.id&&o.helperId===s.actorId).blocked,true);
 assert.equal(plan(s,null).autonomy.plan,null);
 const q=step(s);assert.equal(q.autonomy.history.length,0);assert.ok(q.journal.at(-1).echoes.some(e=>e.includes('aide reportée')));
});
