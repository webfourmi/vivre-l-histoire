import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {planHousing,housing} from '../docs/logement.mjs';
import {planHome,forecast} from '../docs/foyer.mjs';
const create=(region='paris',wealth='modeste')=>E.create('Louise','f',region,wealth);
const plan=(s,id)=>planHousing(s,s.year,id);
const reload=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
function step(s){
 const i=E.currentEvent(s).choices.findIndex(c=>!c.familyAction&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?E.currentEvent(s).choices.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'sauvegarde '+n.year);
 return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
test('quatre cadres de départ, lecture sans modification des anciennes parties',()=>{
 const homes=new Set();
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise']){
  const s=create(region,wealth),old=structuredClone(s),h=housing(s);
  homes.add(h.name);assert.equal(h.items.has('bed'),wealth==='aise');
  assert.equal(h.projects.some(x=>x.id==='garden'),region==='village');
  assert.deepEqual(E.migrate(s),old);const copy=reload(s);assert.notEqual(copy.id,s.id);assert.deepEqual({...copy,id:s.id},old);
 }
 assert.equal(homes.size,4);
});
test('projet remplacé ou annulé, sans débit avant la validation annuelle',()=>{
 const s=create(),p=plan(s,'bed');
 assert.equal(s.dwelling,undefined);assert.equal(p.stats.reserve,s.stats.reserve);
 assert.equal(housing(reload(p)).plan.id,'bed');
 assert.deepEqual(plan(p,null).dwelling,{plan:null,history:[]});
 assert.throws(()=>planHousing(p,1885,'stove'));
 assert.throws(()=>plan(p,'own'));assert.throws(()=>plan(p,'power'));
 const base=step(s),n=step(reload(plan(p,'stove')));
 assert.equal(n.stats.reserve,base.stats.reserve-10);
 assert.equal(n.stats.bienetre,Math.min(100,base.stats.bienetre+5));
 assert.equal(n.dwelling.plan,null);assert.equal(n.dwelling.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(e=>e.includes('poêle')));
 assert.throws(()=>plan(n,'stove'));
 assert.equal(step(n).dwelling.history.length,1);
});
test('réserves devenues insuffisantes en cours d’année, aucun débit de projet',()=>{
 const s=create();s.stats.reserve=10;
 const i=E.currentEvent(s).choices.findIndex(c=>c.delta.reserve<0&&E.available(s,c));
 assert.ok(i>=0);
 const a=E.choose(s,s.year,i),b=E.choose(plan(s,'stove'),s.year,i);
 assert.equal(a.stats.reserve,b.stats.reserve);assert.equal(b.dwelling.history.length,0);
 assert.ok(b.journal.at(-1).echoes.some(e=>e.includes('Aucun débit')));
});
test('eau et éclairage selon le lieu et la période',()=>{
 for(const [region,id,y] of [['paris','water',1895],['paris','power',1908],['village','water',1935],['village','power',1928]]){
  let s=until(create(region),y-1);s.stats.reserve=80;assert.throws(()=>plan(s,id));
  s=step(s);s.stats.reserve=80;
  const n=step(plan(s,id));assert.ok(housing(reload(n)).items.has(id));
 }
});
test('charges différées du déménagement, de la propriété et du potager',()=>{
 let s=until(create('village'),1905);s.stats.reserve=100;
 s=planHome(s,s.year,s.actorId,'budget',s.actorId,'half');
 const b=forecast(s).budget.bills;
 const p=plan(s,'move');assert.deepEqual(forecast(p).budget.bills,b);
 s=step(p);assert.equal(housing(s).rooms,3);
 assert.equal(forecast(s).budget.bills.logement,b.logement+20);
 s=step(plan(s,'own'));assert.throws(()=>plan(s,'move'));
 assert.equal(forecast(s).budget.bills.logement,b.logement-15);
 const base=step(s);s=step(plan(s,'garden'));
 assert.equal(forecast(s).budget.bills.alimentation,forecast(base).budget.bills.alimentation-10);
});
test('rejet des doublons, projets fictifs, raccordements prématurés et projets hors calendrier',()=>{
 const s=step(plan(create(),'bed'));
 for(const change of [d=>d.history.push(d.history[0]),d=>d.history[0].id='power',d=>d.history[0].id='garden',d=>d.plan={year:1884,id:'desk'},d=>d.plan={year:1885,id:'bed'},d=>d.history[0].year=1885]){
  const n=structuredClone(s);change(n.dwelling);assert.equal(E.validate(n),false);
 }
});
test('fin de chapitre, poursuite et export à la fin de 1945',()=>{
 const s=until(step(plan(create(),'desk')),1940);
 assert.ok(s.ended);assert.throws(()=>plan(s,'move'));
 const n=until(E.continue1940(reload(s)),1946);
 assert.ok(housing(reload(n)).items.has('desk'));assert.throws(()=>plan(n,'move'));
});
