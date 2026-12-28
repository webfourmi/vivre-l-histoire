import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {personalEventFor,personalChoiceAvailable} from '../docs/personal-events.mjs';
import {enroll,access,jobs,occupation} from '../docs/metiers.mjs';
const modes=['récit','varié','saisons'],rows=[];
for(const mode of modes){
 const row={mode,vies:0,années:0,choix:0,moinsDeDeux:0,gainsProposés:0,gainsAuPlafond:0,épisodes:0,saisonsRéalisées:0,statistiquesAuPlafond:0,statistiquesObservées:0};
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m']){
  let s=E.create('Camille',sex,region,wealth);s.id=s.sideStory.seed=s.relations.seed=['ludique',region,wealth,sex].join('-');
  s=activateTreasury(activateEconomy(s));row.vies++;
  while(!s.ended||s.year===1940){
   if(s.ended)s=E.continue1940(s);
   if(mode!=='récit'&&!occupation(s).work&&!occupation(s).training){
    const j=jobs.find(j=>j.id==='vente'&&!access(s,j).errors.length);if(j)s=enroll(s,s.year,s.actorId,j.id);
   }
   if(mode==='saisons')for(const season of ['Hiver','Printemps','Été','Automne']){
    const option=leisure(s).offers.find(o=>o.season===season&&!o.blocked&&o.cost===0);
    if(option)s=planLeisure(s,s.year,s.actorId,option.id);
   }
   const side=personalEventFor(s);if(side){row.épisodes++;if(mode!=='récit'){const i=side.choices.findIndex(c=>personalChoiceAvailable(s,c));if(i>=0)s=E.resolvePersonalEvent(s,s.year,s.actorId,side.id,i)}}
   const choices=E.currentEvent(s).choices.map((c,i)=>({c,i})).filter(({c})=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
   assert.ok(choices.length);row.années++;row.choix+=choices.length;if(choices.length<2)row.moinsDeDeux++;
   for(const {c}of choices)for(const[k,v]of Object.entries(c.delta)){
    if(k!=='reserve'&&v>0){row.gainsProposés++;if(s.stats[k]===100)row.gainsAuPlafond++}
   }
   for(const[k,v]of Object.entries(s.stats))if(k!=='reserve'){row.statistiquesObservées++;if(v===100)row.statistiquesAuPlafond++}
   const i=mode==='varié'?choices[(s.year+row.vies)%choices.length].i:choices[0].i;
   const next=E.choose(s,s.year,i);assert.ok(E.validate(next),mode+' '+s.year);
   row.saisonsRéalisées+=next.leisure?.history.filter(x=>x.year===s.year).length??0;s=next;
  }
  assert.equal(s.year,1946);assert.ok(E.validate(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]));
 }
 rows.push(row);
}
console.table(rows);
for(const row of rows)console.log(row.mode,JSON.stringify(row));
