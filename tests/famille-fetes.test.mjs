import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {familyEvents,planFamilyEvent} from '../docs/famille-fetes.mjs';
import {activateTreasury,priceUnits} from '../docs/ressources.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {planLeisure} from '../docs/loisirs.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';
import {relationTargets,resolveRelation} from '../docs/relations.mjs';
import {loveChoice,prospects,loveState} from '../docs/sentiments.mjs';

const index=(s,want)=>{const a=E.currentEvent(s).choices;const i=a.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want));assert.ok(i>=0,want+' '+s.year);return i};
const step=(s,want)=>E.choose(s,s.year,index(s,want));
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const start=(sex='f')=>E.create('Louise',sex,'paris','aise');
const plan=(s,kind,target=null,choice='quiet')=>planFamilyEvent(s,s.year,s.actorId,kind,target,choice);
const offers=(s,kind)=>familyEvents(s).offers.filter(o=>o.kind===kind);
const valid=s=>{assert.ok(E.validate(s),'year '+s.year);return s};
test('ancien format inchangé, préparation remplaçable, annulation et règlement distinct du loisir',()=>{
 let s=activateTreasury(start()),original=structuredClone(s);
 assert.equal(offers(s,'birthday').length,0);
 assert.deepEqual(E.migrate(s),original);
 s=plan(s,'newyear',null,'small');assert.deepEqual(s.treasury,original.treasury);
 s=plan(s,'christmas',null,'large');assert.equal(s.familyEvents.plan.kind,'christmas');
 let cancelled=plan(s,null);assert.equal(cancelled.familyEvents.plan,null);assert.deepEqual(cancelled.treasury,original.treasury);
 s=planLeisure(s,s.year,s.actorId,'walk');
 const forecast=annualPlan(s,index(s));const row=forecast.rows.find(r=>r.view==='family-events');
 assert.equal(row.reserve,priceUnits(s,5));assert.equal(row.cancelled,false);
 const noEvent=step(plan(s,null)),n=valid(step(s));
 assert.equal(n.treasury.cash,noEvent.treasury.cash-priceUnits(s,5));
 assert.equal(n.treasury.cash,forecast.balance);
 assert.equal(n.familyEvents.plan,null);assert.equal(n.familyEvents.history.length,1);assert.equal(n.leisure.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(e=>e.includes('La veillée de Noël')));
 assert.ok(lineageTimeline(n).some(e=>e.title==='La veillée de Noël'));
 assert.throws(()=>planFamilyEvent(n,s.year,s.actorId,'christmas',null,'quiet'));
 assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([n])))[0].familyEvents,n.familyEvents);
});
test('mariage, naissance, baptême facultatif, anniversaire et souvenir après décès',()=>{
 let s=until(start(),1907);s=step(s,'partner');const spouse=E.partnerOf(s);
 assert.ok(offers(s,'wedding').some(o=>o.targetId===spouse.id));
 s=valid(step(plan(s,'wedding',spouse.id),'child'));const kid=E.childrenOf(s)[0];
 assert.ok(offers(s,'birth').some(o=>o.targetId===kid.id));
 assert.ok(!offers(s,'birthday').some(o=>o.targetId===kid.id));
 s=valid(step(plan(s,'birth',kid.id)));assert.ok(offers(s,'birthday').some(o=>o.targetId===kid.id));
 assert.equal(offers(s,'birth').length,0);assert.ok(offers(s,'baptism').some(o=>o.targetId===kid.id));
 s=valid(step(plan(s,'baptism',kid.id)));assert.ok(!offers(s,'baptism').some(o=>o.targetId===kid.id));
 s=valid(step(plan(s,'anniversary',spouse.id)));assert.ok(offers(s,'anniversary').length);
 s=step(until(s,1933),'widow');assert.equal(offers(s,'anniversary').length,0);
 assert.ok(offers(s,'memory').some(o=>o.targetId===spouse.id));
 s=valid(step(plan(s,'memory',spouse.id)));assert.ok(s.familyEvents.history.some(e=>e.kind==='memory'));
 assert.equal(s.family.find(p=>p.id===spouse.id).deathYear,1933);
});
test('mobilisation, limitations de guerre et réservation impossible sans fonds',()=>{
 let s=until(start('m'),1915);assert.ok(familyEvents(s).scarce);
 assert.deepEqual(offers(s,'christmas')[0].options.map(x=>x.id),['quiet']);
 assert.throws(()=>plan(s,'christmas',null,'large'));
 s=valid(step(plan(s,'christmas')));
 assert.ok(s.familyEvents.history.length);
 let f=until(start(),1940);f=E.continue1940(f);
 assert.ok(!offers(f,'christmas')[0].options.some(o=>o.id==='large'));
 f.stats.reserve=0;assert.throws(()=>plan(f,'christmas',null,'small'));assert.ok(plan(f,'christmas').familyEvents.plan);
});
test('projet impayable en fin d’année : aucun débit, prévision exacte',()=>{
 let s=activateTreasury(start());s=plan(s,'christmas',null,'large');
 // A new expense exhausts the cash before confirmation.
 s.treasury.transactions.push({year:s.year,amount:-s.treasury.cash,kind:'action'});s.treasury.cash=0;
 const pre=annualPlan(s,index(s)),n=valid(step(s));
 assert.equal(pre.rows.find(r=>r.view==='family-events').cancelled,true);
 assert.equal(n.familyEvents.history.length,0);assert.equal(n.treasury.cash,pre.balance);
});
test('quotas relationnels intacts et impossibilité de dupliquer par changement de personnage',()=>{
 let s=until(start(),1918); // Choose legacy marriage and child explicitly in a second life.
 s=step(until(start(),1907),'partner');s=step(s,'child');s=until(s,1918);
 const child=E.childrenOf(s)[0];assert.ok(E.canPlay(s,child));
 const father=relationTargets(s).find(t=>t.family&&!t.dead);s=resolveRelation(s,s.year,s.actorId,father.id,'news');
 s=plan(s,'birthday',child.id);const switched=E.switchPerson(s,child.id);
 const replaced=plan(switched,'christmas');assert.equal(replaced.familyEvents.plan.actorId,child.id);
 const n=valid(step(replaced));assert.equal(n.familyEvents.history.length,1);assert.equal(n.relations.entries.length,1);
 for(const mutate of [x=>x.familyEvents.history.push({...x.familyEvents.history[0]}),x=>x.familyEvents.history[0].cost=999,x=>x.familyEvents.history[0].targetId='xyz',x=>x.familyEvents.history[0].optionId='faux',x=>x.familyEvents.history[0].year=x.year]){
  const broken=structuredClone(n);mutate(broken);assert.equal(E.validate(broken),false);
 }
});
test('le projet de noces annulé si séparation avant le passage d’année',()=>{
 let s=until(start(),1905);
 s=loveChoice(s,s.year,s.actorId,'meet',prospects(s)[0].place);
 const c=loveState(s).contact;
 for(const a of [c.preference,c.preference,'declare','engage','marry']){s=step(s);s=loveChoice(s,s.year,s.actorId,a);}
 s=step(s);const spouse=E.partnerOf(s);s=plan(s,'wedding',spouse.id);
 s=loveChoice(s,s.year,s.actorId,'separate');assert.ok(E.validate(s));
 const n=valid(step(s));assert.equal(n.familyEvents.history.length,0);
});
