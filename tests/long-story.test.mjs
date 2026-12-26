import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {personalEventFor} from '../docs/personal-events.mjs';
import {resolveRelation} from '../docs/relations.mjs';
import {longStoryText,longStoryStatus} from '../docs/long-story.mjs';
function year(s,index=null,prefer=[]){
 const options=E.currentEvent(s).choices;const preferred=options.findIndex(c=>prefer.includes(c.familyAction)&&E.available(s,c));
 return E.choose(s,s.year,index??(preferred>=0?preferred:options.findIndex(c=>E.available(s,c))));
}
function at(y,prefer=[]){let s=E.create('Louise','f','paris','aise');while(s.year<y)s=year(s,null,prefer);return s}
function until(s,y,prefer=[]){while(s.year<y)s=year(s,null,prefer);return s}
const record=(s,kind,sourceYear)=>s.longStory?.records.find(r=>r.kind===kind&&r.sourceYear===sourceYear);
test('annual source schedules exactly once, delayed effect and journal at due year',()=>{
 let s=at(1896),before=structuredClone(s);s=year(s,0);
 assert.deepEqual(before.longStory.records,[]);const r=record(s,'annual',1896);
 assert.equal(r.ruleId,'learning');assert.equal(r.dueYear,1900);assert.equal(r.outcome,null);assert.equal(longStoryStatus(r),'À venir');assert.ok(E.validate(s));assert.equal(longStoryText(s,r).source,'Approfondir la lecture et le calcul');
 s=until(s,1900);assert.equal(record(s,'annual',1896).outcome,null);
 // Keep the learning index below its ceiling to compare the precise effect.
 s.stats.savoir=30;E.activePerson(s).stats.savoir=30;
 const control=structuredClone(s);control.longStory.records=control.longStory.records.filter(x=>x.sourceYear!==1896);
 const other=year(control,1),n=year(s,1);const done=record(n,'annual',1896);
 assert.equal(n.stats.savoir-other.stats.savoir,4);assert.deepEqual(done.outcome,{year:1900,status:'applied',changes:{savoir:4}});
 assert.equal(longStoryStatus(done),'Réalisé');assert.ok(n.journal.at(-1).echoes.some(e=>e.includes('Écho de 1896')));
 assert.ok(E.validate(n));assert.equal(record(year(n),'annual',1896).outcome.year,1900);
});
test('personal source only for selected actions; relation threshold and unique recurrence',()=>{
 let s=at(1892),e;
 for(let i=0;i<1000;i++){s.sideStory.seed='memory-'+i;e=personalEventFor(s);if(e?.id==='lecture')break}
 assert.equal(e.id,'lecture');
 const skipped=E.resolvePersonalEvent(s,s.year,s.actorId,e.id,null);assert.equal(record(skipped,'personal',1892),undefined);
 s=E.resolvePersonalEvent(s,s.year,s.actorId,e.id,0);assert.equal(record(s,'personal',1892).dueYear,1896);assert.ok(E.validate(s));
 s=resolveRelation(s,s.year,s.actorId,'p1','trust');assert.equal(record(s,'relation',1892),undefined);
 s=year(s);s=resolveRelation(s,s.year,s.actorId,'p1','trust');assert.equal(record(s,'relation',1893).ruleId,'trust');
 s=year(s);s=resolveRelation(s,s.year,s.actorId,'p1','distance');s=year(s);s=resolveRelation(s,s.year,s.actorId,'p1','trust');s=year(s);s=resolveRelation(s,s.year,s.actorId,'p1','trust');
 assert.equal(s.longStory.records.filter(x=>x.kind==='relation'&&x.ruleId==='trust').length,1);assert.ok(E.validate(s));s=year(s);assert.equal(record(s,'personal',1892).outcome.year,1896);
});
test('object transmission targets the descendant even when another person is played; first gift/year only',()=>{
 let s=at(1918,['partner','child']);const child=s.family.find(p=>p.role==='Enfant'&&E.canPlay(s,p));assert.ok(child);
 const objects=s.objects.filter(o=>o.ownerId===s.actorId);assert.ok(objects.length>=2);
 s=E.transferObject(s,objects[0].id,child.id);s=E.transferObject(s,objects[1].id,child.id);
 const r=record(s,'transmission',1918);assert.equal(r.originId,'p0');assert.equal(r.targetId,child.id);assert.equal(r.sourceId,objects[0].id);assert.equal(r.dueYear,1920);
 assert.equal(s.longStory.records.filter(x=>x.kind==='transmission'&&x.sourceYear===1918).length,1);
 s=until(s,1920);const control=structuredClone(s);control.longStory.records=control.longStory.records.filter(x=>x!==null&&!(x.kind==='transmission'&&x.sourceYear===1918));
 const other=year(control),n=year(s);assert.equal(n.actorId,'p0');
 const t=n.family.find(p=>p.id===child.id),c=other.family.find(p=>p.id===child.id);
 assert.equal(t.stats.savoir-c.stats.savoir,3);assert.equal(t.stats.bienetre-c.stats.bienetre,3);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes(child.name)&&x.includes('Souvenir reçu')));
 assert.ok(E.validate(n));assert.deepEqual(E.importRun([],JSON.stringify(n))[0].longStory,n.longStory);
});
test('no effect on a deceased target, future due beyond 1939 remains pending',()=>{
 let s=at(1936,['partner','child']);s=year(s,0);assert.equal(record(s,'annual',1936).dueYear,1939);s=year(s,2);assert.equal(record(s,'annual',1937).dueYear,1940);
 const d=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='death'&&E.available(s,c));assert.ok(d>=0);
 s=year(s,d);assert.equal(s.year,1939);assert.notEqual(s.actorId,'p0');s=year(s);
 assert.equal(s.ended,true);assert.deepEqual(record(s,'annual',1936).outcome,{year:1939,status:'missed',changes:{}});assert.equal(longStoryStatus(record(s,'annual',1937)),'Après ce chapitre');assert.ok(E.validate(s));
});
test('old saves unchanged on load/import; never backfill historical echoes',()=>{
 const s=at(1905);delete s.longStory;const before=JSON.stringify(s);
 assert.equal(JSON.stringify(E.migrate(s)),before);assert.equal(E.importRun([],before)[0].longStory,undefined);
 let n=year(s);assert.equal(n.longStory,undefined);n=year(n,0);assert.ok(E.validate(n));assert.equal(n.longStory.records.length,1);assert.equal(n.longStory.records[0].sourceYear,1906);
});
test('malformed records and early/late outcomes are rejected by import validation',()=>{
 let s=year(at(1896),0);
 for(const corrupt of [x=>x.longStory.records.push(structuredClone(x.longStory.records[0])),x=>x.longStory.records[0].dueYear++,x=>x.longStory.records[0].sourceYear=1884,x=>x.longStory.records[0].ruleId='craft',x=>x.longStory.records[0].targetId='p2',x=>x.longStory.records[0].outcome={year:1900,status:'applied',changes:{savoir:4}}]){
  const n=structuredClone(s);corrupt(n);assert.equal(E.validate(n),false);assert.throws(()=>E.migrate(n));
 }
 s=until(s,1901);for(const corrupt of [x=>x.longStory.records[0].outcome=null,x=>x.longStory.records[0].outcome.changes.savoir=99,x=>x.longStory.records[0].outcome.status='missed']){
  const n=structuredClone(s);corrupt(n);assert.equal(E.validate(n),false)
 }
});
test('24 mixed life simulations keep 56 turns, all outcomes bounded, imports and side modules compatible',()=>{
 for(let i=0;i<24;i++){let s=E.create('Camille',i%2?'f':'m',i%3?'village':'paris','aise');s.sideStory.seed='mix-'+i;
 while(!s.ended){
  const event=personalEventFor(s);if(event){const index=event.choices.findIndex(c=>Object.entries(c.min).every(([k,v])=>s.stats[k]>=v));s=E.resolvePersonalEvent(s,s.year,s.actorId,event.id,index)}
  if(s.age>=6&&s.actorId==='p0'&&s.year%2===0)s=resolveRelation(s,s.year,s.actorId,'p1','trust');
  const kids=s.family.filter(p=>p.role==='Enfant'&&E.canPlay(s,p));const obj=s.objects.find(o=>o.ownerId===s.actorId&&kids.some(p=>E.canTransfer(s,o,p)));if(obj&&s.year%3===0){const kid=kids.find(p=>E.canTransfer(s,obj,p));s=E.transferObject(s,obj.id,kid.id)}
  assert.ok(E.validate(s));const preferred=E.currentEvent(s).choices.findIndex(c=>['partner','child','death','widow'].includes(c.familyAction)&&E.available(s,c));const available=E.currentEvent(s).choices.map((c,index)=>E.available(s,c)?index:-1).filter(x=>x!==-1);
  s=year(s,i%2&&preferred>=0?preferred:available[(s.year+i)%available.length]);assert.ok(E.validate(s),`${i}:${s.year}`)
 }
 assert.equal(s.journal.length,56);assert.ok(s.longStory.records.length>0);assert.ok(s.longStory.records.some(r=>r.outcome?.status==='applied'));
 assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].longStory,s.longStory)
 }
});
test('effort has a bounded mixed consequence; at zero or ceiling no artificial effect',()=>{
 let s=year(at(1897),0);assert.equal(record(s,'annual',1897).ruleId,'strain');s=until(s,1900);
 s.stats.energie=0;E.activePerson(s).stats.energie=0;s.stats.savoir=100;E.activePerson(s).stats.savoir=100;
 const n=year(s,1),r=record(n,'annual',1897);
 assert.deepEqual(r.outcome.changes,{energie:0,savoir:0});assert.ok(E.validate(n));
});
