import {actualityRecord} from './actualite.mjs';
import {recoveryModes} from './convalescence.mjs';
import {riskText} from './aleas.mjs';
import {chronicleText} from './chroniques.mjs';
import {effectiveGain} from './equilibre.mjs';
import {labels} from './engine.mjs';
import {monetary,priceUnits} from './ressources.mjs';
import {leisure} from './loisirs.mjs';
import {familyEventRecord} from './famille-fetes.mjs';
import {district} from './quartier.mjs';
import {goalProgress} from './bilan.mjs';
import {pathFor,jobName} from './metiers.mjs';

// Read-only presentation model. No new scores or save writes.
export function calendarProgress(s){
 const total=1945-1884+1,done=s.journal.length;
 return {done,total,percent:Math.round(done/total*100)};
}
export function choiceEffects(s,choice){
 const money=monetary(s);
 return Object.entries(choice.delta??{}).filter(([k,v])=>v&&Object.hasOwn(labels,k)).map(([key,v])=>({
  key,label:key==='reserve'&&money?'Caisse familiale':labels[key],value:key==='reserve'&&money?priceUnits(s,v):effectiveGain(s,key,s.stats[key],v),
  money:key==='reserve'&&money,atLimit:v>0&&!(key==='reserve'&&money)&&s.stats[key]===100
 }));
}
export function netEffects(s,changes){
 return Object.entries(changes??{}).filter(([key,value])=>value&&Object.hasOwn(labels,key)&&key!=='reserve').map(([key,value])=>({key,label:labels[key],value}));
}
export const goalRoutes={qualification:'jobs',experience:'jobs',relations:'relations',souvenirs:'shops',quartier:'visits',saisons:'seasons',fetes:'family-events',quotidien:'food',courrier:'information',apprendre:'jobs',entraide:'relations',budget:'household',soutien:'life-stages',accompagner:'children',transmettre:'family',orientation:'children','metier-enfant':'children'};
export function activeGoals(s){return goalProgress(s).filter(g=>g.current);}
export function lastYearHighlights(s){
 const journal=s.journal.at(-1);if(!journal)return null;
 const year=journal.year,items=[];
 const actual=s.actualite?.history.find(e=>e.year===year);if(actual){const a=actualityRecord(s,actual);items.push({type:"Actualité",text:a.title+" · "+a.label});}
 for(const row of s.recovery?.history.filter(e=>e.year===year)??[])items.push({type:'Convalescence',text:s.family.find(p=>p.id===row.personId).name+' · '+recoveryModes[row.mode]});
 for(const a of s.risks?.history.filter(e=>e.year===year)??[]){const info=riskText(s,a);items.push({type:'Aléa',text:info.name+' · '+info.title+' · '+info.severity});}
 for(const p of s.family.filter(p=>p.birthYear===year+1))items.push({type:'Naissance',text:p.name});
 for(const p of s.family.filter(p=>p.deathYear===year))items.push({type:'Mémoire',text:p.name+' · décès fictif'});
 for(const p of s.family.filter(p=>p.joinedYear===year))items.push({type:'Union',text:p.name});
 for(const p of s.family.filter(p=>p.stats))for(const qualification of pathFor(s,p.id).filter(e=>!e.interrupted&&e.finish===year+1&&p.deathYear===null))items.push({type:'Qualification',text:p.name+' · '+jobName(qualification.job,p.sex)});
 for(const g of goalProgress(s,journal.actorId).filter(x=>x.completedYear===year||x.completedYear===year+1&&['qualification','metier-enfant'].includes(x.goal.id)))items.push({type:'Objectif accompli',text:g.goal.label});
 for(const e of (s.chronicles??[]).filter(e=>e.year===year)){const c=chronicleText(s,e);items.push({type:'Rencontre',text:c.title+' · '+c.name});}
 for(const o of s.objects.filter(o=>o.year===year))items.push({type:'Souvenir',text:o.label});
 for(const l of leisure(s).history.filter(x=>x.year===year))items.push({type:l.season,text:l.title});
 for(const e of (s.familyEvents?.history??[]).filter(x=>x.year===year)){const v=familyEventRecord(s,e);if(v)items.push({type:'Famille',text:v.title});}
 for(const v of district(s).history.filter(x=>x?.year===year))items.push({type:'Visite',text:v.place});
 return {journal,items,effects:netEffects(s,journal.changes)};
}
