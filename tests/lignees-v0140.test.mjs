import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableLineage,parentsView,planParent,accounts,homeKey,homeView,residents,localObject,sendGift,giftOptions} from '../docs/lignees.mjs';
import {activateTreasury,deposit} from '../docs/ressources.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {enroll} from '../docs/metiers.mjs';
import {planHome,setBudgetPolicy,forecast} from '../docs/foyer.mjs';
import {housing,planHousing} from '../docs/logement.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {planLeisure} from '../docs/loisirs.mjs';
import {foodResidents} from '../docs/alimentation.mjs';
import {equipment} from '../docs/vie-quotidienne.mjs';
import {transmit} from '../docs/etapes-vie.mjs';
const actor=E.activePerson;
const index=(s,action)=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(action?c.familyAction===action:!c.familyAction));
function step(s,action){
 const i=index(s,action),n=E.choose(s,s.year,i<0&&!action?E.currentEvent(s).choices.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'sauvegarde '+n.year);return n;
}
function go(s,y){while(s.year<y)s=step(s);return s}
function start(policy='historical',legacy=false){
 const s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed=s.id='test-foyers';
 const state=setBudgetPolicy(enableBalance(activateTreasury(s)),policy);
 return legacy?state:enableLineage(state);
}
const id='child-1909';
const acc=(s,k)=>accounts(s).find(x=>x.id===k);
const sum=s=>accounts(s).reduce((n,a)=>n+a.treasury.cash,0);
function family(initial=start()){
 let s=go(initial,1902);s=enroll(s,s.year,s.actorId,'vente');
 s=step(go(s,1907),'partner');s=step(s,'child');
 s=step(planHousing(s,s.year,'power'));
 s=step(planOrder(s,s.year,'p0','bike','reserve'));
 return go(s,1927);
}
function depart(s=family()){
 return step(planHome(s,s.year,s.actorId,'residence',id,'leave'));
}
test('parents actifs, charges dès la naissance, rythme annuel et prévision sans mutation',()=>{
 let s=start();assert.equal(foodResidents(s).length,3);assert.equal(parentsView(s).length,2);
 const baseline=forecast(s).budget;
 s=planParent(s,s.year,'p1','care');const copy=structuredClone(s);
 const f=annualPlan(s,0),n=step(s);assert.deepEqual(s,copy);assert.equal(n.treasury.cash,f.balance);
 assert.ok(f.budget.total<baseline.total);assert.equal(f.budget.incomes.length,2);
 assert.ok(n.stats.liens>step(start()).stats.liens);assert.equal(parentsView(n)[0].plan,undefined);
 assert.ok(E.validate(E.importRun([],JSON.stringify(n))[0]));
 const a=go(n,1902);assert.equal(parentsView(a).length,0);assert.equal(foodResidents(a).length,1);assert.throws(()=>planParent(a,1902,'p1','care'));
 assert.equal(a.home.years.length,18);assert.ok(a.journal.at(-1).echoes.some(t=>t.includes('reprends la caisse')));
});
test('mode libre, choix des parents sans crédit gratuit',()=>{
 const s=start('sandbox');assert.equal(forecast(s).budget,null);
 const n=step(s);assert.equal(n.treasury.cash,s.treasury.cash);
});
test('départ à la clôture, logement sans raccordement et caisse distincte, versement unique et équilibré',()=>{
 const s=family(),a=depart(s);assert.equal(acc(a,id).treasury.cash,0);assert.ok(housing(a).items.has('power'));
 const g=giftOptions(a)[0],b=sendGift(a,a.year,a.actorId,id,g.amount);
 assert.equal(sum(a),sum(b));assert.equal(acc(b,id).treasury.cash,g.amount);assert.throws(()=>sendGift(b,b.year,b.actorId,id,g.amount));
 let c=E.switchPerson(b,id);assert.equal(c.treasury.cash,g.amount);assert.equal(homeKey(c),id);assert.ok(!housing(c).items.has('power'));
 assert.deepEqual(residents(c).map(p=>p.id),[id]);assert.ok(!localObject(c,'bike'));
 assert.ok(E.validate(c));const n=step(c);
 for(const a of accounts(n))assert.equal(a.home.years.at(-1).year,1928);
 assert.equal(acc(n,id).home.years.at(-1).budget.incomes.length,1);
 assert.equal(acc(n,'p0').home.years.at(-1).budget.incomes.length,1);
 const restored=E.importBackup([],JSON.stringify(E.exportBackup([n])))[0];assert.deepEqual(restored.lineage,n.lineage);
 const bad=structuredClone(n);bad.lineage.gifts[0].amount++;assert.ok(!E.validate(bad));
 const duplicate=structuredClone(n);duplicate.lineage.others.push(duplicate.lineage.others[0]);assert.ok(!E.validate(duplicate));
});
test('retour avec déficit, conservation et absence de double imputation',()=>{
 let s=E.switchPerson(depart(),id);
 // Ici on teste précisément le report du découvert, sans les petits travaux de dépannage.
 s.difficulty='strict';s=step(s);assert.ok(s.treasury.cash<0);
 const ref=step(s),t=planHome(s,s.year,id,'residence',id,'stay');
 const n=step(t);assert.equal(homeKey(n),'p0');assert.equal(acc(n,id).treasury.cash,0);
 assert.equal(sum(n),sum(ref));assert.equal(n.treasury.cash,sum(ref));
 assert.equal(n.lineage.gifts.at(-1).kind,'return');assert.equal(n.lineage.gifts.at(-1).amount,ref.treasury.cash);
 const count=acc(n,id).home.years.length;assert.equal(acc(step(n),id).home.years.length,count);
});
test('objets et épargne transmis entre les générations, usage et prévisions séparés',()=>{
 let s=depart();const bike=s.objects.find(o=>o.purchase?.id==='bike');assert.ok(localObject(s,'bike'));
 s=planLeisure(s,s.year,s.actorId,'bike','Printemps');assert.throws(()=>E.switchPerson(s,id));
 assert.throws(()=>E.transferObject(s,bike.id,id),/activité/);
 s=go(step(s),1930);s=E.transferObject(s,bike.id,id);assert.ok(!localObject(s,'bike'));assert.ok(E.validate(s));
 const before=s.family.find(p=>p.id===id).cash;s=transmit(s,s.year,'p0',id,'grant',25);
 s=E.switchPerson(s,id);assert.ok(localObject(s,'bike'));assert.ok(actor(s).cash>before);
 const extra=actor(s).cash-before,account=s.treasury.cash;
 s=deposit(s,id,extra);assert.equal(s.treasury.cash,account+extra);assert.ok(E.validate(s));
});
test('succession vers un enfant indépendant, caisse conservée et historique validé',()=>{
 const s=go(depart(),1938);
 const n=step(s,'death');assert.equal(n.actorId,id);assert.equal(homeKey(n),id);
 assert.equal(n.treasury.cash,n.home.years.at(-1).budget.balance);
 assert.ok(n.successions.some(e=>e.successorId===id));assert.ok(E.validate(E.importRun([],JSON.stringify(n))[0]));
});
test('migration volontaire sans réécriture, y compris si un enfant vivait déjà à part',()=>{
 const s=family(start('sandbox',true));
 assert.ok(E.validate(s));const a=E.switchPerson(depart(s),id),old=structuredClone(a),n=enableLineage(a);
 assert.deepEqual(a,old);assert.equal(n.treasury.cash,0);assert.equal(acc(n,'p0').treasury.cash,a.treasury.cash);assert.deepEqual(n.journal,a.journal);
 assert.equal(n.lineage.parents,undefined);assert.ok(E.validate(n));assert.ok(E.validate(step(n)));
});

test('un appareil transmis dépend du raccordement de son nouveau foyer',()=>{
 let s=depart();
 s=step(planOrder(s,s.year,'p0','washer','cash'));
 const washer=s.objects.find(o=>o.purchase?.id==='washer');
 assert.ok(equipment(s).items.includes('washer'));
 s=E.transferObject(s,washer.id,id);
 assert.equal(equipment(s,s.family.find(p=>p.id===id)).time,0);
 const c=E.switchPerson(s,id);
 assert.ok(!localObject(c,'washer'));assert.equal(equipment(c).time,0);
 assert.ok(E.validate(c));
});
