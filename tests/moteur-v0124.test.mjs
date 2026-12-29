import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import * as E from '../docs/engine.mjs';
import {scenes} from '../docs/actualite-data.mjs';
import {planActuality} from '../docs/actualite.mjs';
const fixture=()=>JSON.parse(fs.readFileSync(new URL('./fixtures/partie-v0123.json',import.meta.url)));
test('fixture publiée intégrale : édition de la prose sans invalidation, nouvel événement édité préservé',()=>{
 const s=fixture();assert.ok(E.validate(s));const old=scenes[1884].options[0].reply;
 scenes[1884].options[0].reply+=' Correction.';
 try{assert.deepEqual(E.migrate(s),s);const a=planActuality(E.create('Louise','f','paris','aise'),1884,'p0','1');const n=E.choose(a,1884,0);assert.ok(E.validate(n));assert.ok(n.actualite.history[0].snapshot);}finally{scenes[1884].options[0].reply=old}
});
test('nouvelles identités stables après copie importée, même pour les anciennes lignées',()=>{
 let s=E.create('Louise','f','paris','aise');
 while(s.year<1907)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 s=E.choose(s,1907,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&c.familyAction==='partner'));
 const n=E.importRun([],JSON.stringify(s))[0];assert.notEqual(s.id,n.id);assert.deepEqual(E.childIdentity(s),E.childIdentity(n));
});
