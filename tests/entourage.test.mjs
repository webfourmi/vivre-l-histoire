import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import * as E from '../docs/engine.mjs';
import {relationTargets,contactAt,resolveRelation} from '../docs/relations.mjs';
import {portraitFor} from '../docs/portraits.mjs';
function advance(s,year){
 while(s.year<year)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 return s;
}
test('distinct contact faces per actor and all 24 files reachable across saves',async()=>{
 const paths=new Set(),s=advance(E.create('Rose','f','paris','aise'),1905);
 for(let i=0;i<80;i++){
  s.relations.seed='contact-'+i;
  const people=relationTargets(s).filter(t=>!t.family);assert.equal(new Set(people.map(t=>t.face)).size,3);
  for(const person of people){
   const series=new Set();
   for(const [age,stage] of [[4,'enfant'],[11,'enfant'],[12,'ado'],[19,'ado'],[20,'adulte'],[39,'adulte'],[40,'mature'],[55,'mature']]){
    const card=portraitFor(person,person.birthYear+age);assert.equal(card.stage,stage);series.add(card.series);paths.add(card.src)
   }
   assert.equal(series.size,1)
  }
 }
 assert.equal(paths.size,24);let bytes=0;
 for(const path of paths){const file=await fs.readFile(new URL('../docs/'+path,import.meta.url));assert.equal(file.subarray(8,12).toString(),'WEBP');bytes+=file.length}
 assert.ok(bytes<500000);
});
test('journal uses past portrait, current face ages, old saves and reimport keep identity',()=>{
 let s=advance(E.create('Rose','f','village','aise'),1890);delete s.relations;delete s.sideStory;
 const raw=JSON.stringify(s),person=contactAt(s,'p0','npc:friend',1890),first=portraitFor(person,1890);
 assert.equal(first.stage,'enfant');assert.equal(JSON.stringify(s),raw);
 s=resolveRelation(s,1890,'p0','npc:friend','news');s=advance(s,1939);
 const copy=E.importRun([],JSON.stringify(s))[0],old=contactAt(copy,'p0','npc:friend',1890),now=contactAt(copy,'p0','npc:friend',1939);
 assert.deepEqual(portraitFor(old,1890),first);assert.equal(now.name,person.name);assert.equal(portraitFor(now,1939).series,first.series);assert.equal(portraitFor(now,1939).stage,'mature');
 assert.equal(contactAt(copy,'p0','npc:neighbor',1890),null);assert.equal(contactAt(copy,'p0','p1',1939),copy.family.find(p=>p.id==='p1'));
});
