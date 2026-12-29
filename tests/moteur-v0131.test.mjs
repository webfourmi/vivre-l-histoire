import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {budgetMode,budgetPolicy,planHome,setBudgetPolicy,reliefOptions} from '../docs/foyer.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const go=(s,y)=>{while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));return s};
const start=()=>enableBalance(activateTreasury(E.create('Louise','f','paris','aise')));
test('budget historique obligatoire à la majorité, mode libre choisi séparément',()=>{
 let s=setBudgetPolicy(start(),'historical');assert.equal(budgetMode(s),'off');s=go(s,1902);assert.equal(budgetMode(s),'flex');
 assert.throws(()=>planHome(s,s.year,s.actorId,'budget',s.actorId,'off'));assert.throws(()=>setBudgetPolicy(s,'sandbox'));
 const free=go(setBudgetPolicy(start(),'sandbox'),1902);assert.equal(budgetMode(free),'off');assert.equal(budgetPolicy(free),'sandbox');assert.ok(E.validate(free));
 const historical=setBudgetPolicy(free,'historical');assert.equal(historical.treasury.cash,free.treasury.cash);assert.equal(budgetMode(historical),'flex');assert.ok(E.validate(historical));
});
test('aide en nature en cas de déficit, bornée et sans double attribution',()=>{
 let s=go(setBudgetPolicy(start(),'historical'),1920);
 for(const k of ['liens'])s.stats[k]=E.activePerson(s).stats[k]=85;
 assert.ok(reliefOptions(s,E.activePerson(s)).length);
 s=planHome(s,s.year,s.actorId,'relief',s.actorId,'ask');
 const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)),preview=annualPlan(s,i),n=E.choose(s,s.year,i),b=n.home.years.at(-1).budget;
 assert.ok(b.aid>0&&b.aid<=Math.floor(b.spent*.2));assert.equal(preview.balance,n.treasury.cash);assert.equal(reliefOptions(n,E.activePerson(n)).length,0);assert.ok(E.validate(n));
});
