import {chronicleText} from './chroniques.mjs';
import {autonomy} from './autonomie.mjs';
import {seasonForLeisure} from './loisirs.mjs';
import {workLabels,residenceLabels,transmissionText} from './etapes-vie.mjs';
import {familyEventRecord} from './famille-fetes.mjs';
import {loveState,loveLabels} from './sentiments.mjs';
import {mailText} from './correspondance.mjs';
import {lastYear} from './calendrier.mjs';
import {pathFor,jobName,occupation} from './metiers.mjs';
import {aspirationOf,educationRecordText} from './education.mjs';
import {careerRecordText} from './evenements-metiers.mjs';
import {personalRecordText} from './personal-events.mjs';
import {postcardFor} from './postcards.mjs';
import {relationRecordText} from './relations.mjs';

const who=(s,id)=>s.family.find(p=>p.id===id);
const children=(s,id)=>s.family.filter(p=>p.parents.includes(id));
const chapterYear=s=>Math.min(s.year,lastYear(s));
const effectiveYear=(s,id)=>Math.min(chapterYear(s),who(s,id)?.deathYear??lastYear(s));
const qualifies=(s,id)=>pathFor(s,id).filter(e=>!e.interrupted&&e.finish<=effectiveYear(s,id));
const transfers=s=>s.objects.flatMap(o=>o.transfers.map(t=>({...t,objectId:o.id,label:o.label})));
const education=s=>s.education??[];
const paid=s=>s.professional?.entries??[];
const positiveRelations=s=>(s.relations?.entries??[]).filter(e=>e.after>e.before);
// Goal progress comes only from documented events, not inferred past stat values.
export const lifeGoals=Object.freeze([
 {id:'qualification',scope:'personal',label:'Apprendre un métier',description:'Obtenir une qualification dans un métier.',target:1,minAge:10},
 {id:'experience',scope:'personal',label:'Développer mon expérience',description:'Cumuler trois années rémunérées dans un métier.',target:3,minAge:13},
 {id:'relations',scope:'personal',label:'Cultiver mes relations',description:'Enregistrer trois échanges qui améliorent une affinité.',target:3,minAge:6},
 {id:'souvenirs',scope:'personal',label:'Constituer mes souvenirs',description:'Acquérir deux objets ou souvenirs du récit.',target:2,minAge:6},
 {id:'quartier',scope:'personal',label:'Explorer les alentours',description:'Effectuer des visites dans trois lieux différents du quartier ou du village.',target:3,minAge:6},
 {id:'saisons',scope:'personal',label:'Vivre les quatre saisons',description:'Réaliser un loisir en hiver, au printemps, en été et en automne, même sur plusieurs années.',target:4,minAge:6},
 {id:'fetes',scope:'family',label:'Faire vivre les traditions',description:'Réaliser trois types différents de fêtes ou d’occasions familiales.',target:3,minAge:21},
 {id:'accompagner',scope:'family',label:'Accompagner mes enfants',description:'Réaliser trois actions éducatives pour mes enfants.',target:3,minAge:21},
 {id:'transmettre',scope:'family',label:'Transmettre un souvenir',description:'Donner un objet à un enfant de la lignée.',target:1,minAge:21},
 {id:'orientation',scope:'family',label:'Encourager leur autonomie',description:'Voir un enfant déclarer une aspiration personnelle (hors projet libre).',target:1,minAge:21},
 {id:'metier-enfant',scope:'family',label:'Voir un enfant se qualifier',description:'Voir un enfant achever une formation professionnelle.',target:1,minAge:21},
 {id:'quotidien',scope:'personal',label:'Découvrir les gestes du quotidien',description:'Réaliser des activités dans trois domaines distincts : alimentation, habillement, déplacements, communications ou soins.',target:3,minAge:6},
 {id:'courrier',scope:'personal',label:'Rester en correspondance',description:'Envoyer un courrier, un télégramme ou passer un appel en trois années différentes.',target:3,minAge:6},
 {id:'apprendre',scope:'personal',label:'Garder le goût d’apprendre',description:'Réaliser une action éducative pour toi-même lors de trois années de ta jeunesse.',target:3,minAge:6,maxAge:18},
 {id:'entraide',scope:'personal',label:'Devenir un voisin serviable',description:'Rendre service à deux personnes différentes du quartier ou du village.',target:2,minAge:8},
 {id:'budget',scope:'family',label:'Couvrir les charges du foyer',description:'Vivre deux années où les contributions couvrent les charges annuelles du foyer, même si une dette ancienne subsiste.',target:2,minAge:21},
 {id:'soutien',scope:'family',label:'Être présent pour mes proches',description:'Réaliser une aide à un proche âgé ou une transmission à un descendant durant deux années distinctes.',target:2,minAge:21}
]);
const goalIndex=new Map(lifeGoals.map(g=>[g.id,g]));
const history=s=>s.lifeGoals??[];
function eligible(s,id,scope,goalId,year){
 const p=who(s,id),min=scope==='personal'?6:scope==='family'?21:Infinity;
 if(!p?.stats||p.birthYear===null||p.deathYear!==null&&p.deathYear<year||year-p.birthYear<min)return false;
 const g=goalIndex.get(goalId);return goalId===null||!!g&&g.scope===scope&&year-p.birthYear>=g.minAge&&year-p.birthYear<=(g.maxAge??Infinity);
}
export function goalChoices(s,scope,id=s.actorId){
 return lifeGoals.filter(g=>g.scope===scope&&eligible(s,id,scope,g.id,s.year));
}
export function canSetLifeGoal(s,scope,goalId,id=s.actorId){
 return !s.ended&&id===s.actorId&&who(s,id)?.deathYear===null&&eligible(s,id,scope,goalId,s.year)&&
 !history(s).some(e=>e.actorId===id&&e.scope===scope&&e.year===s.year)&&
 (history(s).findLast(e=>e.actorId===id&&e.scope===scope)?.goalId??null)!==goalId;
}
export function setLifeGoal(s,year,actorId,scope,goalId){
 if(year!==s.year||actorId!==s.actorId||!canSetLifeGoal(s,scope,goalId,actorId))throw Error('Objectif indisponible cette année.');
 const n=structuredClone(s);n.lifeGoals??=[];n.lifeGoals.push({year,actorId,scope,goalId});return n;
}
export function validateLifeGoals(s){
 if(!Object.hasOwn(s,'lifeGoals'))return true;
 if(!Array.isArray(s.lifeGoals)||s.lifeGoals.length>124*s.family.length)return false;
 let year=1883;const last=new Map(),seen=new Set();
 for(const r of s.lifeGoals){
  if(!r||!Number.isInteger(r.year)||r.year<year||r.year>chapterYear(s)||typeof r.actorId!=='string'||!['personal','family'].includes(r.scope)||!eligible(s,r.actorId,r.scope,r.goalId,r.year))return false;
  const key=r.actorId+':'+r.scope,turn=key+':'+r.year;
  if(seen.has(turn)||(last.get(key)??null)===r.goalId)return false;
  last.set(key,r.goalId);seen.add(turn);year=r.year;
 }
 return true;
}
export const everydayDomains=Object.freeze([
 ['food','Alimentation','food'],['clothes','Habillement','clothes'],['travel','Déplacements','travel'],['info','Communications','information'],['care','Hygiène et soins','care']
]);
function everydayRecords(s){return everydayDomains.flatMap(([k,label,route])=>(s[k]?.history??[]).map(e=>({...e,domain:k,label,route})))}
export function nextEverydayDomain(s,goal){
 const completed=new Set(everydayRecords(s).filter(e=>e.actorId===goal.actorId&&e.year>=goal.year).map(e=>e.domain));
 return everydayDomains.find(([k])=>!completed.has(k))??null;
}
// Suggestions never set a goal automatically. Avoid recommending completed or
// unavailable aims. Existing objectives and their histories remain unchanged.
export function suggestedGoals(s){
 if(s.ended)return [];
 const p=who(s,s.actorId),all=goalProgress(s),done=new Set(all.filter(g=>g.status==='Accompli').map(g=>g.goal.id));
 const personal=s.age<=12?['quotidien','apprendre','quartier','saisons','relations']:s.age<21?['apprendre','qualification','quotidien','courrier','saisons']:['quotidien','entraide','courrier','qualification','saisons','souvenirs'];
 const family=s.family.some(q=>q.parents.includes(p.id)&&q.deathYear===null)?['accompagner','soutien','budget','fetes','transmettre']:['budget','fetes','soutien'];
 return [['personal',personal],['family',family]].flatMap(([scope,ids])=>{
  const current=all.find(g=>g.scope===scope&&g.current);
  if(current&&current.status==='En cours')return [];
  const g=ids.map(id=>goalIndex.get(id)).find(g=>!done.has(g.id)&&canSetLifeGoal(s,scope,g.id));
  return g?[g]:[];
 });
}
export function goalProgress(s,id=s.actorId){
 const log=history(s).filter(e=>e.actorId===id),kids=new Set(children(s,id).map(p=>p.id));
 return log.flatMap((r,i)=>{
  if(r.goalId===null)return [];
  const g=goalIndex.get(r.goalId),next=log.slice(i+1).find(x=>x.scope===r.scope);
  const end=Math.min(effectiveYear(s,id),next?next.year:lastYear(s)),inRange=y=>y>=r.year&&y<=end;
  let years=[];
  if(g.id==='qualification')years=qualifies(s,id).map(x=>x.finish);
  if(g.id==='experience')years=paid(s).filter(x=>x.actorId===id&&x.amount>0).map(x=>x.year);
  if(g.id==='relations')years=positiveRelations(s).filter(x=>x.actorId===id).map(x=>x.year);
  if(g.id==='souvenirs')years=s.objects.filter(x=>x.originId===id).map(x=>x.year);
  if(g.id==='accompagner')years=education(s).filter(x=>x.kind==='support'&&x.actorId===id&&kids.has(x.targetId)).map(x=>x.year);
  if(g.id==='transmettre')years=transfers(s).filter(x=>x.kind==='don'&&x.from===id&&kids.has(x.to)).map(x=>x.year);
  if(g.id==='orientation')years=education(s).filter(x=>x.kind==='goal'&&x.actorId===x.targetId&&kids.has(x.targetId)&&x.value!=='libre').map(x=>x.year);
  if(g.id==='metier-enfant')years=[...kids].flatMap(k=>qualifies(s,k).map(x=>x.finish));
  // Only actual completed events since the goal was chosen; repeats do not
  // count as discoveries. Sort before deduplication to retain first dates.
  const distinct=(entries,key)=>{const seen=new Set();return entries.filter(e=>e.actorId===id&&inRange(e.year)).sort((a,b)=>a.year-b.year).filter(e=>{const k=e[key];if(seen.has(k))return false;seen.add(k);return true}).map(e=>e.year)};
  if(g.id==='quartier')years=distinct(s.visits?.history??[],'id');
  if(g.id==='saisons')years=distinct((s.leisure?.history??[]).map(e=>({...e,season:seasonForLeisure(e.id)})),'season');
  if(g.id==='fetes')years=distinct(s.familyEvents?.history??[],'kind');
  if(g.id==='quotidien')years=distinct(everydayRecords(s),'domain');
  if(g.id==='courrier')years=distinct((s.info?.history??[]).filter(e=>e.topic!==null&&e.topic!==undefined),'year');
  if(g.id==='apprendre')years=distinct(education(s).filter(e=>e.kind==='support'&&e.targetId===id),'year');
  if(g.id==='entraide')years=distinct((s.relations?.entries??[]).filter(e=>e.actionId==='offer'),'targetId');
  if(g.id==='budget')years=distinct((s.home?.years??[]).filter(b=>b.budget&&b.budget.total>=b.budget.spent&&b.budget.spent>0).map(b=>({...b,actorId:s.journal.find(j=>j.year===b.year)?.actorId})),'year');
  if(g.id==='soutien')years=distinct([...(s.autonomy?.history??[]).filter(e=>e.helperId===id&&e.targetId!==id).map(e=>({...e,actorId:e.helperId})),...(s.lifeStages?.transfers??[])].filter(e=>e.targetId!==id),'year');
  years=years.filter(inRange).sort((a,b)=>a-b);
  return [{...r,goal:g,value:Math.min(years.length,g.target),completedYear:years[g.target-1]??null,current:!next,status:years.length>=g.target?'Accompli':next?'Remplacé':s.ended||who(s,id).deathYear!==null?'Clôturé':'En cours'}];
 });
}
// No synthetic score: each measure is a documented fact of the fictional trajectory.
export function lifeSummary(s,id=s.actorId){
 const p=who(s,id);if(!p)return null;
 const jobs=qualifies(s,id),income=paid(s).filter(e=>e.actorId===id&&e.amount>0),allTransfers=transfers(s);
 const mentored=education(s).filter(e=>e.kind==='support'&&e.action==='mentorat'&&e.actorId===id);
 const supported=education(s).filter(e=>e.kind==='support'&&e.actorId===id&&e.targetId!==id);
 const holdings=s.assets.filter(a=>Object.hasOwn(a.shares,id));
 return {person:p,year:effectiveYear(s,id),knownAge:p.birthYear===null?null:effectiveYear(s,id)-p.birthYear,
  annualDecisions:s.journal.filter(j=>j.actorId===id).length,children:children(s,id),jobs,work:p.stats?occupation(s,id).work:null,paidYears:income.length,totalIncome:income.reduce((sum,e)=>sum+e.amount,0),
  goals:goalProgress(s,id),aspiration:aspirationOf(s,id),objectsCreated:s.objects.filter(o=>o.originId===id),objectsHeld:s.objects.filter(o=>o.ownerId===id),
  given:allTransfers.filter(t=>t.from===id&&t.kind==='don'),received:allTransfers.filter(t=>t.to===id),inherited:allTransfers.filter(t=>t.to===id&&t.kind==='heritage'),
  mentored,supported,holdings,assetValue:holdings.reduce((sum,a)=>sum+a.value*a.shares[id]/10000,0),succession:s.successions.find(x=>x.personId===id)??null};
}
export const timelineCategories=Object.freeze(['Famille','Parcours','Souvenirs et patrimoine','Objectifs','Épisodes personnels','Relations']);
export function lineageTimeline(s,actorId='all',category='all'){
 const events=[];
 for(const j of s.journal)if(j.year>=1940)events.push({id:'war-'+j.year,year:j.year,kind:'Parcours',title:j.title,people:[j.actorId],detail:j.actorName+' · '+j.choice,card:postcardFor(j.year,s.region).src});
 const add=(id,year,kind,title,people,detail='')=>{
  if(!Number.isInteger(year)||year> s.year||year<1884)return;
  events.push({id,year,kind,title,people:[...new Set(people)],detail,card:year>lastYear(s)?null:postcardFor(year,s.region)?.src??null});
 };
 for(const e of s.chronicles??[]){const c=chronicleText(s,e);add('chronique-'+e.year,e.year,'Relations',c.title+' · '+c.name,[e.actorId],c.label+' · '+c.reply);}
 for(const e of autonomy(s).history)add('autonomie-'+e.year,e.year,'Famille',e.label,[e.helperId,e.targetId],e.helper+' → '+e.target);
 for(const e of s.lifeStages?.work??[])add('pace-'+e.actorId+'-'+e.year,e.year,'Parcours',workLabels[e.mode]+' · '+who(s,e.actorId).name,[e.actorId]);
 for(const e of s.lifeStages?.moves??[])add('residence-'+e.actorId+'-'+e.year,e.year,'Famille',residenceLabels[e.to]+' · '+who(s,e.actorId).name,[e.actorId,...who(s,e.actorId).parents]);
 for(const e of s.lifeStages?.transfers??[]){const info=transmissionText(s,e);add('transmission-'+e.year,e.year,'Souvenirs et patrimoine',info.title,[e.actorId,e.targetId],info.from+' → '+info.to+(info.amount!==null?' · '+info.amount+' F':' · +'+info.gain));}
 for(const e of s.familyEvents?.history??[]){const info=familyEventRecord(s,e);if(info)add('family-event-'+e.year,e.year,'Famille',info.title,[e.actorId,...(e.targetId?[e.targetId]:[])],info.label);}
 for(const e of s.mail??[]){
  const words=mailText(s,e);
  add('courrier-'+e.year,e.year,'Famille',words.title,[e.actorId,e.targetId],words.body);
  if(words.reply)add('reponse-'+e.year,e.year+1,'Famille','Réponse reçue',[e.actorId,e.targetId],words.reply);
 }
 for(const p of s.family){
  const name=p.name;
  if(p.birthYear!==null)add('birth-'+p.id,p.birthYear,'Famille','Naissance de '+name,[p.id,...p.parents]);
  if(p.joinedYear!==undefined)add('marriage-'+p.id,p.joinedYear,'Famille','Mariage de '+name+' et '+who(s,p.partnerId).name,[p.id,p.partnerId]);
  if(p.deathYear!==null)add('death-'+p.id,p.deathYear,'Famille','Décès de '+name+' (fiction)',[p.id]);
  if(!p.stats)continue;
  for(const e of loveState(s,p.id).memories){
   if(e.action!=='marry')add('coeur-'+p.id+'-'+e.year,e.year,'Famille',loveLabels[e.action]+' · '+name+(e.name?' et '+e.name:''),[p.id],e.text);
  }
  for(const entry of pathFor(s,p.id)){
   add('training-'+p.id+'-'+entry.year,entry.year,'Parcours',name+' commence sa formation : '+jobName(entry.job,p.sex),[p.id]);
   if(!entry.interrupted&&entry.finish<=effectiveYear(s,p.id))add('qualified-'+p.id+'-'+entry.year,entry.finish,'Parcours',name+' se qualifie : '+jobName(entry.job,p.sex),[p.id]);
  }
  const counts=new Map();
  for(const e of paid(s).filter(e=>e.actorId===p.id&&e.amount>0)){
   const key=e.jobId+':'+e.startYear,n=(counts.get(key)??0)+1;counts.set(key,n);
   if(n===3||n===8)add('promotion-'+p.id+'-'+e.year,e.year,'Parcours',name+' atteint le niveau '+(n===3?'Confirmé':'Expérimenté'),[p.id]);
  }
  for(const g of goalProgress(s,p.id))if(g.completedYear!==null)add('goal-'+p.id+'-'+g.scope+'-'+g.year,g.completedYear,'Objectifs',name+' accomplit : '+g.goal.label,[p.id]);
 }
 for(const r of s.careerEvents?.entries??[])if(r.choice!==null&&careerRecordText(r).enterprise)add('independent-'+r.actorId+'-'+r.year,r.year,'Parcours',who(s,r.actorId).name+' lance une activité indépendante',[r.actorId]);
 for(const r of education(s)){
  if(r.kind==='support'&&r.action==='mentorat')add('mentor-'+r.targetId+'-'+r.year,r.year,'Parcours',who(s,r.actorId).name+' transmet un savoir-faire à '+who(s,r.targetId).name,[r.actorId,r.targetId]);
  if(r.kind==='goal')add('aspiration-'+r.actorId+'-'+r.targetId+'-'+r.year,r.year,'Objectifs',educationRecordText(s,r),[r.actorId,r.targetId]);
 }
 for(const r of s.relations?.entries??[])if(r.before<80&&r.after>=80){
  const words=relationRecordText(s,r);
  add('relation-'+r.actorId+'-'+r.year,r.year,'Relations','Un lien se renforce : '+words.actor+' et '+words.target,[r.actorId,...(who(s,r.targetId)?[r.targetId]:[])],words.label);
 }
 for(const o of s.objects){
  add('object-'+o.id,o.year,'Souvenirs et patrimoine','Souvenir : '+o.label,[o.originId]);
  o.transfers.forEach((t,i)=>add('transfer-'+o.id+'-'+i,t.year,'Souvenirs et patrimoine',(t.kind==='heritage'?'Héritage : ':'Don : ')+o.label,[t.from,t.to],who(s,t.from).name+' → '+who(s,t.to).name));
 }
 for(const a of s.assets){
  const original=s.journal.find(j=>j.year===a.year)?.actorId;
  add('asset-'+a.id,a.year,'Souvenirs et patrimoine','Acquisition : '+a.label,original?[original]:[]);
 }
 for(const r of s.successions)add('succession-'+r.personId,r.year,'Souvenirs et patrimoine','Succession de '+who(s,r.personId).name,[r.personId,...r.heirs.map(h=>h.personId),...(r.successorId?[r.successorId]:[])],(r.status==='settled'?'Partage effectué':'En attente de règlement')+(r.successorId?' · Récit poursuivi avec '+who(s,r.successorId).name:''));
 for(const r of s.sideStory?.entries??[])if(r.choice!==null){const t=personalRecordText(r);add('personal-'+r.actorId+'-'+r.year,r.year,'Épisodes personnels',t.title,[r.actorId],who(s,r.actorId).name+' · '+t.choice)}
 return events.filter(e=>(actorId==='all'||e.people.includes(actorId))&&(category==='all'||category===e.kind)).sort((a,b)=>b.year-a.year||a.id.localeCompare(b.id));
}
