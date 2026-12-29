// Exécuter avec un dossier contenant docs/ à la révision V0.15.5 ou V0.15.6.
import {pathToFileURL} from 'node:url';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {loveState} from '../docs/sentiments.mjs';
import {personality} from '../docs/personnalites.mjs';
const old=name=>import(pathToFileURL(resolve(process.argv[2],'docs',name+'.mjs')));
const prev=await old('engine'),{enableBalance}=await old('equilibre'),{activateTreasury}=await old('ressources'),{activateEconomy}=await old('economie'),{setBudgetPolicy}=await old('foyer'),{enableCircle}=await old('proches'),{enableLineage}=await old('lignees'),{setRiskMode}=await old('aleas'),love=await old('sentiments');
for(const region of ['village','paris']){
 let s=prev.create('Jeanne','f',region,'aise');
 s.sideStory.seed=s.relations.seed=s.id='ancienne-vie-'+region;
 s=enableCircle(enableLineage(setBudgetPolicy(setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),'gentle'),'historical')));
 while(s.year<1939){
  if(s.year===1905)s=love.loveChoice(s,s.year,s.actorId,'meet','marche');
  if(s.year===1906)s=love.loveChoice(s,s.year,s.actorId,'letter');
  if([1884,1897,1907,1910,1914,1915,1929,1930,1931,1938].includes(s.year)){
   assert.ok(prev.validate(s));
   const n=E.importRun([],JSON.stringify(s))[0];
   assert.ok(E.validate(n));
   assert.deepEqual(n.journal,s.journal);
   assert.deepEqual(n.treasury,s.treasury);
   assert.deepEqual(loveState(n),love.loveState(s));
   const choices=E.currentEvent(n).choices;
   const i=choices.findIndex(c=>c.daily)===-1?0:choices.findIndex(c=>c.daily);
   const next=E.choose(n,n.year,i);
   assert.equal(next.year,n.year+1);assert.ok(E.validate(next));
   assert.deepEqual(personality(n,E.activePerson(n)),personality(s,prev.activePerson(s)));
   console.log(region,n.year,'OK · journal, caisse, sentiments, caractère et passage en',next.year);
  }
  s=prev.choose(s,s.year,prev.currentEvent(s).choices.findIndex(c=>!c.familyAction&&prev.available(s,c)));
 }
}
