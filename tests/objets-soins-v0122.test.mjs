import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {market,planOrder,maxPurchases} from '../docs/commerces.mjs';
import {care,planCare,careAccess} from '../docs/hygiene.mjs';
import {planHousing} from '../docs/logement.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const actor=E.activePerson;
const create=(region='paris')=>E.create('Louise','f',region,'aise');
const first=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
function step(s,want){
 const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&c.familyAction===want);
 const n=E.choose(s,s.year,want&&i>=0?i:first(s));assert.ok(E.validate(n),'année '+s.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const chapter=(s,y)=>until(E.continue1940(until(s,1940)),y);
const item=(s,id)=>market(s).stock.find(o=>o.id===id);
const buy=(s,id,mode='reserve')=>planOrder(s,s.year,s.actorId,id,mode);
const offer=(s,id)=>care(s).offers.find(o=>o.id===id);
const plan=(s,id,p=s.actorId)=>planCare(s,s.year,s.actorId,id,p);
const restore=s=>E.importRun([],JSON.stringify(s))[0];

test('catalogue 32 articles, premières disponibilités locales, aucun anachronisme',()=>{
 assert.equal(maxPurchases,32);
 let city=create(),country=create('village');
 assert.equal(market(city).stock.length,19);
 assert.ok(item(city,'accordion'));assert.equal(item(city,'phonograph'),undefined);
 city=until(city,1900);country=until(country,1900);
 assert.equal(item(city,'phonograph').since,1900);
 assert.equal(item(city,'phonograph').newArrival,true);
 assert.equal(item(country,'phonograph'),undefined);
 country=until(country,1905);assert.equal(item(country,'phonograph').since,1905);
 city=until(city,1924);country=until(country,1924);
 assert.ok(item(city,'washer'));assert.equal(item(country,'washer'),undefined);
 city=until(city,1935);assert.ok(item(city,'fridge'));assert.equal(item(city,'woodshoes'),undefined);
 city=chapter(city,1941);assert.equal(market(city).stock.length,32);
 assert.ok(item(city,'woodshoes')&&!item(city,'woodshoes').missing);
 assert.ok(item(city,'patchbag')&&!item(city,'patchbag').missing);
 assert.ok(item(city,'washer').missing);
 assert.throws(()=>buy(city,'washer'));
});
test('l’électricité est un prérequis, logement déjà raccordé, prix et état historique préservés',()=>{
 let s=until(create(),1924);s.stats.reserve=100;
 assert.equal(item(s,'washer').reason,'Logement non raccordé à l’électricité');
 assert.throws(()=>buy(s,'washer'));
 s=planHousing(s,s.year,'power');
 assert.throws(()=>buy(s,'washer')); // not yet installed
 s=step(s);assert.ok(!item(s,'washer').missing);
 s.stats.reserve=100;actor(s).cash=1000;
 assert.equal(offer(s,'machine-laundry'),undefined);
 const p=buy(s,'washer','cash'),cost=item(s,'washer').price,base=step(s);
 assert.equal(offer(p,'machine-laundry'),undefined);
 const n=step(restore(p));assert.equal(actor(base).cash-actor(n).cash,cost);
 assert.ok(offer(n,'machine-laundry'));assert.equal(n.objects.find(o=>o.purchase?.id==='washer').purchase.cost,cost);
 const bad=structuredClone(n);bad.dwelling.history=bad.dwelling.history.filter(e=>e.id!=='power');assert.equal(E.validate(bad),false);
 assert.throws(()=>buy(n,'washer','cash'));
 const after=step(plan(n,'machine-laundry'));assert.equal(after.care.history.at(-1).id,'machine-laundry');
 assert.ok(E.validate(restore(after)));
});
test('objets et activités : un achat réglé en francs, pas d’activité avant son acquisition',()=>{
 let s=activateTreasury(activateEconomy(create()));
 assert.equal(leisure(s).offers.some(o=>o.id==='accordion-evening'),false);
 const p=buy(s,'accordion'),x=item(s,'accordion');
 assert.equal(leisure(p).offers.some(o=>o.id==='accordion-evening'),false);
 const projection=annualPlan(p,first(p)),base=step(s),n=step(restore(p));
 assert.equal(n.treasury.cash,projection.balance);
 assert.equal(base.treasury.cash-n.treasury.cash,x.price);
 assert.equal(n.objects.find(o=>o.purchase?.id==='accordion').purchase.cost,x.price);
 assert.ok(leisure(n).offers.some(o=>o.id==='accordion-evening'));
 const after=step(planLeisure(n,n.year,n.actorId,'accordion-evening','Automne'));
 assert.equal(after.leisure.history.at(-1).id,'accordion-evening');
 assert.ok(E.validate(restore(after)));
});
test('soins : accès local, infirmière, BCG et diphtérie aux périodes prévues ; coût fictif et aucune mutation',()=>{
 let city=create(),country=create('village');
 assert.ok(offer(city,'pharmacy'));assert.equal(offer(city,'hospital').cost,12);assert.equal(offer(country,'hospital').cost,14);
 assert.equal(offer(city,'nurse'),undefined);assert.equal(offer(city,'bcg-info'),undefined);
 assert.ok(careAccess(city).assistance.includes('charitables'));
 city=until(city,1924);country=until(country,1924);
 assert.ok(offer(city,'nurse'));assert.ok(!offer(country,'nurse'));assert.ok(offer(city,'bcg-info'));assert.ok(!offer(country,'bcg-info'));
 city=until(city,1930);assert.ok(offer(city,'insurance'));assert.ok(care(city).access.assistance.includes('Assurances sociales'));
 city=until(city,1938);assert.ok(offer(city,'diphtheria-info'));assert.ok(care(city).milestones.some(x=>x.year===1938));
 city.stats.reserve=100;city=step(plan(city,'diphtheria-info'));assert.equal(city.care.history.at(-1).id,'diphtheria-info');
 city=chapter(city,1941);assert.ok(care(city).access.hospital.includes('1941'));
 const before=JSON.stringify(city),p=plan(city,'pharmacy');assert.equal(JSON.stringify(city),before);
 const base=step(city),n=step(p);assert.equal(base.stats.reserve-n.stats.reserve,Math.min(base.stats.reserve,offer(city,'pharmacy').cost));assert.equal(n.care.history.at(-1).id,'pharmacy');assert.ok(E.validate(restore(n)));
});
test('le conjoint peut recevoir un soin sans inventer des jauges individuelles',()=>{
 let s=until(create(),1907);s=step(s,'partner');
 if(!E.activePerson(s).partnerId){while(s.year<1912&&!E.activePerson(s).partnerId)s=step(s,'partner');}
 const spouse=s.family.find(p=>p.id===actor(s).partnerId);assert.ok(spouse);assert.equal(spouse.stats,null);
 assert.ok(care(s).targets.some(p=>p.id===spouse.id&&p.health===null));
 s.stats.reserve=100;const base=step(s),n=step(plan(s,'doctor',spouse.id));
 assert.equal(n.care.history.at(-1).targetId,spouse.id);
 assert.equal(n.stats.sante,base.stats.sante);assert.equal(n.family.find(p=>p.id===spouse.id).stats,null);assert.ok(E.validate(restore(n)));
});
