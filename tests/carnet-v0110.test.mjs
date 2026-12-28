import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {calendarProgress,choiceEffects,netEffects,activeGoals,lastYearHighlights} from '../docs/carnet.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {goalProgress,setLifeGoal} from '../docs/bilan.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {district,planVisit} from '../docs/quartier.mjs';
import {familyEvents,planFamilyEvent} from '../docs/famille-fetes.mjs';
import {activateTreasury,priceUnits} from '../docs/ressources.mjs';
const step=(s,want)=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want)));
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const start=()=>E.create('Louise','f','paris','aise');
const goal=(s,id,scope='personal')=>setLifeGoal(s,s.year,s.actorId,scope,id);
const value=s=>goalProgress(s).at(-1).value;
test('indicateurs directs avec plafonds, francs et projection réelle sans mutation',()=>{
 let s=activateTreasury(until(start(),1906));s.stats.habilete=E.activePerson(s).stats.habilete=100;
 const c=E.currentEvent(s).choices[0],copy=structuredClone(s),chips=choiceEffects(s,c);
 assert.equal(chips.find(e=>e.key==='habilete').atLimit,true);
 assert.equal(chips.find(e=>e.key==='reserve').value,priceUnits(s,c.delta.reserve));
 const p=annualPlan(s,0),n=E.choose(s,s.year,0);
 assert.deepEqual(p.changes,n.journal.at(-1).changes);
 assert.ok(netEffects(s,p.changes).every(e=>e.key!=='reserve'));
 assert.deepEqual(s,copy);assert.deepEqual(calendarProgress(n),{done:23,total:62,percent:37});
});
test('objectif exploration : les visites réellement faites comptent par lieu distinct, pas les projets ou répétitions',()=>{
 let s=until(start(),1890);
 const ids=district(s).places.slice(0,3).map(p=>p.id);
 s=step(planVisit(s,s.year,s.actorId,ids[0],0));s=goal(s,'quartier');assert.equal(value(s),0);
 for(const [id,count] of [[ids[0],1],[ids[0],1],[ids[1],2],[ids[2],3]]){
  s=planVisit(s,s.year,s.actorId,id,0);assert.ok(value(s)<count||value(s)===count&&id===ids[0]);s=step(s);assert.equal(value(s),count);
 }
 assert.equal(activeGoals(s)[0].status,'Accompli');assert.ok(E.validate(s));
 const backup=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];assert.equal(value(backup),3);
});
test('objectif des saisons : 4 réalisées, un loisir annulé ne compte pas, réimport fidèle',()=>{
 let s=goal(until(start(),1890),'saisons');
 for(const season of ['Hiver','Printemps','Été','Automne']){
  const offer=leisure(s).offers.find(o=>o.season===season&&o.cost===0&&!o.blocked);s=planLeisure(s,s.year,s.actorId,offer.id);assert.equal(value(s),0)
 }
 s=planLeisure(s,s.year,s.actorId,null,'Été');s=step(s);assert.equal(value(s),3);
 s=planLeisure(s,s.year,s.actorId,'reading');s=step(s);assert.equal(value(s),3);
 s=planLeisure(s,s.year,s.actorId,'season-shade');s=step(s);assert.equal(value(s),4);
 assert.equal(activeGoals(s)[0].status,'Accompli');assert.ok(E.validate(s));
 const m=lastYearHighlights(s);assert.ok(m.items.some(x=>x.type==='Été'));assert.ok(m.items.some(x=>x.type==='Objectif accompli'));assert.deepEqual(m.effects,netEffects(s,s.journal.at(-1).changes));
});
test('objectif traditions : trois occasions de types distincts, acteur et archive vérifiés',()=>{
 let s=goal(until(start(),1908),'fetes','family');
 const plan=(s,kind)=>{const a=familyEvents(s).offers.find(o=>o.kind===kind);assert.ok(a,kind);return planFamilyEvent(s,s.year,s.actorId,a.kind,a.targetId,a.options.find(o=>!o.blocked&&o.cost===0).id)};
 s=plan(s,'newyear');assert.equal(value(s),0);s=step(s);assert.equal(value(s),1);
 s=step(plan(s,'newyear'));assert.equal(value(s),1);
 s=step(plan(s,'christmas'));assert.equal(value(s),2);
 s=step(plan(s,'birthday'));assert.equal(value(s),3);assert.ok(E.validate(s));
 assert.equal(activeGoals(s)[0].status,'Accompli');
 const copy=structuredClone(s);lastYearHighlights(s);assert.deepEqual(s,copy);
});
test('bilan de l’année utilise le joueur précédent et les événements réels après changement de génération',()=>{
 let s=until(start(),1907);s=step(step(s,'partner'),'child');s=until(s,1938);
 const i=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='death');
 const next=E.choose(s,s.year,i,undefined,E.successorCandidates(s).at(-1).id),summary=lastYearHighlights(next);
 assert.equal(summary.journal.actorId,s.actorId);assert.notEqual(next.actorId,s.actorId);assert.ok(summary.items.some(x=>x.type==='Mémoire'&&x.text.includes(s.name)));assert.ok(E.validate(next));
});
