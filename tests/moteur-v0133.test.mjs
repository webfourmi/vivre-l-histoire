import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {equipment,householdHas,contextTime,contextSavings,contextNotes,historicalLeisureBonus} from '../docs/vie-quotidienne.mjs';
import {planActuality} from '../docs/actualite.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {timeUse} from '../docs/foyer.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const go=(s,y)=>{while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction)));return s};
const start=()=>enableBalance(activateTreasury(E.create('Louise','f','paris','aise')));
test('objet réellement acheté : effet l’année suivante et propriétaire vivant',()=>{
 let s=start();s=planOrder(s,s.year,s.actorId,'sewing','reserve');assert.equal(equipment(s).time,0);
 s=E.choose(s,s.year,0);assert.ok(E.validate(s));assert.equal(equipment(s).time,2);
 const a=go(s,1902);assert.ok(householdHas(a,'sewing'));const without=structuredClone(a);without.objects=without.objects.filter(o=>o.purchase?.id!=='sewing');
 assert.equal(timeUse(a,E.activePerson(a)).free,timeUse(without,E.activePerson(without)).free+2);
});
test('effets historiques contextualisés et non rétroactifs',()=>{
 const s=go(start(),1910);s.travel={plan:{actorId:s.actorId}};assert.equal(contextTime(s,E.activePerson(s)),4);
 const response=planActuality(s,1910,s.actorId,'1');assert.equal(contextTime(response,E.activePerson(response)),1);assert.ok(contextNotes(response).length);
 const b=planActuality(go(start(),1931),1931,'p0','1');assert.equal(contextSavings(b,100),20);
 const c=go(start(),1936);assert.ok(contextNotes(c).length);assert.equal(historicalLeisureBonus(c,{year:1936,choiceId:'1',actorId:c.actorId}),0);
 const i=E.currentEvent(b).choices.findIndex(c=>E.available(b,c)),projection=annualPlan(b,i),n=E.choose(b,b.year,i);assert.ok(E.validate(n));assert.equal(projection.balance,n.treasury.cash);
});
import {jobs,enroll,access} from '../docs/metiers.mjs';
import {planLeisure,leisure} from '../docs/loisirs.mjs';
test('congés payés 1936 : bonus de récupération uniquement si le loisir est réalisé',()=>{
 let s=go(enableBalance(E.create('Louise','f','paris','aise')),1902);
 s=enroll(s,s.year,s.actorId,jobs.find(x=>x.id==='vente'&&!access(s,x).errors.length).id);s=go(s,1936);
 s.stats.reserve=100;s.stats.energie=E.activePerson(s).stats.energie=35;s.stats.sante=E.activePerson(s).stats.sante=80;
 const o=leisure(s).offers.find(o=>o.id==='leave');assert.ok(o&&!o.blocked);
 const plan=planLeisure(s,s.year,s.actorId,'leave','Été');
 const a=planActuality(plan,s.year,s.actorId,'1'),b=planActuality(plan,s.year,s.actorId,'2'),index=E.currentEvent(a).choices.findIndex(c=>E.available(a,c));
 const x=E.choose(a,a.year,index),y=E.choose(b,b.year,index);
 assert.ok(x.leisure.history.some(e=>e.year===1936&&e.id==='leave'));assert.equal(x.stats.energie,y.stats.energie+3);assert.ok(E.validate(x));
});
