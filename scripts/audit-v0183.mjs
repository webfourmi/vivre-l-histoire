import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {enableBalance,enableLivingRhythm} from '../docs/equilibre.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {enableCircle} from '../docs/proches.mjs';
import {setRiskMode} from '../docs/aleas.mjs';
import {enableSocial} from '../docs/social-rules.mjs';
import {enableCareerLife} from '../docs/career-life.mjs';
import {setBudgetPolicy,childOptions,planHome} from '../docs/foyer.mjs';
import {educationOptions,goalAvailable} from '../docs/education.mjs';
import {access,jobs,occupation,enroll} from '../docs/metiers.mjs';
import {careerEventFor,careerChoiceAvailable} from '../docs/evenements-metiers.mjs';
const coverage={trajectories:0,years:0,paidYouth:0,school:0,careerLearning:0,arts:new Set(),events:0,imports:0};
for(let i=0;i<8;i++){
 const id=['danse','chant','theatre','cinema'][i%4];
 let s=E.create('Louise',i%2?'f':'m',i%2?'paris':'village','aise');
 s.sideStory.seed=s.relations.seed='audit-0183-'+i;
 s=enableCareerLife(enableSocial(enableLivingRhythm(enableCircle(enableLineage(setBudgetPolicy(setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),i<4?'gentle':'historical'),'historical'))))));
 const verify=()=>assert.ok(E.validate(s),'parcours '+i+' '+s.year+' '+s.actorId);
 while(true){
  verify();if(s.ended){if(s.year===1940){s=E.continue1940(s);verify();}else break;}
  const f=E.activePerson(s),{training,work}=occupation(s),job=jobs.find(j=>j.id===id);
  if(!training&&!work&&!access(s,job).errors.length){s=enroll(s,s.year,s.actorId,id);coverage.arts.add(id);verify();}
  if(goalAvailable(s,s.actorId)&&s.age===10){s=E.setAspiration(s,s.year,s.actorId,s.actorId,'Arts et presse');verify();}
  const opt=educationOptions(s,s.actorId).filter(o=>o.available);
  if(opt.length&&s.year%2===0){const o=opt.find(x=>x.id==='career-practice')??opt[0];s=E.supportEducation(s,s.year,s.actorId,s.actorId,o.id);if(o.id.startsWith('career-'))coverage.careerLearning++;verify();}
  const child=childOptions(s,E.activePerson(s),E.activePerson(s)).filter(o=>!o.blocked);
  if(child.length&&s.year%3===0){const selected=child.find(o=>s.age>=13&&o.pay>0)??child.find(o=>o.id==='read');if(selected){s=planHome(s,s.year,s.actorId,'child',s.actorId,selected.id);verify();if(selected.pay)coverage.paidYouth++;else coverage.school++;}}
  const event=careerEventFor(s);if(event&&careerChoiceAvailable(s,event.choices[0])){s=E.resolveCareerEvent(s,s.year,s.actorId,event.id,0);verify();coverage.events++;}
  const choices=E.currentEvent(s).choices;const preferred=choices.findIndex(c=>['partner','child','expand'].includes(c.familyAction)&&E.available(s,c));
  s=E.choose(s,s.year,preferred>=0?preferred:choices.findIndex(c=>E.available(s,c)));coverage.years++;
  verify();if(s.year%5===0){s=E.importRun([],JSON.stringify(s))[0];verify();coverage.imports++;}
 }
 coverage.trajectories++;
}
assert.ok(coverage.paidYouth>0&&coverage.school>0&&coverage.careerLearning>0);
console.log(JSON.stringify({...coverage,arts:[...coverage.arts]},null,2));
