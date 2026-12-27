import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {district,planVisit,settleVisit} from '../docs/quartier.mjs';
const create=(region='paris',sex='f')=>E.create('Louise',sex,region,'aise');
const pick=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
const step=s=>E.choose(s,s.year,pick(s));
const plan=(s,id,action=0)=>planVisit(s,s.year,s.actorId,id,action);
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const has=(s,id)=>district(s).places.some(p=>p.id===id);
test('lieux de Paris et du village selon la période',()=>{
 const p=until(create(),1899),v=create('village');
 assert.equal(district(p).places.length,10);assert.equal(district(v).places.length,9);
 assert.throws(()=>plan(p,'metro'));assert.ok(has(step(p),'metro'));
 assert.ok(!has(v,'metro')&&has(v,'fair')&&!has(p,'fair'));
 assert.throws(()=>plan(v,'stage'));assert.throws(()=>plan(p,'bread',2));
 assert.ok(!has(until(v,1914),'fair'));assert.ok(has(until(v,1919),'fair'));
});
test('projet réversible, sans effet avant la décision, bilan et carnet',()=>{
 const s=create(),n=plan(s,'market'),m=plan(n,'school');
 assert.ok(!s.visits);assert.equal(district(n).plan.id,'market');
 assert.equal(district(plan(m,null)).plan,null);
 const copy=structuredClone(m),a=annualPlan(m,pick(m));
 assert.deepEqual(m,copy);assert.equal(a.rows[0].cancelled,false);
 const t=step(m);assert.equal(t.stats.savoir,step(s).stats.savoir+2);
 assert.equal(t.stats.reserve,step(s).stats.reserve);
 assert.equal(district(t).history.length,1);assert.equal(district(t).plan,null);
 assert.ok(t.journal[0].echoes.some(e=>e.includes('École et mairie')));
 assert.throws(()=>planVisit(t,1884,t.actorId,'market',0));
 assert.ok(E.validate(t));assert.ok(E.validate(s));
});
test('visite interrompue sans énergie, mobilisation et retour',()=>{
 const n=plan(create(),'market',1);E.activePerson(n).stats.energie=1;
 const echoes=[];settleVisit(n,echoes);assert.equal(n.visits.history.length,0);
 assert.match(echoes[0],/annulée/);
 const m=until(create('village','m'),1914);assert.ok(district(m).away);
 assert.throws(()=>plan(m,'water'));assert.ok(E.validate(plan(until(m,1919),'water')));
});
test('import des visites, refus des archives incohérentes et doublons',()=>{
 const s=step(plan(create(),'school'));
 const copy=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
 assert.deepEqual(copy.visits,s.visits);
 for(const edit of [{year:1885},{id:'metro'},{action:-1},{actorId:'intrus'},{delta:{energie:10}}]){
  const n=structuredClone(s);Object.assign(n.visits.history[0],edit);assert.ok(!E.validate(n));
 }
 copy.visits.history.push(copy.visits.history[0]);assert.ok(!E.validate(copy));
});
test('changement de personnage, la visite reste attribuée au visiteur initial',()=>{
 let s=until(create(),1907);
 const i=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner'&&E.available(s,c));
 assert.ok(i>=0);s=E.choose(s,s.year,i);
 s=until(s,1921);const other=E.childrenOf(s).find(p=>E.canPlay(s,p));
 E.activePerson(s).stats.savoir=s.stats.savoir=50;
 const n=E.switchPerson(plan(s,'school'),other.id);
 const t=step(n);assert.equal(district(t).history[0].name,s.name);
 assert.equal(t.family.find(p=>p.id===s.actorId).stats.savoir,step(E.switchPerson(s,other.id)).family.find(p=>p.id===s.actorId).stats.savoir+2);
 assert.ok(E.validate(t));
});
test('dernier chapitre, fermeture du carnet et reprise en 1940',()=>{
 const s=until(create('village'),1939);
 const end=step(plan(s,'water'));
 assert.ok(end.ended);assert.throws(()=>plan(end,'water'));
 const next=E.continue1940(end);
 assert.equal(district(next).history.length,1);
 assert.ok(!has(next,'fair'));
 const final=step(plan(until(next,1945),'mill'));
 assert.ok(E.validate(final));assert.equal(district(final).history.length,2);
 assert.equal(district(final).year,1945);
});
