import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {generateIdentity,generateGiven,makeIdentity,seededRandom} from '../docs/names.mjs';
import fs from 'node:fs';
const picks={1907:0,1908:0,1911:0};
function until(s,year){while(s.year<year){let e=E.currentEvent(s);let i=picks[s.year]??e.choices.findIndex(c=>E.available(s,c));s=E.choose(s,s.year,i);assert.ok(E.validate(s))}return s}
function start(sex='m',surname='Le Gall'){let i=makeIdentity(sex==='f'?'Louise':'Pierre',surname);return E.create(i.name,sex,'village','aise',i)}
test('names vary by period, sex, and setting; deterministic seeded draw',()=>{
 const rng=seededRandom('recette'),names=new Set();
 for(const year of [1858,1884,1909,1925,1936])for(const sex of ['f','m'])for(const region of ['paris','village'])for(let i=0;i<20;i++){const n=generateIdentity(sex,year,region,rng);assert.deepEqual(makeIdentity(n.givenName,n.surname),n);names.add(n.name)}
 assert.ok(names.size>200);
 assert.equal(generateGiven('f',1884,'paris',()=>0.99),'Émilie');
 assert.equal(generateGiven('f',1936,'paris',()=>0.99),'Huguette');
 assert.notEqual(generateIdentity('m',1884,'paris',()=>0.99).surname,generateIdentity('m',1884,'village',()=>0.99).surname);
 assert.deepEqual(generateIdentity('m',1884,'paris',seededRandom('a')),generateIdentity('m',1884,'paris',seededRandom('a')));
 assert.throws(()=>generateGiven('m',1940));assert.throws(()=>generateIdentity('x',1884));
});
test('new full identities, parents, spouse and child follow the father’s surname',()=>{
 for(const sex of ['m','f']){
  let s=start(sex);const root=s.family.find(p=>p.id==='p0');assert.equal(root.surname,'Le Gall');assert.equal(s.family.find(p=>p.id==='p2').surname,'Le Gall');assert.ok(s.family.find(p=>p.id==='p1').givenName);
  s=until(s,1908);const before=JSON.stringify(s),preview=E.childIdentity(s);assert.deepEqual(E.childIdentity(s),preview);assert.equal(JSON.stringify(s),before);
  const father=sex==='m'?E.activePerson(s):E.partnerOf(s);assert.equal(preview.surname,father.surname);
  assert.throws(()=>E.choose(s,1908,0,'<img>'));assert.equal(JSON.stringify(s),before);
  s=E.choose(s,1908,0,'Anne-Marie');const child=E.childrenOf(s)[0];assert.equal(child.name,'Anne-Marie '+father.surname);assert.equal(child.birthYear,1909);assert.ok(s.journal.at(-1).echoes.some(e=>e.includes(child.name)));
  assert.ok(E.validate(s));assert.deepEqual(E.migrate(JSON.parse(JSON.stringify(s))),s);
  s=until(s,1940);assert.ok(E.validate(s));assert.equal(s.journal.length,56);
 }
});
test('legacy saves remain exactly intact on load and import, new births are editable',()=>{
 const raw=JSON.parse(fs.readFileSync(new URL('./fixtures/v02-complete.json',import.meta.url)));const s=E.migrate(raw);const snapshot=JSON.stringify(s);assert.equal(JSON.stringify(E.migrate(s)),snapshot);
 const imported=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];assert.deepEqual(imported.family,s.family);assert.deepEqual(imported.journal,s.journal);
 let old=E.create('Louise','f','paris','aise');old=until(old,1908);const oldNames=old.family.map(p=>p.name);
 const next=E.choose(old,1908,0,'Cécile');assert.deepEqual(next.family.slice(0,oldNames.length).map(p=>p.name),oldNames);assert.ok(E.validate(next));
});
test('manual identity validation and maximum name lengths',()=>{
 assert.deepEqual(makeIdentity('  Éléonore ','D’Angelo'),{givenName:'Éléonore',surname:'D’Angelo',name:'Éléonore D’Angelo'});
 assert.throws(()=>makeIdentity('','Durand'));assert.throws(()=>makeIdentity('Jean','x'.repeat(25)));assert.throws(()=>makeIdentity('Jean 2','Martin'));
 const s=start('m','a'.repeat(24));assert.ok(E.validate(s));assert.ok(E.validate(until(s,1915)));
 const bad=structuredClone(s);bad.family.find(p=>p.id==='p0').surname='Faux';assert.equal(E.validate(bad),false);
});
