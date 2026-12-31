import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableLivingRhythm,enableBalance} from '../docs/equilibre.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {setBudgetPolicy} from '../docs/foyer.mjs';
import {enableCircle} from '../docs/proches.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {setRiskMode} from '../docs/aleas.mjs';
import {leisure,leisureSeasons,planLeisure} from '../docs/loisirs.mjs';
let count=0;
for(const region of ['paris','village'])for(const mode of ['gentle','historical'])for(let i=0;i<3;i++){
 let s=E.create('Louise',i%2?'m':'f',region,'aise');s.sideStory.seed=s.relations.seed=s.id=`audit-v016-${region}-${mode}-${i}`;
 s=enableLivingRhythm(enableCircle(enableLineage(setBudgetPolicy(setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),mode),'historical'))));
 let revers=0,declines=0,peak=0;const ages=[];
 for(;;){
  if(s.ended){if(s.year===1940){s=E.continue1940(s);continue;}break;}
  for(const season of leisureSeasons){const o=leisure(s).offers.find(o=>o.season===season&&o.cost===0&&!o.blocked);if(o)s=planLeisure(s,s.year,s.actorId,o.id);}
  const choices=E.currentEvent(s).choices;const wanted=choices.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));const index=wanted>=0?wanted:choices.findIndex(c=>!c.familyAction&&E.available(s,c));
  const next=E.choose(s,s.year,index>=0?index:choices.findIndex(c=>E.available(s,c)));assert.ok(E.validate(next),`${region} ${mode} ${i}: ${next.year}`);count++;
  const j=next.journal.at(-1);if(j.echoes.some(x=>x.startsWith('Revers · ')))revers++;
  if(['savoir','habilete','bienetre'].some(k=>j.changes[k]<0))declines++;
  if(next.age===18||next.age===30)ages.push([next.age,next.stats.savoir,next.stats.habilete,next.stats.bienetre]);
  peak=Math.max(peak,next.stats.bienetre);s=next;
 }
 assert.equal(s.year,1946);assert.ok(revers>0&&declines>0);assert.ok(E.validate(E.migrate(JSON.parse(JSON.stringify(s)))));
 console.log(JSON.stringify({region,mode,i,revers,declines,peak,ages,years:s.journal.length}));
}
console.log(count+' années jouées et validées ; sauvegardes finales relues.');
