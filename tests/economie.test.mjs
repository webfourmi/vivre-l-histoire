import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s,want){
 const choices=E.currentEvent(s).choices;
 const i=choices.findIndex(c=>c.familyAction===want&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'année '+s.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id,mode='reserve')=>planOrder(s,s.year,s.actorId,id,mode);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const item=(s,id)=>market(s).stock.find(x=>x.id===id);
import {indices,activateEconomy,priceAt,wageAt} from '../docs/economie.mjs';
test('Repères historiques, déflation et divergence des indices',()=>{
 assert.deepEqual(indices(1914,'paris'),{price:100,wage:100,power:100});
 for(const [year,price,wage] of [[1920,371,384],[1927,541,555],[1930,639,694]]){
  const s={year,region:'paris',economyFrom:1884};
  assert.equal(priceAt(s,100),price);assert.equal(wageAt(s,100),wage);
 }
 assert.equal(indices(1935,'paris').price,438);
 assert.equal(indices(1945,'paris').price,3344.2);
 assert.equal(indices(1945,'village').price,3744.05);
 assert.ok(indices(1945,'village').power>indices(1945,'paris').power);
});
test('Activation en 1938 après achat et carrière, conservation des archives',()=>{
 let s=until(create(),1898);
 s=until(enroll(s,1898,s.actorId,'vente'),1920);
 s=until(step(plan(s,'book','cash')),1938);
 const original=structuredClone(s),n=activateEconomy(s);
 assert.deepEqual(s,original);assert.deepEqual(n.family,original.family);
 assert.ok(n.objects.some(o=>o.purchase?.id==='book'));
 assert.deepEqual(n.objects,original.objects);assert.deepEqual({...restore(n),id:n.id},n);
 assert.equal(item(n,'book').change,null);
 assert.ok(item(n,'book').price>item(s,'book').price);
 assert.throws(()=>activateEconomy(n));
 assert.ok(!E.validate({...n,economyFrom:1939}));
 assert.ok(!E.validate({...n,economyFrom:1914}));
 const next=step(n);
 assert.deepEqual({...restore(next),id:next.id},next);
});
