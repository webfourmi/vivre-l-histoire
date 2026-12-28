import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {leisure,leisurePlans,planLeisure} from '../docs/loisirs.mjs';
import {seasons} from '../docs/saisons.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {wardrobe} from '../docs/vetements.mjs';
const create=()=>E.create('Louise','f','paris','aise');
const plan=(s,id,season)=>planLeisure(s,s.year,s.actorId,id,season);
const index=(s,want)=>{const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want));assert.ok(i>=0);return i};
const step=(s,want)=>{const n=E.choose(s,s.year,index(s,want));assert.ok(E.validate(n));return n};
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const fill=s=>['season-knit','flower-market','picnic','fair'].reduce((n,id)=>plan(n,id),s);
test('quatre choix, remplacement et annulation indépendants, coût total et historique annuel',()=>{
 const s=fill(create());assert.ok(E.validate(s));assert.equal(leisurePlans(s).length,4);
 assert.equal(annualPlan(s).committed,11);assert.equal(leisure(s).remaining,leisure(s).reserve-11);
 assert.equal(wardrobe(s).reserve,leisure(s).remaining);
 assert.equal(seasons(s).rows.filter(r=>r.plan).length,4);
 const n=plan(restore(s),'reading');assert.deepEqual(leisurePlans(n).map(e=>e.id),['reading','flower-market','picnic','fair']);
 assert.throws(()=>plan(n,null));const q=plan(n,null,'Printemps');assert.equal(leisurePlans(q).length,3);assert.equal(annualPlan(q).committed,8);
 const outcome=step(q);assert.deepEqual(outcome.leisure.history.map(e=>e.id),['reading','picnic','fair']);assert.deepEqual(leisurePlans(outcome),[]);
 assert.deepEqual(restore(outcome).leisure,outcome.leisure);
});
test('les réserves cumulées bloquent une autre activité payante mais pas un choix gratuit',()=>{
 let s=create();s.stats.reserve=6;s=plan(plan(plan(s,'season-knit'),'flower-market'),'picnic');
 assert.ok(leisure(s).offers.find(o=>o.id==='fair').blocked);assert.throws(()=>plan(s,'fair'));
 assert.equal(leisure(s).offers.find(o=>o.id==='reading').blocked,false);assert.equal(leisure(s).offers.find(o=>o.id==='guinguette').room,3);
 s=plan(s,'season-swap');assert.equal(leisurePlans(s).length,4);assert.equal(leisure(s).remaining,0);
});
test('prévision spécifique à chaque saison si la décision annuelle réduit les fonds',()=>{
 let s=fill(create());s.stats.reserve=14;
 const snap=structuredClone(s),i=1,f=annualPlan(s,i),q=E.choose(s,s.year,i);
 assert.deepEqual(s,snap);assert.ok(E.validate(q));assert.equal(f.balance,q.stats.reserve);
 assert.deepEqual(f.rows.filter(r=>r.view==='leisure').map(r=>[r.season,r.cancelled]),[['Hiver',false],['Printemps',false],['Été',true],['Automne',true]]);
 assert.equal(f.committed,3);assert.deepEqual(q.leisure.history.map(e=>e.id),['season-knit','flower-market']);
});
test('ancien projet unique préservé dans sa saison ; les sauvegardes ne sont pas modifiées à la lecture',()=>{
 let s=create();s.leisure={plan:{id:'picnic',year:s.year,actorId:s.actorId},history:[]};
 const old=structuredClone(s);assert.ok(E.validate(s));assert.deepEqual(restore(s).leisure,s.leisure);
 assert.equal(seasons(s).rows.find(r=>r.name==='Été').plan.id,'picnic');assert.deepEqual(s,old);
 const n=plan(s,'walk');assert.deepEqual(leisurePlans(n).map(e=>e.id),['walk','picnic']);assert.ok(!Object.hasOwn(n.leisure,'plan'));
 const done=step(restore(n));assert.equal(done.leisure.history.length,2);
 for(const change of [x=>x.leisure.history.push(structuredClone(x.leisure.history[0])),x=>x.leisure.history.reverse(),x=>x.leisure.history[1].cost++]){
  const corrupt=structuredClone(done);change(corrupt);assert.equal(E.validate(corrupt),false);
 }
});
test('le changement de personnage ne crée pas une deuxième place dans la saison',()=>{
 let s=step(until(create(),1907),'partner');s=step(s,'child');s=until(s,1916);
 const child=E.childrenOf(s)[0];s=plan(plan(s,'reading'),'walk');
 s=E.switchPerson(s,child.id);const n=plan(s,'winter');
 assert.deepEqual(leisurePlans(n).map(e=>[e.id,e.actorId]),[['winter',child.id],['walk','p0']]);
 const invalid=structuredClone(n);invalid.leisure.plans.push({id:'reading',year:s.year,actorId:'p0'});assert.equal(E.validate(invalid),false);
 assert.ok(E.validate(step(n)));
});
