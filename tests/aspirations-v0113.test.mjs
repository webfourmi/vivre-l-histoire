import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {goalProgress,setLifeGoal,suggestedGoals,nextEverydayDomain,goalChoices} from '../docs/bilan.mjs';
import {food,planFood} from '../docs/alimentation.mjs';
import {wardrobe,planClothes} from '../docs/vetements.mjs';
import {planInfo} from '../docs/information.mjs';
import {planVisit} from '../docs/quartier.mjs';
import {relationTargets,resolveRelation} from '../docs/relations.mjs';
import {activateTreasury,deposit} from '../docs/ressources.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {planHome} from '../docs/foyer.mjs';
const go=(s,y)=>{while(s.year<y)s=step(s);return s};
const step=(s,index)=>E.choose(s,s.year,index??E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['child','expand','death','widow'].includes(c.familyAction)));
const root=()=>E.create('Louise','f','paris','aise');
const goal=(s,id,scope='personal')=>setLifeGoal(s,s.year,s.actorId,scope,id);
const progress=(s,id)=>goalProgress(s).find(g=>g.goalId===id);
test('suggestions par âge, facultatives et sans écriture ; défis après sélection',()=>{
 const s=go(root(),1890),copy=structuredClone(s),choices=suggestedGoals(s);
 assert.equal(choices.length,1);assert.equal(choices[0].id,'quotidien');assert.deepEqual(s,copy);
 const n=goal(s,'quotidien');assert.equal(suggestedGoals(n).length,0);
 assert.equal(nextEverydayDomain(n,progress(n,'quotidien'))[0],'food');assert.equal(progress(n,'quotidien').value,0);
 assert.ok(!goalChoices(go(root(),1920),'personal').some(g=>g.id==='apprendre'));
});
test('trois domaines réellement réalisés, pas les préparations ou répétitions',()=>{
 let s=goal(go(root(),1895),'quotidien');s.stats.reserve=100;
 const f=food(s).offers.find(o=>!o.blocked);
 s=planFood(s,s.year,s.actorId,f.id);assert.equal(progress(s,'quotidien').value,0);
 s=step(s);assert.equal(progress(s,'quotidien').value,1);assert.equal(nextEverydayDomain(s,progress(s,'quotidien'))[0],'clothes');
 s.stats.reserve=100;s=planFood(s,s.year,s.actorId,f.id);s=step(s);assert.equal(progress(s,'quotidien').value,1);
 s.stats.reserve=100;const w=wardrobe(s).offers.find(o=>!o.blocked);s=planClothes(s,s.year,s.actorId,w);s=planInfo(s,s.year,s.actorId,'letter');
 assert.equal(progress(s,'quotidien').value,1);s=step(s);assert.equal(progress(s,'quotidien').value,3);
 assert.equal(progress(s,'quotidien').status,'Accompli');assert.ok(E.validate(s));assert.ok(suggestedGoals(s).some(g=>g.id!=='quotidien'));
});
test('courrier et apprentissage dénombrent uniquement les actions de la bonne personne et des années distinctes',()=>{
 let s=goal(go(root(),1891),'courrier');for(let i=1;i<=3;i++){s.stats.reserve=100;s=planInfo(s,s.year,s.actorId,'postcard');assert.equal(progress(s,'courrier').value,i-1);s=step(s);assert.equal(progress(s,'courrier').value,i)}
 assert.ok(E.validate(s));
 let t=goal(go(root(),1891),'apprendre');for(let i=1;i<=3;i++){t.stats.reserve=100;t=E.supportEducation(t,t.year,t.actorId,t.actorId,'lecture');assert.equal(progress(t,'apprendre').value,i);t=step(t)}
 assert.ok(E.validate(t));assert.equal(progress(t,'apprendre').status,'Accompli');
});
test('entraide : deux habitants distincts, pas deux actions auprès du même',()=>{
 let s=goal(go(root(),1895),'entraide');s=step(planVisit(s,s.year,s.actorId,'bread',1));
 for(let i=0;i<2;i++){s.stats.energie=E.activePerson(s).stats.energie=90;const t=relationTargets(s).find(t=>t.place==='bread');s=resolveRelation(s,s.year,s.actorId,t.id,'offer');assert.equal(progress(s,'entraide').value,1);s=step(s)}
 s=step(planVisit(s,s.year,s.actorId,'market',1));s.stats.energie=E.activePerson(s).stats.energie=90;
 s=resolveRelation(s,s.year,s.actorId,relationTargets(s).find(t=>t.place==='market').id,'offer');
 assert.equal(progress(s,'entraide').value,2);assert.ok(E.validate(s));
});
test('budget : la contribution couvre les charges, pas simplement un solde positif',()=>{
 let s=enableBalance(go(activateTreasury(root()),1920));s=goal(s,'budget','family');
 for(let i=0;i<2;i++){s=planHome(s,s.year,s.actorId,'budget',s.actorId,'all');const c=E.currentEvent(s).choices.findIndex(c=>c.estate?.kind==='earn'&&E.available(s,c));s=step(s,c)}
 assert.equal(progress(s,'budget').value,2);assert.ok(E.validate(s));assert.equal(progress(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0],'budget').value,2);
});
test('soutien familial : les transmissions concrètes après le choix comptent',async()=>{
 const {transmit}=await import('../docs/etapes-vie.mjs');let s=go(root(),1907);
 const partner=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner');s=step(s,partner);
 const child=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='child');s=step(s,child);s=go(s,1930);
 const kid=E.childrenOf(s)[0];assert.ok(kid&&s.year-kid.birthYear>=21);
 s=goal(s,'soutien','family');
 E.activePerson(s).cash=1000;
 s=transmit(s,s.year,s.actorId,kid.id,'grant',25);assert.equal(progress(s,'soutien').value,1);
 s=step(s);s=transmit(s,s.year,s.actorId,kid.id,'grant',25);assert.equal(progress(s,'soutien').value,2);assert.ok(E.validate(s));
});
