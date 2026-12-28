import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';

const index=(s,want)=>{const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want));assert.ok(i>=0,want+' '+s.year);return i};
const step=(s,want)=>E.choose(s,s.year,index(s,want));
function until(s,y,picks={}){while(s.year<y){if(s.ended)s=E.continue1940(s);s=E.choose(s,s.year,picks[s.year]??index(s));assert.ok(E.validate(s),'year '+s.year)}return s}
function family(widow=true,professional=false){
 let s=E.create('Louise','f','paris','aise');
 if(professional)s=enroll(until(activateTreasury(s),1898),1898,'p0','vente');
 s=until(s,1933,{1907:0,1908:0,1911:0,1921:0,1926:1,1931:0,1932:1});
 if(widow)s=step(s,'widow');else s=step(s);
 return until(s,1938,{1935:1});
}
const rec=n=>n.successions.find(r=>r.personId==='p0');
test('simulation du patrimoine sans mutation, choix du cadet, partage et souvenirs indépendants',()=>{
 const s=family(),copy=structuredClone(s),i=index(s,'death'),[older,younger]=E.successorCandidates(s);
 assert.equal(older.id,'child-1909');assert.equal(younger.id,'child-1912');
 const estimate=E.successionDetails(s,E.successionEstimate(s),{estimate:true});
 assert.equal(estimate.record.status,'settled');assert.equal(estimate.heirs.length,2);
 const previous=E.successionPreview(s,i),preview=E.successionPreview(s,i,younger.id);
 assert.deepEqual(s,copy);assert.equal(preview.record.successorId,younger.id);
 assert.deepEqual(preview.heirs,previous.heirs);assert.deepEqual(preview.objects,previous.objects);
 assert.equal(preview.heirs.reduce((sum,h)=>sum+h.net,0),preview.net);
 const n=E.choose(s,s.year,i,undefined,younger.id);
 assert.deepEqual(E.successionDetails(n,rec(n)),preview);
 assert.equal(n.year,1939);assert.equal(n.actorId,younger.id);assert.ok(E.validate(n));
 assert.ok(lineageTimeline(n,younger.id).some(x=>x.id==='succession-p0'&&x.detail.includes(younger.name)));
 const reload=E.importBackup([],JSON.stringify(E.exportBackup([n])))[0];assert.deepEqual(rec(reload),rec(n));
 assert.ok(E.validate(until(reload,1946)));
});
test('les revenus et achats de l’année entrent dans la prévision, sans modifier la caisse commune',()=>{
 let s=family(true,true),p=E.activePerson(s);p.cash=10000;p.debt=0;
 const price=market(s).stock.find(o=>o.id==='watch').price;
 const without=E.successionPreview(s,index(s,'death'));
 s=planOrder(s,s.year,s.actorId,'watch','cash');const copy=structuredClone(s);
 const i=index(s,'death'),candidate=E.successorCandidates(s).at(-1).id,preview=E.successionPreview(s,i,candidate);
 const budget=annualPlan(s,i),n=E.choose(s,s.year,i,undefined,candidate);
 assert.deepEqual(s,copy);assert.equal(without.record.cash-preview.record.cash,price);
 assert.ok(preview.objects.some(x=>x.label.includes('Montre'))||preview.record.status==='pending');
 assert.deepEqual(E.successionDetails(n,rec(n)),preview);
 assert.equal(n.treasury.cash,budget.balance);assert.ok(E.validate(n));
});
test('les cas non couverts restent non répartis, même si on joue un enfant',()=>{
 for(const bad of ['spouse','debt','odd']){
  let s=family(bad!=='spouse');const p=E.activePerson(s);
  if(bad==='debt'){p.cash=0;p.debt=10000}
  if(bad==='odd'){p.cash=1;p.debt=0}
  const i=index(s,'death'),id=E.successorCandidates(s).at(-1).id,m=E.successionPreview(s,i,id);
  assert.equal(m.record.status,'pending',bad);assert.equal(m.heirs.length,0);assert.ok(m.objects.every(o=>o.to===null));
  const n=E.choose(s,s.year,i,undefined,id);assert.deepEqual(E.successionDetails(n,rec(n)),m);assert.equal(n.actorId,id);
  assert.ok(E.validate(n));
 }
});
test('branche de veuvage : aucun changement de personnage, estimation exacte',()=>{
 const s=until(E.create('Louise','f','village','aise'),1933,{1907:0,1908:0,1911:0}),i=index(s,'widow');
 const m=E.successionPreview(s,i),n=E.choose(s,s.year,i);
 assert.equal(n.actorId,s.actorId);assert.equal(m.record.personId,'spouse');assert.equal(m.record.status,'pending');
 assert.deepEqual(m,E.successionDetails(n,n.successions.find(x=>x.personId==='spouse')));
 assert.ok(!Object.hasOwn(m.record,'successorId'));assert.ok(E.validate(n));
});
test('refus des successeurs non jouables, des choix périmés et des traces falsifiées ; anciennes successions intactes',()=>{
 const s=family(),i=index(s,'death');
 for(const id of ['p0','p1','spouse','inconnu',null])assert.throws(()=>E.choose(s,s.year,i,undefined,id));
 assert.throws(()=>E.choose(s,s.year-1,i,undefined,'child-1912'));
 assert.throws(()=>E.choose(s,s.year,index(s),undefined,'child-1912'));
 const n=E.choose(s,s.year,i,undefined,'child-1912');
 for(const id of ['p0','p1','spouse','inconnu','child-1909']){const bad=structuredClone(n);rec(bad).successorId=id;assert.equal(E.validate(bad),false)}
 const old=structuredClone(n);delete rec(old).successorId;const before=structuredClone(old);
 assert.ok(E.validate(old));assert.deepEqual(E.migrate(old),before);assert.deepEqual(old,before);
 assert.equal(E.successionEstimate(n,'p0'),null);
});
test('aucune descendance, estimation en attente et aucune branche de décès imposée',()=>{
 const s=until(E.create('Louise','f','paris','aise'),1938,{1907:1,1908:1,1911:1,1930:1,1934:1});
 assert.equal(E.successorCandidates(s).length,0);assert.equal(E.successionEstimate(s).status,'pending');
 const i=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='death');
 assert.equal(E.successionPreview(s,i),null);assert.ok(E.validate(until(s,1946)));
});
