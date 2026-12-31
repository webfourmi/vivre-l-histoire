import {funds} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {jobs,jobsForYear,occupation} from './metiers.mjs';
import {careerLife} from './career-life.mjs';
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
const careerActions=Object.freeze({
 'career-theory':{delta:{savoir:4,bienetre:1},cost:2},
 'career-practice':{delta:{habilete:5,energie:-3},cost:1},
 'career-network':{delta:{liens:3,reputation:2},cost:0}
});
const careerLabels={
 Artisanat:['Étudier de nouveaux procédés','Perfectionner un geste d’atelier','Échanger avec des artisans'],
 Agriculture:['Se renseigner sur les cultures et les saisons','Essayer une technique sur le terrain','Échanger avec les exploitants'],
 Commerce:['Étudier la gestion et les comptes','S’exercer à la vente et aux stocks','Développer mon réseau commercial'],
 Industrie:['Étudier les méthodes de production','S’exercer aux techniques de l’atelier','Échanger avec des collègues'],
 Santé:['Étudier les publications de mon domaine','Perfectionner un geste professionnel encadré','Échanger avec mes collègues'],
 Enseignement:['Approfondir ma discipline','Préparer de nouvelles leçons','Échanger avec des enseignants'],
 Administration:['Étudier les règlements du service','S’exercer aux procédures','Échanger avec les collègues'],
 'Arts et presse':['Étudier de nouvelles œuvres et techniques','Travailler ma pratique artistique','Rencontrer d’autres artistes'],
 Marine:['Étudier la navigation et le matériel','Perfectionner mes gestes du métier','Échanger avec les professionnels du port'],
 Services:['Étudier de nouvelles méthodes','Perfectionner mes gestes du métier','Échanger avec les professionnels']
};
const artisticLabels={
 danse:['Étudier les ballets et la chorégraphie','Répéter mes enchaînements','Rencontrer une troupe de danse'],
 theatre:['Étudier un texte dramatique','Répéter une scène et travailler ma diction','Échanger avec une troupe de théâtre'],
 chant:['Étudier mon répertoire vocal','Répéter avec un accompagnateur','Rencontrer des organisateurs de concerts'],
 cinema:['Étudier le jeu devant la caméra','Répéter une scène de tournage','Rencontrer des professionnels du cinéma']
};
const learningAt=(s,id,year=s.year)=>{const job=occupation({...s,year},id);return job.training??job.work??null};
const careerLabel=(job,id)=>(artisticLabels[job.id]??careerLabels[job.sector])[Object.keys(careerActions).indexOf(id)];
function careerSpecs(learning){
 return Object.entries(careerActions).map(([id,a])=>({id,...a,label:careerLabel(learning.job,id),jobId:learning.jobId}));
}
export function learningProfile(s,id=s.actorId,year=s.year){
 if(!careerLife(s,year))return null;
 return learningAt(s,id,year);
}
export function educationContext(s,actorId,targetId,year=s.year){
 const actor=person(s,actorId),target=person(s,targetId);
 if(!aliveAt(actor,year)||!aliveAt(target,year)||atWar(actor,year)||atWar(target,year))return null;
 const self=actorId===targetId,age=year-target.birthYear;
 if(!self&&(!target.parents.includes(actorId)||target.role!=='Enfant'))return null;
 const learning=self?learningProfile(s,targetId,year):null;
 if(age<6||age>20&&!learning)return null;
 const work=!self&&age>=10?occupation({...s,year},actorId).work:null;
 return {actor,target,self,age,work,learning};
}
export function educationOptions(s,targetId){
 if(s.ended)return [];
 const ctx=educationContext(s,s.actorId,targetId);if(!ctx||ctx.actor.deathYear!==null||ctx.target.deathYear!==null)return [];
 if(records(s).some(e=>e.kind==='support'&&e.targetId===targetId&&e.year===s.year))return [];
 if(ctx.learning)return careerSpecs(ctx.learning).map(a=>({...a,available:funds(s)>=a.cost}));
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
 const j=jobs.find(j=>j.id===r.jobId);const label=careerActions[r.action]?careerLabel(j,r.action):actions[r.action].label;
 return (actor.id===target.id?target.name+' · ':actor.name+' accompagne '+target.name+' · ')+label+(j?' ('+j.names.split('|')[0]+')':'');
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
   let a=actions[r.action];
   if(Object.hasOwn(careerActions,r.action)){
    if(!ctx.self||!careerLife(s,r.year))return false;
    // Un changement de cursus la même année ne réécrit pas le geste déjà accompli.
    const before=learningAt({...s,vocations:s.vocations?.filter(e=>e.actorId!==r.actorId||e.year!==r.year)},r.actorId,r.year);
    if(![ctx.learning?.jobId,before?.jobId].includes(r.jobId)||!jobs.some(j=>j.id===r.jobId))return false;
    a=careerActions[r.action];
   }else{
    if(!a||ctx.age>20||r.action==='mentorat'&&!ctx.work||r.jobId!==(r.action==='mentorat'?ctx.work.jobId:null))return false;
   }
   if(r.cost!==a.cost)return false;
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
 const learning=training??work;
 const currentGoal=goal&&goal.value!=='libre'&&(!careerLife(s)||!learning||goal.year>=learning.year)?goal.value:null;
 return p.careerSector??currentGoal??learning?.job.sector??null;
}
export function projectJobs(s){
 const sector=careerProject(s);
 return jobsForYear(s.year).filter(j=>j.sector===sector);
}
export function setCareerProject(s,year,id,sector){
 if(s.ended||s.actorId!==id||s.year!==year||s.age<10||!jobs.some(j=>j.sector===sector))
  throw Error('Projet professionnel indisponible.');
 const n=structuredClone(s);
 person(n,id).careerSector=sector;
 return n;
}
