import {funds} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {jobs,occupation} from './metiers.mjs';
// Actions fictives : valeurs ludiques, pas une reconstitution des pratiques pédagogiques.
export const aspirations=Object.freeze(['libre',...new Set(jobs.map(j=>j.sector))]);
export const aspirationName=v=>v==='libre'?'Sans projet défini':v;
const records=s=>s.education??[];
const person=(s,id)=>s.family.find(p=>p.id===id);
const aliveAt=(p,y)=>!!p?.stats&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y);
const atWar=(p,y)=>p.war!==null&&y>=1914&&y<=1918;
const actions=Object.freeze({
 lecture:{label:'Lire et étudier',delta:{savoir:6,bienetre:2},cost:2},
 pratique:{label:'Exercer un savoir-faire',delta:{habilete:6,energie:-2},cost:2},
 rencontres:{label:'Encourager les échanges',delta:{liens:5,bienetre:3},cost:0},
 mentorat:{label:'Transmettre le métier familial',delta:{habilete:6,savoir:3,liens:2},cost:0}
});
export function educationContext(s,actorId,targetId,year=s.year){
 const actor=person(s,actorId),target=person(s,targetId);
 if(!aliveAt(actor,year)||!aliveAt(target,year)||atWar(actor,year)||atWar(target,year))return null;
 const self=actorId===targetId,age=year-target.birthYear;
 if(!self&&(!target.parents.includes(actorId)||target.role!=='Enfant'))return null;
 if(age<6||age>20)return null;
 const work=!self&&age>=10?occupation({...s,year},actorId).work:null;
 return {actor,target,self,age,work};
}
export function educationOptions(s,targetId){
 if(s.ended)return [];
 const ctx=educationContext(s,s.actorId,targetId);if(!ctx||ctx.actor.deathYear!==null||ctx.target.deathYear!==null)return [];
 if(records(s).some(e=>e.kind==='support'&&e.targetId===targetId&&e.year===s.year))return [];
 return Object.entries(actions).filter(([id])=>id!=='mentorat'||ctx.work).map(([id,a])=>({id,...a,jobId:id==='mentorat'?ctx.work.jobId:null,available:funds(s)>=a.cost}));
}
export function goalAvailable(s,targetId){
 if(s.ended)return false;
 const ctx=educationContext(s,s.actorId,targetId);
 return !!ctx&&ctx.actor.deathYear===null&&ctx.target.deathYear===null&&ctx.age>=10&&!records(s).some(e=>e.kind==='goal'&&e.targetId===targetId&&e.year===s.year&&(e.actorId===targetId)===(s.actorId===targetId));
}
export function aspirationOf(s,targetId){
 const log=records(s).filter(e=>e.kind==='goal'&&e.targetId===targetId&&e.year<=s.year);
 return {own:log.findLast(e=>e.actorId===targetId)??null,suggestion:log.findLast(e=>e.actorId!==targetId)??null};
}
export function educationRecordText(s,r){
 const actor=person(s,r.actorId),target=person(s,r.targetId);
 if(r.kind==='goal')return (actor.id===target.id?target.name+' choisit son projet : ':actor.name+' suggère à '+target.name+' : ')+aspirationName(r.value);
 return (actor.id===target.id?target.name+' · ':actor.name+' accompagne '+target.name+' · ')+actions[r.action].label+(r.jobId?' ('+jobs.find(j=>j.id===r.jobId).names.split('|')[0]+')':'');
}
export function validateEducation(s){
 for(const p of s.family)if(Object.hasOwn(p,'careerSector')&&
  (!p.stats||Math.min(s.year,lastYear(s),p.deathYear??Infinity)-p.birthYear<10||!jobs.some(j=>j.sector===p.careerSector)))return false;
 if(!Object.hasOwn(s,'education'))return true;
 if(!Array.isArray(s.education)||s.education.length>62*s.family.length*3)return false;
 const seen=new Set();let year=1883;
 for(const r of s.education){
  if(!r||!Number.isInteger(r.year)||r.year<year||r.year>Math.min(s.year,lastYear(s))||typeof r.actorId!=='string'||typeof r.targetId!=='string')return false;
  const ctx=educationContext(s,r.actorId,r.targetId,r.year);if(!ctx)return false;
  const key=r.year+':'+r.targetId+':'+r.kind+(r.kind==='goal'?':'+ctx.self:'');
  if(seen.has(key))return false;
  if(r.kind==='goal'){
   if(ctx.age<10||!aspirations.includes(r.value))return false;
  }else if(r.kind==='support'){
   if(!Object.hasOwn(actions,r.action))return false;
   const a=actions[r.action];
   if(r.action==='mentorat'&&!ctx.work||r.jobId!==(r.action==='mentorat'?ctx.work.jobId:null)||r.cost!==a.cost)return false;
   if(!r.changes||Object.keys(r.changes).length!==Object.keys(a.delta).length)return false;
   for(const [k,d] of Object.entries(a.delta)){
    const v=r.changes[k];if(!Number.isInteger(v)||v<Math.min(0,d)||v>Math.max(0,d))return false;
   }
  }else return false;
  seen.add(key);year=r.year;
 }
 return true;
}

// Les souhaits scolaires et les conseils familiaux restent dans le journal.
export function careerProject(s,id=s.actorId){
 const p=person(s,id),goal=aspirationOf(s,id).own;
 const {training,work}=occupation(s,id);
 return p.careerSector??(goal&&goal.value!=='libre'?goal.value:null)??training?.job.sector??work?.job.sector??null;
}
export function projectJobs(s){
 const sector=careerProject(s);
 return jobs.filter(j=>j.sector===sector);
}
export function setCareerProject(s,year,id,sector){
 if(s.ended||s.actorId!==id||s.year!==year||s.age<10||!jobs.some(j=>j.sector===sector))
  throw Error('Projet professionnel indisponible.');
 const n=structuredClone(s);
 person(n,id).careerSector=sector;
 return n;
}
