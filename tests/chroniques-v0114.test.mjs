import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {chronicleOffer,chronicleWaiting,resolveChronicle,chronicleText} from '../docs/chroniques.mjs';
import {relationTargets,resolveRelation,relationQuota} from '../docs/relations.mjs';
import {planVisit} from '../docs/quartier.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';
import {lastYearHighlights} from '../docs/carnet.mjs';
const go=(s,y)=>{while(s.year<y)s=step(s);return s};
const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['child','expand','death','widow'].includes(c.familyAction)));
const root=()=>E.create('Louise','f','paris','aise');
const resolve=(s,i)=>{const o=chronicleOffer(s);assert.ok(o);return resolveChronicle(s,s.year,s.actorId,o.targetId,o.kind,o.stage,i)};
const friend=()=>{let s=go(root(),1893);s=resolveRelation(s,s.year,s.actorId,'npc:friend','news');return step(s)};
test('histoire suivie du même personnage, réponses divergentes, délai et quotas indépendants',()=>{
 const s=friend(),offer=chronicleOffer(s);assert.equal(offer.kind,'friend');const copy=structuredClone(s),q=relationQuota(s);
 const a=resolve(s,0),b=resolve(s,1);assert.deepEqual(s,copy);assert.deepEqual(a.stats,s.stats);assert.deepEqual(relationQuota(a),q);
 assert.equal(chronicleOffer(a),null);assert.equal(chronicleWaiting(a).earliest,s.year+2);
 assert.throws(()=>resolveChronicle(a,a.year,a.actorId,offer.targetId,offer.kind,0,1));
 const x=go(a,s.year+2),y=go(b,s.year+2);
 assert.equal(chronicleOffer(x).targetId,offer.targetId);assert.notEqual(chronicleOffer(x).text,chronicleOffer(y).text);
 const x2=resolve(x,0),y2=resolve(y,1);
 let x3=go(x2,s.year+4),y3=go(y2,s.year+4);assert.notEqual(chronicleOffer(x3).text,chronicleOffer(y3).text);
 x3=resolve(x3,0);y3=resolve(y3,1);
 assert.equal(chronicleText(x3,x3.chronicles.at(-1)).chapter,3);
 assert.notEqual(chronicleText(x3,x3.chronicles.at(-1)).reply,chronicleText(y3,y3.chronicles.at(-1)).reply);
 assert.equal(chronicleWaiting(x3),null);assert.equal(chronicleOffer(x3),null);
 assert.ok(E.validate(x3)&&E.validate(y3));assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([x3])))[0].chronicles,x3.chronicles);
 const n=step(x3);assert.ok(lastYearHighlights(n).items.some(i=>i.type==='Rencontre'));assert.ok(lineageTimeline(n,'all','Relations').filter(i=>i.id.startsWith('chronique-')).length===3);
});
test('les histoires de lieu utilisent un habitant réellement rencontré ; aucun contact inventé',()=>{
 let s=go(root(),1900);assert.equal(chronicleOffer(s),null);
 s=step(planVisit(s,s.year,s.actorId,'bread',1));const target=relationTargets(s).find(t=>t.place==='bread');
 const o=chronicleOffer(s);assert.equal(o.kind,'local');assert.equal(o.targetId,target.id);s=resolve(s,0);assert.ok(E.validate(s));
 for(const mutate of [n=>n.chronicles[0].targetId='npc:fake',n=>n.chronicles[0].choice=3,n=>n.chronicles[0].stage=1,n=>n.chronicles.push({...n.chronicles[0]}),n=>n.chronicles[0].year--]){
  const n=structuredClone(s);mutate(n);assert.equal(E.validate(n),false);
 }
});
test('la fin d’une présence au commerce ne bloque pas une autre connaissance',()=>{
 let s=go(root(),1920);
 // Le premier occupant du commerce part à 65 ans en 1922. Le récit
 // commencé en 1921 reste un souvenir, sans inventer son remplacement.
 s=step(planVisit(s,s.year,s.actorId,'bread',1));assert.equal(s.year,1921);s=resolve(s,0);
 s=step(s);assert.equal(chronicleWaiting(s),null);
 s=resolveRelation(s,s.year,s.actorId,'npc:neighbor','news');s=step(s);
 const o=chronicleOffer(s);assert.equal(o.kind,'neighbor');s=resolve(s,1);assert.ok(E.validate(s));assert.equal(s.chronicles.length,2);
});
test('aucun chapitre commencé par un mineur non admissible ou en fin de récit',()=>{
 let s=go(root(),1890);s=resolveRelation(s,s.year,s.actorId,'npc:friend','news');s=step(s);assert.equal(s.age,7);assert.equal(chronicleOffer(s),null);
 s=go(s,1937);assert.equal(chronicleOffer(s),null);
});
