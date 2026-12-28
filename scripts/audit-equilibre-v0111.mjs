import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableBalance,balanced} from '../docs/equilibre.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {planHome,extraJobs} from '../docs/foyer.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {personalEventFor,personalChoiceAvailable} from '../docs/personal-events.mjs';
const rows=[];
for(const mode of ['ancien','équilibré','revenu courant']){
 const row={mode,vies:0,années:0,gains:0,plafond:0,loisirs:0,annéesDéficitaires:0,detteFinale:0,emploisCourants:0};
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m']){
  let s=E.create('Camille',sex,region,wealth);s.id=s.sideStory.seed=s.relations.seed=['eq',region,wealth,sex].join('-');
  s=activateTreasury(s);if(mode!=='ancien')s=enableBalance(s);row.vies++;
  while(!s.ended||s.year===1940){
   if(s.ended)s=E.continue1940(s);
   if(mode==='revenu courant'){
    const o=extraJobs(s,E.activePerson(s)).find(o=>o.regular&&!o.blocked);
    if(o)s=planHome(s,s.year,s.actorId,'extra',s.actorId,o.id);
   }
   for(const season of ['Hiver','Printemps','Été','Automne']){
    const option=leisure(s).offers.find(o=>o.season===season&&!o.blocked&&o.cost===0);
    if(option)s=planLeisure(s,s.year,s.actorId,option.id);
   }
   const side=personalEventFor(s);if(side){const i=side.choices.findIndex(c=>personalChoiceAvailable(s,c));if(i>=0)s=E.resolvePersonalEvent(s,s.year,s.actorId,side.id,i)}
   const choices=E.currentEvent(s).choices.map((c,i)=>({c,i})).filter(({c})=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
   for(const {c}of choices)for(const[k,v]of Object.entries(c.delta))if(k!=='reserve'&&v>0){row.gains++;if(s.stats[k]===100)row.plafond++}
   const chosen=choices[0].i,p=annualPlan(s,chosen),n=E.choose(s,s.year,chosen);
   assert.ok(E.validate(n),mode+' '+s.year);assert.equal(p.balance,n.treasury.cash);assert.deepEqual(p.changes,n.journal.at(-1).changes);
   const book=n.home.years.find(x=>x.year===s.year);assert.deepEqual(p.budget,book?.budget??null);
   if(book?.budget?.balance<0)row.annéesDéficitaires++;
   if(book?.lines.some(x=>x.kind==='extra'&&x.amount>0))row.emploisCourants++;
   row.loisirs+=n.leisure?.history.filter(x=>x.year===s.year).length??0;row.années++;s=n;
  }
  assert.equal(s.year,1946);assert.ok(E.validate(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]));row.detteFinale+=Math.max(0,-s.treasury.cash);
 }
 rows.push(row);
}
console.table(rows);for(const r of rows)console.log(JSON.stringify(r));
