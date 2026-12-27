import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {food,planFood,foodBudget,foodResidents} from '../docs/alimentation.mjs';
import {planHousing} from '../docs/logement.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {planHome,forecast} from '../docs/foyer.mjs';
const create=(region='village')=>E.create('Louise','f',region,'aise');
function step(s){const c=E.currentEvent(s).choices;const i=c.findIndex(o=>!o.familyAction&&E.available(s,o));const n=E.choose(s,s.year,i<0?c.findIndex(o=>E.available(s,o)):i);assert.ok(E.validate(n),'année '+n.year);return n;}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id)=>planFood(s,s.year,s.actorId,id);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const has=(s,id)=>food(s).offers.some(o=>o.id===id);
test('menus saisonniers, lieux et années de rationnement',()=>{
 const s=create(),p=create('paris');
 assert.notEqual(food(s).breakfast,food(p).breakfast);
 assert.equal(food(s).examples.length,4);assert.ok(has(s,'feast')&&!has(s,'ration'));
 let w=until(s,1916);assert.ok(!has(w,'feast')&&!has(w,'ration'));
 w=step(w);assert.ok(has(w,'ration'));assert.equal(food(w).ration,'first');
 w=until(w,1919);assert.ok(has(w,'feast')&&!has(w,'ration'));
 w=E.continue1940(until(w,1940));assert.equal(food(w).ration,'second');
 assert.ok(!has(w,'feast')&&has(w,'ration'));
 w=until(w,1945);assert.ok(has(w,'ration'));assert.equal(food(w).ration,'second');
});
test('une préparation par année, sauvegarde et annulation',()=>{
 const s=create();const a=plan(s,'market');assert.equal(a.stats.reserve,s.stats.reserve);
 assert.equal(plan(a,null).food.plan,null);assert.throws(()=>planFood(s,s.year+1,s.actorId,'market'));
 const b=restore(plan(a,'feast')),n=step(b),base=step(s);
 assert.equal(n.stats.reserve,base.stats.reserve-8);assert.equal(n.food.history.length,1);
 assert.equal(n.food.history[0].cost,8);assert.equal(n.food.plan,null);
 assert.equal(step(n).food.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Organiser un repas de fête')));
});
test('potager et poulailler restent gérés par le logement',()=>{
 let s=create();assert.ok(!has(s,'garden'));const a=planHousing(s,s.year,'garden');
 assert.ok(!has(a,'garden'));s=step(a);assert.ok(has(s,'garden'));
 assert.equal(food(s).budget.gardenSaving,10);
 s=step(planHousing(s,s.year,'hens'));assert.equal(food(s).budget.gardenSaving,15);
 assert.ok(!has(create('paris'),'garden'));
 assert.equal(step(plan(s,'garden')).food.history.length,1);
});
test('provisions réduisent uniquement la ligne alimentaire du budget suivant',()=>{
 let s=until(create(),1904);s.stats.reserve=100;
 s=planHome(s,s.year,s.actorId,'budget',s.actorId,'half');
 const base=step(s),n=step(plan(s,'preserve'));
 assert.equal(n.home.years.at(-1).budget.bills.alimentation,base.home.years.at(-1).budget.bills.alimentation);
 assert.equal(food(n).budget.pantrySaving,10);
 assert.equal(food(n).budget.total,food(base).budget.total-10);
 assert.equal(forecast(n).budget.bills.alimentation,forecast(base).budget.bills.alimentation-10);
 assert.equal(food(step(n)).budget.pantrySaving,0);
 assert.equal(foodBudget(base,foodResidents(base).length,0).total,food(base).budget.total);
});
test('achats et logement prioritaires, alimentation avant loisirs',()=>{
 let s=create();s.stats.reserve=12;
 const a=plan(s,'feast');const h=planHousing(a,s.year,'move');
 assert.equal(food(h).reserve,0);assert.throws(()=>plan(h,'market'));
 const n=step(h);assert.equal(n.food.history.length,0);assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Alimentation')&&x.includes('aucun débit')));
 const b=planOrder(s,s.year,s.actorId,'book','reserve');assert.equal(food(b).committed,market(b).order.reserve);
 const f=plan(s,'feast');assert.equal(leisure(f).reserve,4);assert.throws(()=>planLeisure(f,f.year,f.actorId,'fair'));
 const l=planLeisure(f,f.year,f.actorId,'walk');assert.equal(step(l).leisure.history.length,1);
});
test('validation des historiques et compatibilité des sauvegardes',()=>{
 const s=create(),n=step(plan(s,'shared'));
 assert.ok(E.validate(restore(s)));assert.ok(E.validate(restore(n)));
 const bad=structuredClone(n);bad.food.history[0].cost=1;assert.equal(E.validate(bad),false);
 const wrong=structuredClone(n);wrong.food.history[0].id='garden';assert.equal(E.validate(wrong),false);
 const p=plan(n,'market');p.food.plan.year--;assert.equal(E.validate(p),false);
 let end=until(n,1940);assert.throws(()=>plan(end,'shared'));
 end=until(E.continue1940(end),1946);assert.ok(E.validate(restore(end)));assert.throws(()=>plan(end,'shared'));
});
