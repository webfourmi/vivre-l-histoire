import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {personalEvents,personalEventFor as offer,personalChoiceAvailable as allowed,personalRecordText,fitsYear} from '../docs/personal-events.mjs';
const annual=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
function at(year,region='paris',sex='f'){
 let s=E.create('Louise',sex,region,'aise');while(s.year<year)s=annual(s);return s;
}
function findOffer(s,predicate=()=>true){
 for(let i=0;i<5000;i++){s.sideStory.seed='fixture-'+i;const e=offer(s);if(e&&predicate(e))return e}
 throw Error('Offer not found');
}
const resolve=(s,e,i)=>E.resolvePersonalEvent(s,s.year,s.actorId,e.id,i);
test('catalogue: 36 unique events, bounded choices, region and date gates',()=>{
 assert.equal(personalEvents.length,36);assert.equal(new Set(personalEvents.map(e=>e.id)).size,36);
 for(const e of personalEvents){assert.ok(e.title&&e.text);assert.equal(e.choices.length,2);for(const c of e.choices){assert.ok(c.label&&c.reply);for(const [k,v] of Object.entries(c.delta)){assert.ok(k in E.labels);assert.ok(Number.isInteger(v)&&Math.abs(v)<=6)}for(const [k,v] of Object.entries(c.min)){assert.ok(k in E.labels);assert.ok(v>=0&&v<=100)}}}
 const radio=personalEvents.find(e=>e.id==='radio');assert.equal(fitsYear(radio,30,1924,'paris'),false);assert.equal(fitsYear(radio,30,1925,'paris'),true);
 assert.equal(offer(at(1887)),null);
});
test('stable offer in persisted/imported saves and legacy V3, choices do not move time',()=>{
 const s=at(1895),e=findOffer(s),before=structuredClone(s);
 assert.equal(offer(E.migrate(JSON.parse(JSON.stringify(s)))).id,e.id);
 assert.equal(offer(E.importRun([],JSON.stringify(s))[0]).id,e.id);
 const n=resolve(s,e,1);assert.deepEqual(s,before);assert.equal(n.year,s.year);assert.deepEqual(n.journal,s.journal);assert.ok(E.validate(n));assert.equal(offer(n),null);assert.throws(()=>resolve(n,e,1));
 assert.equal(personalRecordText(n.sideStory.entries[0]).title,e.title);
 assert.throws(()=>E.resolvePersonalEvent(s,s.year+1,s.actorId,e.id,1));assert.throws(()=>E.resolvePersonalEvent(s,s.year,'p1',e.id,1));assert.throws(()=>resolve(s,e,99));
 delete s.sideStory;let legacy=s;while(!offer(legacy))legacy=annual(legacy);
 const le=offer(legacy);assert.equal(offer(E.importRun([],JSON.stringify(legacy))[0]).id,le.id);assert.ok(E.validate(resolve(legacy,le,null)));
});
test('skipping is recorded, costs and actual clamped effects are respected',()=>{
 const s=at(1900),e=findOffer(s,x=>x.choices.some(c=>c.min.reserve));const skipped=resolve(s,e,null);
 assert.deepEqual(skipped.stats,s.stats);assert.equal(skipped.sideStory.entries[0].choice,null);assert.equal(offer(skipped),null);assert.ok(E.validate(skipped));
 s.stats.reserve=0;assert.equal(allowed(s,e.choices[0]),false);assert.throws(()=>resolve(s,e,0));
 for(const k of Object.keys(s.stats))if(k!=='reserve'){s.stats[k]=100;E.activePerson(s).stats[k]=100}
 const done=resolve(s,e,1);assert.ok(E.validate(done));assert.ok(Object.values(done.sideStory.entries[0].changes).every(v=>v<=0));
});
test('no household event while mobilised except correspondence; date and context match',()=>{
 let s=at(1914,'village','m');assert.equal(E.activePerson(s).war,'mobilise');
 let seen=0;for(let i=0;i<100;i++){s.sideStory.seed='war-'+i;const e=offer(s);if(e){seen++;assert.equal(e.id,'guerre-lettre')}}
 assert.ok(seen>10&&seen<70);
 s=at(1904,'village');for(let i=0;i<100;i++){s.sideStory.seed='village-'+i;const e=offer(s);if(e){assert.notEqual(e.region,'paris');assert.notEqual(e.context,'partner');assert.notEqual(e.context,'child');assert.ok(fitsYear(e,s.age,s.year,s.region))}}
});
test('one episode per family-year, even after changing active generation',()=>{
 let s=at(1884);while(s.year<1918){const event=E.currentEvent(s);const preferred=event.choices.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));s=E.choose(s,s.year,preferred>=0?preferred:event.choices.findIndex(c=>E.available(s,c)))}
 const child=s.family.find(p=>p.role==='Enfant'&&E.canPlay(s,p));assert.ok(child);
 const e=findOffer(s),n=resolve(s,e,1),changed=E.switchPerson(n,child.id);
 assert.equal(offer(changed),null);assert.ok(E.validate(changed));assert.deepEqual(child.stats,E.activePerson(changed).stats);
});
test('24 full life simulations preserve 56 annual turns, diversity, validation and backup',()=>{
 const used=new Set();for(let i=0;i<24;i++){let s=E.create('Camille',i%2?'f':'m',i%3?'village':'paris','aise');s.sideStory.seed='life-'+i;
 while(!s.ended){const e=offer(s);if(e){assert.ok(!s.sideStory.entries.some(x=>x.eventId===e.id));used.add(e.id);s=resolve(s,e,i%3===0?null:e.choices.findIndex(c=>allowed(s,c)));assert.ok(E.validate(s));}s=annual(s);assert.ok(E.validate(s))}
 assert.equal(s.journal.length,56);assert.ok(s.sideStory.entries.length>0&&s.sideStory.entries.length<56);assert.equal(offer(s),null);assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].sideStory,s.sideStory)}
 assert.ok(used.size>=30,used.size);
});
test('reject malformed side records: duplicates, impossible year, actor, index and effects',()=>{
 const s=at(1895),e=findOffer(s),n=resolve(s,e,1);
 for(const corrupt of [x=>x.sideStory.entries.push(structuredClone(x.sideStory.entries[0])),x=>x.sideStory.entries[0].year=1940,x=>x.sideStory.entries[0].actorId='p1',x=>x.sideStory.entries[0].choice=42,x=>x.sideStory.entries[0].changes.sante=99,x=>x.sideStory.seed='',x=>x.sideStory.entries[0].eventId='unknown']){
 const bad=structuredClone(n);corrupt(bad);assert.equal(E.validate(bad),false);assert.throws(()=>E.migrate(bad))}
});
