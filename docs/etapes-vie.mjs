import {lastYear} from './calendrier.mjs';
import {occupation,pathFor,schoolEnd,jobName} from './metiers.mjs';
import {priceAt} from './economie.mjs';

export const lifeSources=[
 ['Ministère de l’Éducation nationale · Loi du 9 août 1936','https://www.education.gouv.fr/sites/default/files/imported_files/document/loi_sur_l_instruction_primaire_obligatoire_du_9_aout_1936_569407.pdf'],
 ['Vie publique · Les retraites avant 1945','https://vie-publique.fr/fiches/37939-objectifs-de-la-politique-des-retraites-pacte-social-entre-generations'],
 ['Vie publique · Abaissement de la majorité en 1974','https://vie-publique.fr/eclairage/304101-chronologie-des-lois-societales-1965-2026']
];
const who=(s,id)=>s.family.find(p=>p.id===id);
const alive=(p,y)=>!!p?.stats&&p.birthYear!==null&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y);
const present=p=>p&&p.deathYear===null;
const cap=n=>Math.max(0,Math.min(100,n));
const age=(p,y)=>y-p.birthYear;
const mobilized=(p,y)=>y>=1914&&y<=1918&&p?.war!==null;
const descendant=(s,a,b)=>b.parents.includes(a.id)||b.parents.some(id=>who(s,id)?.parents.includes(a.id));
const log=s=>s.lifeStages??{work:[],moves:[],transfers:[]};
const ensure=s=>s.lifeStages??={work:[],moves:[],transfers:[]};
export const workLabels={full:'Poursuivre ou reprendre le métier',reduced:'Ralentir mon activité',retired:'Quitter mon activité rémunérée'};
export const residenceLabels={stay:'Vivre au foyer familial',leave:'Prendre son indépendance',host:'Héberger son parent'};
const workModes=Object.keys(workLabels);
export function workMode(s,id=s.actorId,year=Math.min(s.year,lastYear(s))){
 return log(s).work.findLast(r=>r.actorId===id&&r.year<=year)?.mode??'full';
}
export const workPercent=(s,id,year=s.year)=>({full:100,reduced:50,retired:0}[workMode(s,id,year)]);
function validWorkChoice(s,p,year,mode){
 if(!alive(p,year)||age(p,year)<55||!workModes.includes(mode)||mobilized(p,year))return false;
 if(mode==='retired'&&age(p,year)<60)return false;
 const {work,training}=occupation({...s,year},p.id);
 // A return to work and later enrolment in the same year is permitted.
 return !!work&&(mode==='full'||!training);
}
export function paceOptions(s,id=s.actorId){
 const p=who(s,id);
 if(s.ended||id!==s.actorId||!present(p))return [];
 const mode=workMode(s,id),previous=workMode(s,id,s.year-1);
 return workModes.filter(m=>validWorkChoice(s,p,s.year,m)).map(m=>({mode:m,label:workLabels[m],
  selected:mode===m,blocked:m==='retired'&&[...(s.careerEvents?.entries??[]),...(s.trade??[])].some(e=>e.actorId===id&&e.year===s.year),
  percent:{full:100,reduced:50,retired:0}[m],previous}));
}
export function setWorkMode(s,year,actorId,mode){
 if(s.year!==year||s.actorId!==actorId||!paceOptions(s,actorId).some(o=>o.mode===mode&&!o.blocked&&!o.selected))throw Error('Rythme de travail indisponible.');
 const n=structuredClone(s),h=ensure(n),previous=workMode(s,actorId,year-1);
 h.work=h.work.filter(e=>!(e.actorId===actorId&&e.year===year));
 if(mode!==previous)h.work.push({year,actorId,mode});
 return n;
}
export function recordResidence(s,p,from,to){
 if(from===to)return;
 ensure(s).moves.push({year:s.year,actorId:p.id,from,to});
}
const grantValues=[25,50,100];
function eligibleTransfer(s,a,b,y,kind){
 if(!alive(a,y)||!alive(b,y)||age(a,y)<21||age(b,y)<21||!descendant(s,a,b)||mobilized(a,y))return false;
 return ['grant','skill','knowledge'].includes(kind);
}
export function transmissionOptions(s,id=s.actorId){
 const a=who(s,id);
 if(s.ended||id!==s.actorId||!present(a)||log(s).transfers.some(e=>e.year===s.year))return [];
 return s.family.flatMap(b=>{
  if(!present(b)||!eligibleTransfer(s,a,b,s.year,'grant'))return [];
  const options=grantValues.map(value=>({kind:'grant',value,amount:priceAt(s,value),label:'Aider à l’installation',blocked:a.cash<priceAt(s,value)||b.cash+priceAt(s,value)>100000000}));
  for(const [kind,k,label] of [['skill','habilete','Transmettre un geste du métier'],['knowledge','savoir','Partager une connaissance']]){
   const gain=Math.min(3,Math.max(0,a.stats[k]-b.stats[k]));
   options.push({kind,value:0,amount:0,gain,key:k,label,blocked:a.stats.energie<3||gain===0});
  }
  return [{targetId:b.id,name:b.name,options}];
 });
}
export function transmit(s,year,actorId,targetId,kind,value){
 const o=transmissionOptions(s,actorId).find(t=>t.targetId===targetId)?.options.find(x=>x.kind===kind&&x.value===value&&!x.blocked);
 if(year!==s.year||actorId!==s.actorId||!o)throw Error('Transmission indisponible.');
 const n=structuredClone(s),a=who(n,actorId),b=who(n,targetId),e={year,actorId,targetId,kind,value};
 if(kind==='grant'){a.cash-=o.amount;b.cash+=o.amount;e.amount=o.amount;}
 else{
  e.before=b.stats[o.key];e.teacher=a.stats[o.key];e.after=cap(e.before+o.gain);e.energyBefore=a.stats.energie;e.energyAfter=e.energyBefore-3;
  b.stats[o.key]=e.after;a.stats.energie=e.energyAfter;n.stats.energie=e.energyAfter;
 }
 ensure(n).transfers.push(e);
 return n;
}
export function transmissionText(s,e){
 const title=e.kind==='grant'?'Aide à l’installation':e.kind==='skill'?'Transmission d’un savoir-faire':'Transmission d’une connaissance';
 return {title,from:who(s,e.actorId).name,to:who(s,e.targetId).name,gain:e.kind==='grant'?null:e.after-e.before,amount:e.kind==='grant'?e.amount:null};
}
export function validateLifeStages(s){
 if(!Object.hasOwn(s,'lifeStages'))return true;
 const h=s.lifeStages,year=Math.min(s.year,lastYear(s));
 if(!h||!Array.isArray(h.work)||!Array.isArray(h.moves)||!Array.isArray(h.transfers)||h.work.length>62*s.family.length||h.moves.length>62*s.family.length||h.transfers.length>62)return false;
 let prev=1883;const work=new Map(),seen=new Set();
 for(const e of h.work){
  if(!e||!Number.isInteger(e.year)||e.year<prev||e.year>year||!validWorkChoice(s,who(s,e.actorId),e.year,e.mode)||seen.has(e.actorId+'|'+e.year)||(work.get(e.actorId)??'full')===e.mode)return false;
  if(e.mode==='retired'&&s.careerEvents?.entries.some(r=>r.actorId===e.actorId&&r.year===e.year))return false;
  prev=e.year;work.set(e.actorId,e.mode);seen.add(e.actorId+'|'+e.year);
 }
 prev=1883;const moves=new Map();seen.clear();
 for(const e of h.moves){
  const p=who(s,e?.actorId);
  if(!e||!Number.isInteger(e.year)||e.year<prev||e.year>=s.year||e.year>lastYear(s)||!alive(p,e.year)||p.role!=='Enfant'||age(p,e.year)<18||!Object.hasOwn(residenceLabels,e.from)||!Object.hasOwn(residenceLabels,e.to)||e.from===e.to||seen.has(e.actorId+'|'+e.year)||moves.has(e.actorId)&&moves.get(e.actorId)!==e.from)return false;
  const parent=who(s,p.parents[0]);
  if(e.to==='host'&&(!alive(parent,e.year)||age(parent,e.year)<55))return false;
  prev=e.year;moves.set(e.actorId,e.to);seen.add(e.actorId+'|'+e.year);
 }
 for(const [id,mode] of moves)if((who(s,id).residence??'stay')!==mode)return false;
 prev=1883;
 for(const e of h.transfers){
  if(!e||!Number.isInteger(e.year)||e.year<=prev||e.year>year||!eligibleTransfer(s,who(s,e.actorId),who(s,e.targetId),e.year,e.kind))return false;
  if(e.kind==='grant'){
   if(!grantValues.includes(e.value)||e.amount!==priceAt(s,e.value,e.year)||['before','after','teacher','energyBefore','energyAfter'].some(k=>Object.hasOwn(e,k)))return false;
  }else{
   if(e.value!==0||Object.hasOwn(e,'amount')||![e.before,e.after,e.teacher,e.energyBefore,e.energyAfter].every(v=>Number.isInteger(v)&&v>=0&&v<=100)||e.teacher<=e.before||e.after!==e.before+Math.min(3,e.teacher-e.before)||e.energyBefore<3||e.energyAfter!==e.energyBefore-3)return false;
  }
  prev=e.year;
 }
 return true;
}
export function stages(s,id=s.actorId){
 const p=who(s,id),year=Math.min(s.year,lastYear(s),p?.deathYear??Infinity);
 if(!p||p.birthYear===null)return null;
 const a=age(p,year),path=pathFor(s,id),first=path.find(e=>e.year<=year),qualification=path.find(e=>!e.interrupted&&e.finish<=year);
 const children=s.family.filter(b=>b.parents.includes(id)&&b.birthYear<=year);
 const unions=s.family.filter(b=>b.role==='Conjoint'&&b.partnerId===id&&b.joinedYear<=year);
 const finishSchool=p.birthYear+schoolEnd(p.birthYear+13);
 const modes=log(s).work.filter(e=>e.actorId===id&&e.year<=year);
 const moves=log(s).moves.filter(e=>e.actorId===id&&e.year<=year);
 const current=workMode(s,id,year),band=a<6?'Petite enfance':a<schoolEnd(year)?'Âge scolaire':a<21?'Apprentissage et jeunesse':current==='retired'?'Retrait de la vie rémunérée':a>=55?'Seconde partie de la vie':'Vie adulte';
 return {person:p,year,age:a,band,schoolFinish:finishSchool,first,qualification,children,unions,modes,moves,current,
  steps:[
   {title:'Naissance',year:p.birthYear,status:'known',detail:'Naissance enregistrée'},
   {title:'Âge de l’instruction',year:p.birthYear+6,status:a>=6?'age':'future',detail:'Repère d’âge, pas un certificat'},
   {title:'Fin de l’obligation scolaire (repère)',year:finishSchool,status:year>=finishSchool?'age':'future',detail:'13 ou 14 ans selon l’année'},
   {title:'Formation professionnelle',year:first?.year??null,status:first?'known':'optional',detail:first?jobName(first.job,p.sex):'Selon le projet et les conditions'},
   {title:'Premier métier qualifié',year:qualification?.finish??null,status:qualification?'known':'optional',detail:qualification?jobName(qualification.job,p.sex):'Aucune qualification enregistrée'},
   {title:'Majorité civile',year:p.birthYear+21,status:a>=21?'age':'future',detail:'21 ans durant la période du jeu'},
   {title:'Départ du foyer',year:moves.find(e=>e.to==='leave')?.year??null,status:moves.some(e=>e.to==='leave')?'known':'optional',detail:p.role==='Enfant'?(p.residence==='leave'?'Vit à part (situation actuelle)':p.residence==='host'?'Héberge son parent (situation actuelle)':'Au foyer (situation actuelle)'):'Non renseigné pour cette génération'},
   {title:'Mariage et enfants',year:unions[0]?.joinedYear??children[0]?.birthYear??null,status:unions.length||children.length?'known':'optional',detail:(unions.length+' union(s), '+children.length+' enfant(s) enregistré(s)')},
   {title:'Rythme de travail adaptable',year:p.birthYear+55,status:a>=55?'age':'future',detail:'Choix de simulation, selon la situation professionnelle'},
   {title:'Retrait du travail rémunéré',year:modes.find(e=>e.mode==='retired')?.year??null,status:modes.some(e=>e.mode==='retired')?'known':'optional',detail:'Facultatif à partir de 60 ans dans le jeu, sans pension automatique'}
  ]};
}
