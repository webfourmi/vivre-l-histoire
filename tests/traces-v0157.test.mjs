import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {traceHistory,dueTraces} from '../docs/traces.mjs';
import {answerMessage,incoming} from '../docs/nouvelles.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const actor=E.activePerson;
function step(s,i){
 const options=E.currentEvent(s).choices;
 const preferred=options.findIndex(c=>['partner','child','expand'].includes(c.familyAction)&&E.available(s,c));
 return E.choose(s,s.year,i??(preferred>=0?preferred:options.findIndex(c=>!c.familyAction&&E.available(s,c))));
}
function until(s,y){while(s.year<y)s=step(s);return s}
function start(seed='souvenirs'){
 const s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed=seed;return s;
}
const reload=s=>E.importRun([],JSON.stringify(s))[0];
test('1897, 1914 et 1930 · trois orientations, transmission aux enfants et gains plafonnés',()=>{
 for(const [i,key] of ['savoir','habilete','liens'].entries()){
  let s=until(step(until(start(),1897),i),1914);
  const before=structuredClone(s),expected=annualPlan(s,0);
  assert.deepEqual(s,before);assert.equal(dueTraces(s)[0].delta[key],5);
  s=step(s,0);assert.deepEqual(s.journal.at(-1).changes,expected.changes);
  assert.equal(traceHistory(s)[0].kind,'orientation');
  s=until(reload(s),1930);
  const kids=E.childrenOf(s).filter(c=>1930-c.birthYear>=6);assert.ok(kids.length>0);
  const due=dueTraces(s).filter(e=>e.kind==='inherit');
  assert.equal(due.length,kids.length);
  assert.equal(due[0].delta[key],i===0?6:4);
  assert.equal(due[0].delta.savoir,i===0?6:2);
  kids[0].stats[key]=99;
  s=step(s);assert.ok(E.validate(s));assert.equal(s.family.find(p=>p.id===kids[0].id).stats[key],100);
  const restored=reload(s);assert.deepEqual(traceHistory(restored),traceHistory(s));
  assert.equal(traceHistory(step(restored)).filter(e=>e.kind==='inherit').length,kids.length);
  for(const edit of [t=>t[0].source++,t=>t[0].targetId='p0',t=>t.push(t[0]),t=>t[0].changes[key]=80]){
   const bad=structuredClone(s);edit(bad.journal.at(-1).traces);assert.equal(E.validate(bad),false);
  }
 }
});
test('un don entre membres de la fratrie revient une seule fois après plusieurs années difficiles',()=>{
 let s=until(start('fratrie'),1928);s=E.switchPerson(s,E.childrenOf(s)[0].id);
 while(!s.ended&&incoming(s)?.kind!=='support')s=step(s);
 const m=incoming(s);assert.ok(m);actor(s).cash=100;
 const end=x=>until(E.continue1940(until(x,1940)),1946);
 const yes=end(answerMessage(s,m,0)),no=end(answerMessage(s,m,2));
 const result=traceHistory(reload(yes)).filter(e=>e.kind==='support');
 assert.equal(result.length,1);assert.ok(result[0].year>=m.year+3);assert.equal(result[0].targetId,s.actorId);
 assert.ok(result[0].text.includes(m.name));assert.equal(traceHistory(no).filter(e=>e.kind==='support').length,0);
});
test('le conseil au jeune s’applique même lorsque le parent reste le personnage joué',()=>{
 let s=until(start(),1921);
 while(!s.ended&&incoming(s)?.kind!=='advice')s=step(s);
 const m=incoming(s);assert.ok(m);
 for(const [index,key] of ['savoir','habilete'].entries()){
  const n=until(answerMessage(s,m,index),m.year+6);
  const result=traceHistory(reload(n)).find(e=>e.kind==='advice');
  assert.equal(result.targetId,m.targetId);assert.equal(result.year,m.year+5);
  assert.ok(Object.hasOwn(result.changes,key));assert.equal(n.actorId,'p0');
 }
});
