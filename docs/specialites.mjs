// Specialisation de jeu : les responsabilités et l'organisation ne sont pas
// des titres/diplômes historiques. Une décision par parcours qualifié.
import {occupation} from './metiers.mjs';
import {workMode} from './etapes-vie.mjs';
const domains={
 Artisanat:['Organisation de l’atelier','Responsabilités et commandes'],
 Agriculture:['Organisation des travaux','Responsabilités de l’exploitation'],
 Commerce:['Gestion des stocks','Responsabilité de la clientèle'],
 Industrie:['Organisation du poste','Responsabilités d’équipe'],
 Santé:['Organisation des consultations et soins','Responsabilités professionnelles'],
 Enseignement:['Préparation et organisation','Responsabilités pédagogiques'],
 Administration:['Organisation du service','Responsabilités de service'],
 'Arts et presse':['Organisation des projets','Responsabilités et commandes'],
 Marine:['Organisation du matériel','Responsabilités d’équipe'],
 Services:['Organisation des tâches','Responsabilités de service']
};
const types=['efficient','responsible'];
const jobsAt=(s,id,year)=>occupation({...s,year},id).work;
const experience=(s,id,work,year)=>(s.professional?.entries??[]).filter(e=>e.actorId===id&&e.jobId===work.jobId&&e.startYear===work.year&&e.year<year&&e.amount>0).length;
export function specialtyAt(s,id=s.actorId,year=s.year){
 const work=jobsAt(s,id,year);if(!work)return null;
 const r=(s.specialties??[]).find(e=>e.actorId===id&&e.jobId===work.jobId&&e.startYear===work.year&&e.year<=year);
 if(!r)return null;
 return describe(work,r.type);
}
function describe(work,type){
 const index=types.indexOf(type);return {type,label:domains[work.job.sector][index],payPercent:index===1?110:100,time:index===1?6:-6};
}
export function specialtyOptions(s,id=s.actorId){
 const work=jobsAt(s,id,s.year);
 if(s.ended||!work||s.year>=1914&&s.year<=1918&&s.family.find(p=>p.id===id)?.war!==null||workMode(s,id)==='retired'||specialtyAt(s,id)||experience(s,id,work,s.year)<3)return [];
 return types.map(t=>describe(work,t));
}
export function selectSpecialty(s,year,id,type){
 if(s.year!==year||id!==s.actorId||!specialtyOptions(s,id).some(x=>x.type===type))throw Error('Spécialité indisponible.');
 const n=structuredClone(s),work=jobsAt(s,id,year);n.specialties??=[];
 n.specialties.push({year,actorId:id,jobId:work.jobId,startYear:work.year,type});
 return n;
}
export function validateSpecialties(s){
 if(!Object.hasOwn(s,'specialties'))return true;
 if(!Array.isArray(s.specialties)||s.specialties.length>62*s.family.length)return false;
 const seen=new Set();let year=1883;
 for(const e of s.specialties){
  if(!e||!Number.isInteger(e.year)||e.year<year||e.year>Math.min(s.year,1945)||!types.includes(e.type))return false;
  const p=s.family.find(p=>p.id===e.actorId),w=jobsAt(s,e.actorId,e.year),key=e.actorId+'|'+e.startYear+'|'+e.jobId;
  if(seen.has(key)||!p?.stats||p.deathYear!==null&&p.deathYear<e.year||!w||w.jobId!==e.jobId||w.year!==e.startYear||experience(s,e.actorId,w,e.year)<3)return false;
  seen.add(key);year=e.year;
 }
 return true;
}
