import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableSocial} from '../docs/social-rules.mjs';
import {relationTargets,resolveRelation,actionsFor} from '../docs/relations.mjs';
import {incoming,answerMessage} from '../docs/nouvelles.mjs';
import {prospects,loveChoice,loveState} from '../docs/sentiments.mjs';
const go=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>!c.familyAction&&E.available(s,c))===-1?E.currentEvent(s).choices.findIndex(c=>E.available(s,c)):E.currentEvent(s).choices.findIndex(c=>!c.familyAction&&E.available(s,c)));
const at=(y,s=E.create('Louise','f','village','aise'))=>{while(s.year<y)s=go(s);return s};
test('affinité ralentie, conflits, ancienne action de même année conservée',()=>{
 let s=at(1905);s=resolveRelation(s,s.year,s.actorId,'p1','trust');s=enableSocial(s);
 assert.equal(s.socialFrom,1906);assert.ok(E.validate(s));s=go(s);
 const t=relationTargets(s).find(t=>t.id==='p1');s=resolveRelation(s,s.year,s.actorId,'p1',actionsFor(t,s).find(a=>a.delta<0).id);
 assert.equal(s.relations.entries.at(-1).after,t.score-10);assert.ok(E.validate(s));
});
test('courriers uniques y compris ignorés, sauvegardes valides',()=>{
 let s=enableSocial(E.create('Louise','f','village','aise')),seen=new Set();
 while(!s.ended){const m=incoming(s);if(m){const key=m.targetId+'|'+m.body;assert.ok(!seen.has(key),key);seen.add(key);if(s.year%2)s=answerMessage(s,m,0);}s=go(s);assert.ok(E.validate(s),String(s.year))}
 assert.ok(seen.size>2);assert.ok(s.inbox.some(x=>x.ignored));
});
test('première rencontre à 16 ans, candidats proches en âge, pas de fiançailles précoces',()=>{
 let s=at(1899,enableSocial(E.create('Louise','f','village','aise')));assert.equal(prospects(s).length,0);
 s=go(s);const places=prospects(s);assert.ok(places.length);assert.ok(places.every(p=>s.year-p.contact.birthYear>=16&&s.year-p.contact.birthYear<=17));
 s=loveChoice(s,s.year,s.actorId,'meet',places[0].place);assert.ok(E.validate(s));s=go(s);
 assert.throws(()=>loveChoice(s,s.year,s.actorId,'engage'));assert.ok(loveState(s).contact);
});

test('parentalité : choix dès l’enfance, rotation, orientation puis autonomie',()=>{
 let s=enableSocial(E.create('Louise','f','village','aise'));
 const choices=()=>actionsFor(relationTargets(s).find(t=>t.id==='p1'),s);
 const first=choices();assert.ok(first.some(a=>a.delta<0));s=resolveRelation(s,s.year,s.actorId,'p1',first[0].id);assert.ok(E.validate(s));s=go(s);
 assert.notDeepEqual(choices().map(x=>x.id),first.map(x=>x.id));s=at(1890,s);assert.ok(choices().every(a=>a.lo===6));s=at(1900,s);assert.ok(choices().every(a=>a.lo===16));assert.ok(E.validate(s));
});
