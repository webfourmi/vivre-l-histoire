import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {planVisit} from '../docs/quartier.mjs';
const create=(region='paris',sex='f')=>E.create('Louise',sex,region,'aise');
const pick=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
const step=s=>E.choose(s,s.year,pick(s));
const until=(s,y)=>{while(s.year<y){if(s.ended)s=E.continue1940(s);s=step(s)}return s};
const plan=(s,id)=>planLeisure(s,s.year,s.actorId,id);
const has=(s,id)=>leisure(s).calendar.some(o=>o.id===id);
test('calendrier chronologique et régional sans doublons de 1884 à 1945',()=>{
 for(const r of ['paris','village']){
  let s=create(r);
  for(let y=1884;y<=1945;y++){
   if(s.ended)s=E.continue1940(s);
   const {calendar,offers}=leisure(s);
   assert.ok(calendar.length>0);
   assert.equal(new Set(offers.map(o=>o.id)).size,offers.length);
   assert.ok(calendar.every((o,i)=>!i||o.month>=calendar[i-1].month));
   if(r==='paris')assert.ok(!has(s,'seed-market')&&!has(s,'harvest'));
   else assert.ok(!has(s,'flower-market')&&!has(s,'montmartre'));
   assert.equal(has(s,'montmartre'),r==='paris'&&y>=1934&&y<=1938);
   assert.equal(has(s,'parade-19'),r==='paris'&&y===1919);
   assert.equal(has(s,'armistice'),y===1918);
   assert.equal(has(s,'paris-44'),r==='paris'&&y===1944);
   assert.equal(has(s,'victory-45'),y===1945);
   s=step(s);
  }
 }
});
test('un loisir au choix, indépendant de la visite, un seul débit au bilan',()=>{
 const s=planVisit(create('village'),1884,'p0','farm',0),n=plan(plan(s,'walk'),'july-ball');
 assert.equal(n.stats.reserve,s.stats.reserve);
 assert.deepEqual(planLeisure(n,n.year,n.actorId,null,'Été').leisure.plans.map(e=>e.id),['walk']);
 const p=annualPlan(n,pick(n));
 assert.equal(p.rows.find(o=>o.view==='leisure'&&o.season==='Été').detail,'14 juillet');
 const done=step(n);
 assert.equal(done.stats.reserve,step(s).stats.reserve-3);
 assert.equal(done.leisure.history.length,2);assert.equal(done.visits.history.length,1);
 assert.equal(done.stats.reserve,p.balance);
 assert.ok(done.journal[0].echoes.some(t=>t.includes('14 juillet')));
 assert.ok(E.validate(done));
});
test('guerre, restrictions et événements datés archivés',()=>{
 const s=until(create(),1918);
 assert.throws(()=>plan(s,'july-ball'));assert.ok(has(s,'parcel'));
 assert.ok(!has(until(create('paris','m'),1918),'armistice'));
 const n=step(plan(s,'armistice'));assert.throws(()=>plan(n,'armistice'));
 const t=step(plan(n,'parade-19'));
 const copy=E.importBackup([],JSON.stringify(E.exportBackup([t])))[0];
 assert.deepEqual(copy.leisure,t.leisure);
 copy.leisure.history[0].id='paris-44';assert.ok(!E.validate(copy));
});
test('événement de fin de récit et coût falsifié',()=>{
 const end=step(plan(until(create(),1945),'victory-45'));
 assert.ok(E.validate(end));assert.equal(end.ended,true);
 assert.equal(leisure(end).history.at(-1).date,'8 mai 1945');
 end.leisure.history[0].cost++;assert.ok(!E.validate(end));
});
