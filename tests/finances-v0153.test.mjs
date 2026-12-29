import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {activateTreasury,changeCash} from '../docs/ressources.mjs';
import {setBudgetPolicy,forecast,planHome} from '../docs/foyer.mjs';
import {difficulty,envelope,loanLimit,manageMoney,payDebts} from '../docs/finances.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {setRiskMode} from '../docs/aleas.mjs';
const actor=E.activePerson;
const index=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction);
const step=s=>E.choose(s,s.year,index(s));
function life(y=1903){
 let s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed='finances';
 s=enableLineage(setBudgetPolicy(enableBalance(activateTreasury(s)),'historical'));
 while(s.year<y)s=step(s);
 return s;
}
const op=(s,k,v)=>manageMoney(s,s.year,s.actorId,k,v);
test('difficulté économique indépendante des risques, dépannage borné, sans cumul',()=>{
 const s=setRiskMode(life(),'gentle');changeCash(s,-s.treasury.cash);
 const strict=difficulty(s,'strict'),a=forecast(strict).budget,b=forecast(s).budget,c=forecast(difficulty(s,'soft')).budget;
 assert.deepEqual(s.risks,strict.risks);assert.ok(a.balance<0&&b.balance>a.balance&&b.balance<=0&&c.spent<b.spent);
 assert.ok(b.incomes[0].casual>0);
 const extra=planHome(s,s.year,s.actorId,'extra',s.actorId,'journees');
 assert.ok(!forecast(extra).budget.incomes[0].casual);
 assert.equal(annualPlan(s,index(s)).balance,step(s).treasury.cash);
 assert.equal(E.validate({...s,difficulty:'inconnue'}),false);
});
test('projet protégé, restitution exacte, import et refus des retraits fictifs',()=>{
 const s=life(1890),n=op(s,'save',1);
 assert.equal(n.treasury.cash,s.treasury.cash-1);assert.equal(envelope(n).amount,1);
 assert.ok(E.validate(n));const copy=E.importRun([],JSON.stringify(n))[0];assert.equal(envelope(copy).amount,1);
 const back=op(n,'release');assert.equal(back.treasury.cash,s.treasury.cash);assert.equal(envelope(back).amount,0);
 assert.throws(()=>op(back,'release'));assert.throws(()=>op(s,'save',1000000));
 back.treasury.transactions.at(-1).amount++;back.treasury.cash++;assert.ok(!E.validate(back));
});
test('prêt limité, remboursement fractionné, report et extinction sans double prélèvement',()=>{
 const s=life(),n=op(s,'borrow',41);assert.equal(actor(n).debt,41);assert.equal(n.treasury.cash,s.treasury.cash+41);
 assert.ok(E.validate(n));assert.throws(()=>op(n,'borrow',41));assert.throws(()=>op(s,'borrow',loanLimit(s)+1));assert.throws(()=>op(life(1890),'borrow',10));
 actor(n).cash=0;payDebts(n,[]);assert.equal(actor(n).debt,41);
 actor(n).cash=100;let next=step(n);assert.equal(actor(next).debt,30);
 next=op(next,'pay',5);assert.equal(actor(next).debt,25);
 for(let i=0;i<3;i++)next=step(next);
 assert.equal(actor(next).debt,0);assert.ok(!actor(next).installment);assert.ok(E.validate(next));
});
