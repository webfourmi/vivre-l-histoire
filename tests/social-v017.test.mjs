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
 while(!s.ended){const m=incoming(s);if(m){const key=m.targetId+'|'+m.body;assert.ok(!seen.has(key),key);seen.add(key);if(s.year%2)s=answerMessage(s,m,m.options[0].cost>E.activePerson(s).cash?2:0);}s=go(s);assert.ok(E.validate(s),String(s.year))}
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

test('fratries variables, naissances espacées, journal et sauvegarde cohérents',()=>{
 const sizes=new Set();
 for(let i=0;i<16;i++){
  let s=enableSocial(E.create('Louise','f',i%2?'village':'paris','aise'));s.sideStory.seed='fratrie-test-'+i;
  while(s.year<1902){s=go(s);assert.ok(E.validate(s),'seed '+i+' '+s.year);}
  const siblings=s.family.filter(p=>p.demographic);sizes.add(siblings.length);
  assert.ok(siblings.every((p,i)=>p.birthYear-(siblings[i-1]?.birthYear??1884)>=2));
  if(siblings.length){const b=structuredClone(s);b.family.find(p=>p.demographic).birthYear++;assert.equal(E.validate(b),false)}
 }
 assert.ok(sizes.size>=3);
});
test('fratrie en mode foyer historique, risques, changement de personnage et réimport',async()=>{
 const {activateEconomy}=await import('../docs/economie.mjs');const {activateTreasury}=await import('../docs/ressources.mjs');
 const {enableBalance}=await import('../docs/equilibre.mjs');const {enableCircle}=await import('../docs/proches.mjs');
 const {enableLineage}=await import('../docs/lignees.mjs');const {setRiskMode}=await import('../docs/aleas.mjs');
 const {setBudgetPolicy}=await import('../docs/foyer.mjs');
 let switched=0;
 for(let i=0;i<5;i++){
  let s=E.create('Louise','f','village','aise');s.sideStory.seed='famille-complete-'+i;
  s=enableSocial(enableCircle(enableLineage(setBudgetPolicy(setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),'historical'),'historical'))));
  while(s.year<1910){
   s=go(s);assert.ok(E.validate(s),'foyer '+i+' '+s.year);
   const child=s.family.find(p=>p.demographic&&E.canPlay(s,p));if(child&&s.actorId==='p0'&&s.year<1902){s=E.switchPerson(s,child.id);switched++;assert.ok(E.validate(s));}
  }
  assert.ok(E.validate(E.importRun([],JSON.stringify(s))[0]));
 }
 assert.ok(switched>0);
});
test('brassière trop petite transférée automatiquement en réserve puis au cadet sans doublon',async()=>{
 const {wardrobe,planClothes}=await import('../docs/vetements.mjs');
 let s=enableSocial(E.create('Louise','f','village','aise'));s.sideStory.seed='fratrie-test-0';
 const make=wardrobe(s).offers.find(o=>o.id==='make'&&o.target==='p0'&&!o.blocked);assert.ok(make);
 s=planClothes(s,s.year,s.actorId,make);s=go(s);assert.ok(wardrobe(s).items.some(o=>o.id==='made-1884'));
 while(s.year<1887)s=go(s);
 const w=wardrobe(s);assert.ok(!w.items.some(o=>o.id==='made-1884'));assert.equal(w.reserveItems.find(o=>o.id==='made-1884').storedAt,1887);
 const pass=w.offers.find(o=>o.id==='pass'&&o.piece==='made-1884');
 assert.ok(pass);s=planClothes(s,s.year,s.actorId,pass);s=go(s);assert.equal(wardrobe(s).items.find(o=>o.id==='made-1884')?.owner,pass.target);assert.ok(!wardrobe(s).reserveItems.some(o=>o.id==='made-1884'));
 assert.ok(E.validate(s));
});
