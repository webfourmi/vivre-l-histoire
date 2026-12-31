import {tradeFactors} from './profession.mjs';
import {specialtyAt} from './specialites.mjs';
import {vitalityPercent} from './equilibre.mjs';
import {recoveryPay,recoveryPercent} from './convalescence.mjs';
import {workMode,workPercent} from './etapes-vie.mjs';
import {wageAt} from './economie.mjs';
import {incomeFactors} from './evenements-metiers.mjs';
import {occupation} from './metiers.mjs';
// Barème de jeu exprimé en francs de référence de 1914.
const rates=Object.freeze({
 menuisier:550,forge:600,couture:450,horloger:700,cordonnier:450,
 culture:450,vigne:500,berger:350,maraicher:450,laiterie:400,
 epicerie:550,librairie:600,ambulant:400,vente:400,comptabilite:700,
 mine:550,mecanique:650,textile:400,imprimerie:600,broderie:450,
 medecine:1000,dentiste:900,sage:650,infirmerie:550,pharmacie:850,
 instituteur:650,professeur:850,precepteur:550,piano:500,dessin:500,
 poste:550,gendarme:650,mairie:600,telegraphe:650,facteur:500,
 photo:600,peinture:450,musique:450,ecriture:500,journal:650,danse:450,theatre:480,chant:460,cinema:520,
 peche:450,marin:550,charpente:600,voiles:450,filets:350,
 domestique:350,cuisine:450,cocher:450,linge:350,coiffure:450
});
export const basePay=id=>rates[id];
export function grade(experience){
 if(experience>=8)return {name:'Expérimenté',percent:140,next:null};
 if(experience>=3)return {name:'Confirmé',percent:120,next:8};
 return {name:'Débutant',percent:100,next:3};
}
const paused=(p,year)=>year>=1914&&year<=1918&&p.war!==null;
const normalAmount=(s,id,work,experience,year=s.year)=>{const f=incomeFactors(s,id,work,year);
 const {raised,current}=tradeFactors(s,id,work,year);
 const rate=f.business===100&&raised?110:f.business;
 const event=current==='search'?50:current==='extra'?f.event*108/100:f.event;
 return Math.round(wageAt(s,Math.round(basePay(work.jobId)*grade(experience).percent*rate*event/1000000),year)*workPercent(s,id,year)/100)};
const amount=(s,id,work,experience,year=s.year,capacity=100)=>Math.round(recoveryPay(s,id,normalAmount(s,id,work,experience,year),year)*capacity*(specialtyAt(s,id,year)?.payPercent??100)/10000);
export function careerStatus(s,id=s.actorId){
 const p=s.family.find(p=>p.id===id),work=occupation(s,id).work;
 if(!p||!work)return null;
 const records=(s.professional?.entries??[]).filter(e=>e.actorId===id&&e.jobId===work.jobId&&e.startYear===work.year);
 const experience=records.filter(e=>e.amount>0).length;
 const mode=workMode(s,id),capacity=vitalityPercent(s,p);return {work,experience,grade:grade(experience),specialty:specialtyAt(s,id),capacity,pay:amount(s,id,work,experience,s.year,capacity),normalPay:normalAmount(s,id,work,experience),recoveryPercent:recoveryPercent(s,id),factors:incomeFactors(s,id,work),mode,paused:paused(p,s.year)||mode==='retired',records};
}
export function annualPayroll(s,capacities=null){
 s.professional??={since:s.year,entries:[]};
 const credited=[];
 for(const p of s.family){
  if(!p.stats||p.deathYear!==null||paused(p,s.year))continue;
  const c=careerStatus(s,p.id);if(!c||c.mode==='retired')continue;
  if(s.professional.entries.some(e=>e.year===s.year&&e.actorId===p.id))throw Error('Revenu professionnel déjà enregistré.');
  const capacity=capacities?.get(p.id)??c.capacity;
  const e={year:s.year,actorId:p.id,jobId:c.work.jobId,startYear:c.work.year,amount:amount(s,p.id,c.work,c.experience,s.year,capacity),...(capacity!==100?{capacity}:{})};
  p.cash+=e.amount;s.professional.entries.push(e);
  credited.push({...e,promoted:e.amount>0&&grade(c.experience+1).name!==c.grade.name?grade(c.experience+1).name:null});
 }
 return credited;
}
export function validateProfessional(s){
 if(!Object.hasOwn(s,'professional'))return true;
 const h=s.professional;
 if(!h||!Number.isInteger(h.since)||h.since<1884||h.since>=s.year||!Array.isArray(h.entries)||h.entries.length>62*s.family.length)return false;
 // Rejouer les années créditées, y compris les proches non joués.
 let i=0;const counts=new Map();
 for(let year=h.since;year<s.year;year++)for(const p of s.family){
  if(!p.stats||p.birthYear>year||p.deathYear!==null&&p.deathYear<year||paused(p,year)||workMode(s,p.id,year)==='retired')continue;
  const work=occupation({...s,year},p.id).work;if(!work)continue;
  const key=p.id+':'+work.year+':'+work.jobId,experience=counts.get(key)??0;
  const e=h.entries[i++];
  if(!e||e.year!==year||e.actorId!==p.id||e.jobId!==work.jobId||e.startYear!==work.year||(e.capacity!==undefined&&(![40,70,85].includes(e.capacity)||year<(s.balanceFrom??Infinity)))||e.amount!==amount(s,p.id,work,experience,year,e.capacity??100))return false;
  counts.set(key,experience+(e.amount>0?1:0));
 }
 return h.entries.length===i;
}
