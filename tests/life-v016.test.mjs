import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableLivingRhythm} from '../docs/equilibre.mjs';
import {leisure,planLeisure,leisureSeasons} from '../docs/loisirs.mjs';
const turn=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
const at=(y,region='paris')=>{let s=E.create('Louise','f',region,'aise');while(s.year<y)s=turn(s);return enableLivingRhythm(s)};
const ids=s=>leisure(s).offers.map(o=>o.id);
test('activation prospective, import stable, no rewriting history or scores',()=>{
 let old=E.create('Louise','f','paris','aise');old=planLeisure(old,old.year,old.actorId,'fair');
 const s=enableLivingRhythm(old);assert.deepEqual({...s,lifeFrom:undefined},{...old,lifeFrom:undefined});assert.ok(E.validate(s));
 assert.ok(ids(s).includes('fair'));assert.ok(E.validate(turn(s)));assert.equal(enableLivingRhythm(s),s);
 assert.deepEqual(ids(E.importRun([],JSON.stringify(s))[0]),ids(s));
});
test('seasonal offers change with age, region, year and historical opportunities',()=>{
 const baby=at(1884);assert.ok(ids(baby).includes('growth-lullaby'));assert.ok(!ids(baby).includes('growth-class'));
 assert.ok(ids(at(1889)).includes('growth-expo'));assert.ok(!ids(at(1890)).includes('growth-expo'));
 assert.ok(ids(at(1903)).includes('growth-cycle'));assert.ok(ids(at(1909)).includes('growth-flight'));
 assert.ok(!ids(at(1916)).includes('fair'));assert.ok(ids(at(1916)).includes('growth-war-letter'));
 assert.ok(ids(at(1937)).includes('growth-modern'));assert.notDeepEqual(ids(at(1903)),ids(at(1904)));
 for(const region of ['paris','village']){let s=at(1884,region);while(!s.ended){const offers=leisure(s).offers;for(const season of leisureSeasons)assert.ok(offers.some(o=>o.season===season&&o.cost===0&&!o.blocked),region+' '+s.year+' '+season);s=turn(s);assert.ok(E.validate(s));}}
});
test('planned seasonal activity survives reload and is charged only at settlement',()=>{
 let s=at(1903);const offer=leisure(s).offers.find(o=>!o.blocked&&o.id==='growth-cycle');assert.ok(offer);
 s=planLeisure(s,s.year,s.actorId,offer.id);assert.ok(E.validate(s));const n=turn(E.migrate(s));assert.ok(E.validate(n));assert.equal(n.leisure.history.at(-1).id,offer.id);
});
import {annualSetback} from '../docs/revers.mjs';
test('revers annuels stables, non mortels, hors prévision, visibles dans le journal',()=>{
 let s=at(1900);for(let i=0;i<100&&!annualSetback(s);i++)s.sideStory.seed='setback'+i;
 const event=annualSetback(s);assert.ok(event);assert.deepEqual(annualSetback(E.importRun([],JSON.stringify(s))[0]),event);
 const copy=structuredClone(s),i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
 const forecast=E.choose(s,s.year,i,undefined,undefined,{preview:true}),actual=E.choose(s,s.year,i);
 assert.deepEqual(s,copy);assert.ok(E.validate(actual));assert.ok(actual.journal.at(-1).echoes.some(e=>e.startsWith('Revers · '+event.title)));
 assert.ok(!forecast.journal.at(-1).echoes.some(e=>e.startsWith('Revers · ')));
 for(const [k,v] of Object.entries(event.delta))assert.equal(actual.stats[k],Math.max(0,forecast.stats[k]+v));
});
