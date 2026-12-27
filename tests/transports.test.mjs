import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {travel,planTravel,travelCommitment} from '../docs/transports.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {planHousing} from '../docs/logement.mjs';
import {planCare} from '../docs/hygiene.mjs';
import {planFood} from '../docs/alimentation.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s){const c=E.currentEvent(s).choices;const i=c.findIndex(o=>!o.familyAction&&E.available(s,o));const n=E.choose(s,s.year,i<0?c.findIndex(o=>E.available(s,o)):i);assert.ok(E.validate(n),'année '+n.year);return n;}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id,purpose='daily')=>planTravel(s,s.year,s.actorId,id,purpose);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const offer=(s,id)=>travel(s).offers.find(o=>o.id===id);
test('métro, autobus, tramway et transports ruraux apparaissent selon les années',()=>{
 let p=create(),v=create('village');
 assert.ok(offer(p,'fiacre')&&offer(p,'tram')&&!offer(p,'cart')&&!offer(p,'metro'));
 assert.ok(offer(v,'cart')&&offer(v,'train')&&!offer(v,'tram'));
 p=until(p,1899);assert.ok(!offer(p,'metro'));p=step(p);assert.ok(offer(p,'metro'));
 p=until(p,1905);assert.ok(!offer(p,'bus'));p=step(p);assert.ok(offer(p,'bus'));
 p=until(p,1914);assert.ok(!offer(p,'fiacre'));
 v=until(v,1924);assert.ok(!offer(v,'bus'));v=step(v);assert.ok(offer(v,'bus'));
 p=until(p,1936);assert.ok(offer(p,'tram'));p=step(p);assert.ok(!offer(p,'tram'));
 assert.ok(!offer(v,'metro'));
});
test('pénuries de carburant, délais et retour progressif',()=>{
 let s=until(create(),1913);
 assert.ok(offer(s,'auto'));const cost=offer(s,'train').cost,duration=offer(s,'train').duration;
 s=step(s);assert.equal(offer(s,'train').cost,cost+1);assert.equal(offer(s,'train').duration,duration+10);
 s=E.continue1940(until(s,1940));assert.ok(!offer(s,'auto')&&offer(s,'metro')&&travel(s).fuel);
 s=until(s,1945);assert.ok(offer(s,'auto'));assert.equal(offer(s,'auto').cost,12);
});
test('vélo débloqué par acquisition au catalogue, pas par achat simultané',()=>{
 let s=until(create(),1906);s.stats.reserve=100;
 assert.ok(!offer(s,'bike'));const q=planOrder(s,s.year,s.actorId,'bike','reserve');
 assert.ok(!offer(q,'bike'));s=step(q);assert.ok(offer(s,'bike')&&travel(s).bike);
 s=until(s,1915);assert.ok(offer(s,'bike'));
});
test('choix du motif, remplacement, annulation et règlement unique',()=>{
 const s=create();const p=plan(s,'train','visit');assert.equal(p.stats.reserve,s.stats.reserve);
 assert.equal(plan(p,null).travel.plan,null);assert.throws(()=>plan(s,'metro','visit'));assert.throws(()=>plan(s,'walk','invalid'));
 const base=step(s),n=step(restore(plan(p,'walk','visit')));
 assert.equal(n.stats.reserve,base.stats.reserve);assert.equal(n.stats.liens,base.stats.liens+4);
 assert.equal(n.stats.energie,Math.max(0,base.stats.energie-2));assert.equal(n.travel.history.length,1);assert.equal(n.travel.plan,null);
 assert.equal(step(n).travel.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Rendre visite à des proches')));
});
test('trajet après les dépenses essentielles et avant le loisir',()=>{
 let s=create();s.stats.reserve=12;
 const a=planCare(s,s.year,s.actorId,'doctor');
 const b=planFood(a,s.year,s.actorId,'market');assert.equal(travel(b).reserve,2);
 assert.throws(()=>plan(b,'train'));assert.ok(!offer(b,'walk').blocked);
 const q=plan(s,'train');assert.equal(travelCommitment(q),7);assert.equal(leisure(q).reserve,5);
 assert.throws(()=>planLeisure(q,q.year,q.actorId,'holiday'));
 const more=planHousing(q,s.year,'move');const n=step(more);
 assert.equal(n.travel.history.length,0);assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Transport')&&x.includes('aucun débit')));
 const c=planOrder(s,s.year,s.actorId,'book','reserve');assert.equal(travel(c).reserve,9);
});
test('validation du motif, coût, anciennes sauvegardes et fin de chapitre',()=>{
 const s=create(),n=step(plan(s,'walk'));
 assert.ok(E.validate(restore(s)));assert.ok(E.validate(restore(n)));
 const bad=structuredClone(n);bad.travel.history[0].cost=1;assert.equal(E.validate(bad),false);
 const wrong=structuredClone(n);wrong.travel.history[0].purpose='x';assert.equal(E.validate(wrong),false);
 const invalid=plan(n,'walk');invalid.travel.plan.year--;assert.equal(E.validate(invalid),false);
 let end=until(n,1940);assert.throws(()=>plan(end,'walk'));
 end=until(E.continue1940(end),1946);assert.ok(E.validate(restore(end)));assert.throws(()=>plan(end,'walk'));
});
