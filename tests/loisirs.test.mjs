import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {planHousing} from '../docs/logement.mjs';
const actor=E.activePerson;
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s){
 const cs=E.currentEvent(s).choices;
 const i=cs.findIndex(c=>!(c.familyAction)&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?cs.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'année '+n.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id)=>planLeisure(s,s.year,s.actorId,id);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const has=(s,id)=>leisure(s).offers.some(x=>x.id===id);
test('loisirs locaux, saisonniers et restrictions de guerre',()=>{
 const s=create(),v=create('village');
 assert.ok(has(s,'guinguette')&&!has(v,'guinguette'));assert.ok(has(v,'feast')&&!has(s,'feast'));
 assert.ok(!has(s,'cinema')&&has(until(s,1905),'cinema'));
 assert.ok(!has(until(v,1924),'cinema')&&has(until(v,1925),'cinema'));
 const w=until(s,1915);assert.ok(!has(w,'fair')&&has(w,'reading'));
 assert.ok(!has(until(s,1936),'leave'));
});
test('les loisirs sont remplaçables et gratuits ou payants une seule fois après confirmation',()=>{
 const s=create(),a=plan(s,'picnic');
 assert.equal(a.stats.reserve,s.stats.reserve);assert.equal(s.leisure,undefined);
 assert.deepEqual(plan(a,null).leisure.plans,[]);
 const n=step(restore(plan(plan(a,null),'walk'))),base=step(s);
 assert.equal(n.stats.reserve,base.stats.reserve);assert.equal(n.stats.energie,Math.min(100,base.stats.energie+4));
 assert.equal(n.leisure.history.length,1);assert.deepEqual(n.leisure.plans,[]);
 assert.equal(step(n).leisure.history.length,1);
 const b=step(a);assert.equal(b.stats.reserve,base.stats.reserve-3);
});
test('le logement et les achats passent avant les loisirs',()=>{
 let s=create();s.stats.reserve=12;
 const a=plan(s,'picnic'),b=planHousing(a,s.year,'move');
 assert.equal(leisure(b).reserve,0);assert.throws(()=>plan(b,'fair'));
 const n=step(b);assert.equal(n.leisure.history.length,0);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Aucun débit')));
 const c=planOrder(s,s.year,s.actorId,'book','reserve');
 assert.equal(leisure(c).reserve,9);
});
test('la bicyclette et la radio débloquent des activités seulement après acquisition',()=>{
 let s=until(create(),1906);s.stats.reserve=100;
 const t=planOrder(s,s.year,s.actorId,'bike','reserve');
 assert.equal(has(t,'bike'),false);
 s=step(t);assert.ok(has(s,'bike'));
 s=until(s,1930);s.stats.reserve=100;assert.ok(!has(s,'radio'));
 s=step(planOrder(s,s.year,s.actorId,'radio','reserve'));assert.ok(has(s,'radio'));
});
test('les congés payés sont proposés dès 1936 aux personnages rémunérés dans leur métier',()=>{
 let s=until(create(),1905);
 for(const k of ['energie','savoir','habilete'])s.stats[k]=actor(s).stats[k]=85;
 s=until(enroll(s,s.year,s.actorId,'vente'),1935);assert.ok(!has(s,'leave'));
 s=step(s);assert.ok(has(s,'leave'));s.stats.reserve=100;
 s=step(restore(plan(s,'leave')));assert.ok(E.validate(restore(s)));assert.equal(s.leisure.history[0].id,'leave');
});
test('imports et fins de chapitre',()=>{
 let s=step(plan(create(),'reading'));
 const bad=structuredClone(s);bad.leisure.history[0].cost=9;assert.equal(E.validate(bad),false);
 const p=plan(s,'walk');p.leisure.plans[0].year--;assert.equal(E.validate(p),false);
 s=until(s,1940);assert.throws(()=>plan(s,'walk'));
 s=until(E.continue1940(restore(s)),1946);assert.ok(E.validate(restore(s)));
 assert.equal(s.leisure.history.length,1);assert.throws(()=>plan(s,'walk'));
});
