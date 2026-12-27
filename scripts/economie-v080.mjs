import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll,access,jobs} from '../docs/metiers.mjs';
import {planHome,rates} from '../docs/foyer.mjs';
for(const job of ['vente','domestique','culture','comptabilite']){
 for(const mode of ['half','most',...('flex' in rates?['flex']:[])]){
 let negative=0,zero=0,years=0,departures=0;
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m']){
  let s=E.create('Camille',sex,region,wealth);
  s.id=s.sideStory.seed=s.relations.seed=['eco',region,wealth,sex].join('-');
  for(let y=1884;y<=1945;y++){
   if(y===1940)s=E.continue1940(s);
   if(y>=1898&&!s.vocations?.length&&!access(s,jobs.find(j=>j.id===job)).errors.length)s=enroll(s,y,s.actorId,job);
   if(y===1905)s=planHome(s,y,s.actorId,'budget',s.actorId,mode);
   for(const p of s.family.filter(p=>p.role==='Enfant'&&y-p.birthYear===18)){
    s=planHome(s,y,s.actorId,'residence',p.id,'leave');departures++;
   }
   const opts=E.currentEvent(s).choices.map((c,i)=>({c,i})).filter(({c})=>E.available(s,c));
   const pool=opts.filter(({c})=>!['death','widow'].includes(c.familyAction)&&(!['child','expand'].includes(c.familyAction)||s.family.length<6));
   const pick=pool.find(({c})=>['partner','child','expand'].includes(c.familyAction))??pool[0]??opts[0];
   s=E.choose(s,y,pick.i);
   if(y>=1905){years++;if(s.home.years.at(-1).budget.balance<0)negative++;if(!s.stats.reserve)zero++}
  }
  assert.ok(s.vocations?.length,job);assert.ok(E.validate(s));
 }
 console.log(job,mode,{years,negative,zero,departures});
 }
}
