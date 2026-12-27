import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {planHome,forecast} from '../docs/foyer.mjs';
import {planFood,food} from '../docs/alimentation.mjs';
import {planInfo,information} from '../docs/information.mjs';
import {enroll} from '../docs/metiers.mjs';
const create=()=>E.create('Louise','f','paris','modeste');
function until(s,y){
 while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 return s;
}
test('1884 : repas et courrier organisés par les adultes sans gain technique du bébé',()=>{
 const s=create(),n=planFood(planInfo(s,1884,'p0','telegram','ask'),1884,'p0','market');
 assert.equal(food(n).offers.find(o=>o.id==='market').delta.habilete,undefined);
 assert.equal(information(n).plan.name,'Famille de Louise');
 assert.equal(E.choose(n,1884,0).stats.habilete,E.choose(s,1884,0).stats.habilete);
 assert.equal(information(until(s,1890)).offers.find(o=>o.id==='telegram').delta.habilete,1);
});
test('projet non réalisable après décision : aucun débit, prévision sans mutation',()=>{
 const s=create();s.stats.reserve=10;
 const n=planFood(s,1884,'p0','market'),before=structuredClone(n),p=annualPlan(n,1);
 assert.equal(p.rows[0].cancelled,true);assert.equal(p.committed,0);assert.equal(p.balance,0);
 assert.deepEqual(n,before);assert.equal(annualPlan(n,0).balance,7);
});
test('1907 : la confirmation comprend le nouveau convive et préserve le brouillon',()=>{
 let s=until(create(),1898);s=until(enroll(s,1898,'p0','vente'),1907);
 s=planHome(s,1907,'p0','budget','p0','half');
 const i=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner'),before=structuredClone(s);
 const p=annualPlan(s,i);assert.deepEqual(s,before);
 assert.equal(p.budget.spent,forecast(s).budget.spent+65);
 assert.deepEqual(p.budget,E.choose(s,1907,i).home.years.at(-1).budget);
});
test('caisse ajustable : contributions bornées aux revenus, conservation des anciens fonds et réimport',()=>{
 let s=until(create(),1898);s=until(enroll(s,1898,'p0','domestique'),1907);
 s=planHome(s,1907,'p0','budget','p0','flex');
 const initial=E.activePerson(s).cash;
 const n=E.choose(s,1907,E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner'));
 const b=n.home.years.at(-1).budget,x=b.incomes[0];
 assert.equal(x.contribution,Math.min(x.pay,Math.max(b.spent,Math.floor(x.pay/2))));
 assert.equal(E.activePerson(n).cash,initial+x.pay-x.contribution);
 assert.equal(E.importBackup([],JSON.stringify(E.exportBackup([n])))[0].home.mode,'flex');
});
test('1935 : deux alternatives gratuites varient selon le lieu et le milieu',()=>{
 const s=until(create(),1935);
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise']){
  const state={...s,region,wealth},choices=E.currentEvent(state).choices.slice(-2);
  assert.ok(choices.every(c=>E.available(state,c)));
  assert.match(choices[0].label,region==='paris'?/chaise/:/outil/);
  assert.match(choices[1].label,wealth==='modeste'?/vêtements/:/albums/);
 }
});
