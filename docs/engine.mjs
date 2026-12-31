import {validateCareerLife,careerLife} from './career-life.mjs';
import {siblingProposal,validSibling} from './fratries.mjs';
import {validateSocial} from './social-rules.mjs';
import {annualSetback} from './revers.mjs';
import {resolveTraces,validTraces} from './traces.mjs';
import {validInbox,messageText,archiveUnanswered} from './nouvelles.mjs';
import {validTrade,tradeLabels} from './profession.mjs';
import {validFinances,payDebts} from './finances.mjs';
import {settleDesires,validateDesires} from './envies.mjs';
import {responses,validTendency} from './personnalites.mjs';
import {dailyScene} from './scenes-vie.mjs';
import {circleDraw,recordLoss,validateCircle} from './proches.mjs';
import {homeKey,homeTitle,familyKey,finishMoves,focusHouse,hasDraft,validateLineage} from './lignees.mjs';
import {equipment,contextTime} from './vie-quotidienne.mjs';
import {validateSpecialties,specialtyAt} from './specialites.mjs';
import {settleActuality,validateActuality} from './actualite.mjs';
import {initializeRecovery,settleRecovery,validateRecovery,recoveryPay} from './convalescence.mjs';
import {riskEvent,riskLabels,validateRisks} from './aleas.mjs';
import {validateChronicles} from './chroniques.mjs';
import {balanced,statAfter,dailyRhythm,validateBalance,validateLivingRhythm,livingRhythm,vitalityPercent} from './equilibre.mjs';
import {settleAutonomy,validateAutonomy} from './autonomie.mjs';
import {validateLifeStages,workMode} from './etapes-vie.mjs';
import {settleFamilyEvent,validateFamilyEvents} from './famille-fetes.mjs';
import {funds,adjustFunds,monetary,amountText,validateTreasury,fuelStock} from './ressources.mjs';
import {settleVisit,validateVisits} from './quartier.mjs';
import {priceAt,wageAt,indexed} from './economie.mjs';
import {formatMoney} from './monnaie.mjs';
import {settleClothes,validateClothes} from './vetements.mjs';
import {settleInfo,validateInfo} from './information.mjs';
import {settleTravel,validateTravel} from './transports.mjs';
import {settleCare,validateCare} from './hygiene.mjs';
import {settleFood,validateFood} from './alimentation.mjs';
import {settleLeisure,validateLeisure} from './loisirs.mjs';
import {settleOrder,validateMarket,maxPurchases} from './commerces.mjs';
import {settleHousing,validateHousing} from './logement.mjs';
import {settleHome,validateHome,timeUse} from './foyer.mjs';
import {validateLove,romanticProfile} from './sentiments.mjs';
import {mailOptions,mailState,mailText,validateMail} from './correspondance.mjs';
import {lastYear} from './calendrier.mjs';
import {wartimeEvent,shortages} from './occupation.mjs';
import {validateLifeGoals} from './bilan.mjs';
import {educationOptions,goalAvailable,aspirations,validateEducation} from './education.mjs';
import {careerEventFor,careerChoiceAvailable,validateCareerEvents} from './evenements-metiers.mjs';
import {annualPayroll,validateProfessional,careerStatus} from './carrieres.mjs';
import {validateVocations,occupation,jobName,schoolEnd} from './metiers.mjs';
import {registerAnnual,registerPersonal,registerTransmission,resolveLongStory,validateLongStory} from './long-story.mjs';
import {validateRelations} from './relations.mjs';
import {sideSeed,personalEventFor,personalChoiceAvailable,personalEventById,fitsYear} from './personal-events.mjs';
import {makeIdentity,generateGiven,generateSurname,seededRandom} from './names.mjs';
import {events,childEvent,interwarEvent} from './content.mjs';
import {migrate as migrateLegacy} from './legacy-v2.mjs';
export const START=1884,LAST=1939,END=LAST+1;
export const labels={sante:"Santé",energie:"Énergie",bienetre:"Bien-être",reserve:"Réserves du foyer",savoir:"Instruction",habilete:"Savoir-faire",liens:"Relations",reputation:"Réputation"};
export const careers={inconnu:"Non renseigné",enfance:"Enfance",apprentissage:"Apprentissage",formation:"Formation",artisan:"Artisanat",employe:"Commerce / services",terrain:"Agriculture / activité pratique"};
const keys=Object.keys(labels),personal=keys.filter(k=>k!=='reserve'),clamp=x=>Math.max(0,Math.min(100,x));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const str=(v,max=1000)=>typeof v==='string'&&v.length<=max;
const bounded=v=>Number.isInteger(v)&&v>=0&&v<=100;
const money=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
const tracks=['enfance','etudes','atelier','foyer'];
function personStats(s){return Object.fromEntries(personal.map(k=>[k,s[k]]))}
const newborn=()=>({sante:65,energie:65,bienetre:55,savoir:0,habilete:0,liens:35,reputation:0});
function person(s,key){return s.family.find(f=>f.id===key)}
export function activePerson(s){return person(s,s.actorId)}
export function personAge(s,p){return p.birthYear===null?null:(p.deathYear??s.year)-p.birthYear}
export function living(p){return !!p&&p.deathYear===null}
export function childrenOf(s,p=activePerson(s)){return s.family.filter(f=>f.parents.includes(p.id))}
export function partnerOf(s,p=activePerson(s)){return p.partnerId?person(s,p.partnerId):undefined}
export function generationOf(s,p){
 if(p.id==='p0'||p.id==='spouse')return 1;
 if(['p1','p2'].includes(p.id))return 0;
 if(p.role==='Conjoint')return generationOf(s,person(s,p.partnerId));
 const parent=p.parents.map(x=>person(s,x)).find(x=>x?.stats);
 return parent?generationOf(s,parent)+1:1;
}
function sync(s){const p=activePerson(s);s.name=p.name;s.sex=p.sex;s.age=personAge(s,p);s.track=p.track;s.stats={...p.stats,reserve:s.stats.reserve};return s}
function saveStats(s){const p=activePerson(s);p.stats=personStats(s.stats);p.track=s.track}
function enrich(p,extras={}){return {...p,deathYear:null,partnerId:null,career:p.stats?(p.track==='enfance'?'enfance':'inconnu'):'inconnu',cash:0,debt:0,...extras}}
function initialFamily(name,sex,stats,identity,region,seed){
 const rng=seededRandom(seed+'-parents');
 const mother=identity?makeIdentity(generateGiven('f',1858,region,rng),generateSurname(region,rng)):{name:'Jeanne'};
 const father=identity?makeIdentity(generateGiven('m',1855,region,rng),identity.surname):{name:'Émile'};
 return [enrich({id:'p1',...mother,role:'Mère',birthYear:null,sex:'f',parents:[],stats:null,track:null,war:null}),enrich({id:'p2',...father,role:'Père',birthYear:null,sex:'m',parents:[],stats:null,track:null,war:null}),enrich({id:'p0',name,...identity,role:'Fondateur',birthYear:START,sex,parents:['p1','p2'],stats:personStats(stats),track:'enfance',war:null})];
}
export function create(name,sex,region,wealth,identity=null){
 if(typeof name!=='string'||!name.trim()||name.trim().length>40||!['f','m'].includes(sex)||!['paris','village'].includes(region)||!['modeste','aise'].includes(wealth))throw Error("Identité invalide");
 const stats={...newborn(),liens:40,reserve:wealth==='modeste'?25:65};
 if(identity){identity=makeIdentity(identity.givenName,identity.surname);if(!identity.surname||identity.name!==name.trim())throw Error('Identité invalide');}
 const runId=id();
 return {schema:3,id:runId,name:name.trim(),sex,region,wealth,year:START,age:0,ended:false,stats,journal:[],pending:[],objects:[],track:'enfance',actorId:'p0',family:initialFamily(name.trim(),sex,stats,identity,region,runId),assets:[],successions:[],sideStory:{seed:runId,entries:[]},relations:{seed:runId,entries:[]},longStory:{records:[]}};
}
export function migrate(s){
 if(s?.schema===3){if(!validate(s))throw Error("Sauvegarde incompatible ou incomplète");return s}
 const old=migrateLegacy(s);
 const n=structuredClone(old);n.schema=3;n.ended=false;n.assets=[];n.successions=[];
 n.family=n.family.map(p=>enrich(p,{partnerId:p.id==='p0'&&n.family.some(f=>f.id==='spouse')?'spouse':p.id==='spouse'?'p0':null}));
 if(n.year>=1919)for(const p of n.family)if(p.war==='retour-attendu')p.war='retour-attendu';
 n.objects=n.objects.map(o=>({...o,transfers:o.transfers.map(t=>({...t,kind:'don'}))}));
 if(!validate(n))throw Error("Migration de sauvegarde impossible");
 return n;
}
export function continue1940(s){
 if(!s.ended||s.year!==1940||s.chapter1940||!validate(s))throw Error('Ce chapitre ne peut pas commencer ici.');
 const n=structuredClone(s);n.chapter1940=true;n.ended=false;return n;
}
export function currentEvent(s){
 const event=annualEvent(s);
 if(!event)return null;
 const scene=dailyScene(s);
 if(!scene)return event;
 // Les trois parcours de 1897 doivent rester un vrai choix d’orientation.
 const choices=!s.lineage||(s.year===1897&&s.actorId==='p0')?event.choices:[...event.choices,scene.choice];
 const spouse=partnerOf(s);
 return {...event,scene,choices:responses(s,choices,living(spouse)?romanticProfile(s,spouse):null)};
}
function annualEvent(s){
 const base=storyEvent(s);
 const event=base&&indexed(s)?{...base,choices:base.choices.map(c=>{
  if(!c.estate)return c;
  const a=c.estate;
  return {...c,estate:{...a,amount:a.kind==='earn'?wageAt(s,a.amount):priceAt(s,a.amount)}};
 })}:base;
 if(!event||s.year>=lastYear(s)||!canHaveChild(s,activePerson(s))||event.choices.some(c=>c.familyAction==='child'))return event;
 return {...event,choices:[...event.choices,{label:'Agrandir la famille',reply:'Le foyer se prépare à accueillir un enfant l’année prochaine.',familyAction:'expand',requires:'fertile',delta:{reserve:-6,liens:6,bienetre:4}}]};
}
function storyEvent(s){
 if(s.ended)return null;
 if(s.chapter1940)return wartimeEvent(s);
 if([1907,1930,1934].includes(s.year)&&s.love?.some(e=>e.actorId===s.actorId)){
  const base=s.year===1907?events[s.year-START]:interwarEvent(s);
  if(base.choices.some(c=>c.familyAction==='partner')){
   const place=s.region==='paris'?'le quartier':'le village';
   const text='Dans '+place+', on discute des projets de chacun. Comment veux-tu organiser ton quotidien ?';
   return {...base,title:'Des projets pour demain',paris:text,village:text,choices:base.choices.filter(c=>c.familyAction!=='partner').map(c=>({...c,reply:c.reply.replace(' sans projet matrimonial','').replace(' sans engagement matrimonial','')}))};
  }
 }
 if(s.year>=1919)return interwarEvent(s);
 const e=s.actorId==='p0'?events[s.year-START]:childEvent(s.year,s.age);
 if(!e)return null;
 if(s.actorId==='p0'&&activePerson(s).war==='mobilise'&&s.year>=1914){
  const prefix="Dans cette trajectoire fictive, tu es mobilisé. Les décisions concernent les liens, les souvenirs et les ressources des proches, pas les opérations militaires. ";
  return {...e,paris:prefix+e.paris,village:prefix+e.village};
 }
 return e;
}
export function canPlay(s,p){return living(p)&&!!p.stats&&p.birthYear!==null&&(p.id==='p0'||personAge(s,p)>=6)}
export function successorCandidates(s,p=activePerson(s)){return s.family.filter(x=>x.id!==p.id&&canPlay(s,x)).sort((a,b)=>(b.parents.includes(p.id)?1:0)-(a.parents.includes(p.id)?1:0)||a.birthYear-b.birthYear||a.id.localeCompare(b.id))}
function canHaveChild(s,p){
 const spouse=partnerOf(s,p);
 if(!living(spouse)||spouse.joinedYear>=s.year||childrenOf(s,p).some(c=>c.birthYear===s.year))return false;
 const mother=p.sex==='f'?p:spouse;
 return personAge(s,p)>=21&&personAge(s,spouse)>=21&&personAge(s,mother)<=44;
}
export function available(state,choice){
 if(!choice)return false;
 const p=activePerson(state),r=choice.requires;
 if(!living(p)||(choice.minAge&&state.age<choice.minAge))return false;
 if(choice.familyAction==='partner'&&(p.partnerId!==null||state.love?.some(e=>e.actorId===p.id)))return false;
 if(choice.familyAction==='child'&&!canHaveChild(state,p))return false;
 if(r==='partner'&&!living(partnerOf(state,p)))return false;
 if(r==='child'&&!childrenOf(state,p).some(living))return false;
 if(r==='single'&&(p.partnerId!==null||state.age<21))return false;
 if(r==='fertile'&&!canHaveChild(state,p))return false;
 if(r==='cash'&&p.cash<(choice.estate?.amount??0))return false;
 if(r==='credit'&&(state.age<21||p.debt>priceAt(state,2000)))return false;
 if(r==='debt'&&(p.cash===0||p.debt===0))return false;
 if(r==='livingPartner'&&(!living(partnerOf(state,p))||partnerOf(state,p).joinedYear===state.year))return false;
 if(r==='successor'&&!successorCandidates(state,p).length)return false;
 if(choice.estate&&state.age<18)return false;
 return Object.entries(choice.min||{}).every(([k,v])=>(k==='reserve'?funds(state):state.stats[k])>=v);
}
export const requirementText={partner:"Nécessite un conjoint",child:"Nécessite un enfant vivant",single:"Majeur (21 ans), sans mariage précédent",fertile:"Couple marié de 21 ans ou plus ; un an après le mariage, sans naissance cette année",cash:"Épargne personnelle suffisante",credit:"21 ans minimum, crédit limité",debt:"Dette et liquidités disponibles",livingPartner:"Nécessite un conjoint vivant",successor:"45 ans minimum, autre proche jouable"};
function apply(state,delta){for(const [k,v] of Object.entries(delta))if(k==='reserve')adjustFunds(state,v);else if(keys.includes(k))state.stats[k]=statAfter(state,k,state.stats[k],v)}
function applyToPerson(state,p,delta){
 if(!p?.stats||!living(p))return;
 for(const [k,v] of Object.entries(delta)){if(k==='reserve')adjustFunds(state,v);else if(personal.includes(k))p.stats[k]=statAfter(state,k,p.stats[k],v)}
 if(p.id===state.actorId)sync(state);
}
function addObject(s,label){s.objects.push({id:'o-'+s.year+'-'+s.objects.length,year:s.year,label,originId:s.actorId,ownerId:s.actorId,transfers:[]})}
function progressChildren(s){
 for(const p of s.family)if(p.stats&&living(p)&&p.id!==s.actorId&&p.birthYear<=s.year&&p.role==='Enfant'){
  const age=s.year-p.birthYear;
  if(age>=6&&age<schoolEnd(s.year))p.stats.savoir=statAfter(s,"savoir",p.stats.savoir,3);
  if(age>=1)p.stats.liens=clamp(p.stats.liens+1);
 }
}
function beginWar(s){for(const p of s.family)if(p.sex==='m'&&living(p)&&p.birthYear!==null&&s.year-p.birthYear>=20&&s.year-p.birthYear<=40)p.war='mobilise'}
function createPartner(s,p){
 const legacy=p.id==='p0'&&s.year===1907;
 const key=legacy?'spouse':'spouse-'+p.id+'-'+s.year;
 const female=p.sex==='m';
 const birth=legacy?1885:Math.max(START,Math.min(s.year-21,p.birthYear+1));
 const rng=seededRandom(sideSeed(s)+'-'+key),sex=female?'f':'m';
 const identity=makeIdentity(generateGiven(sex,birth,s.region,rng),generateSurname(s.region,rng));
 const q=enrich({id:key,...identity,role:'Conjoint',birthYear:birth,sex:female?'f':'m',parents:[],stats:null,track:null,war:null,joinedYear:s.year},{partnerId:p.id});
 p.partnerId=q.id;s.family.push(q);
}
export function childIdentity(s,givenName){
 const p=activePerson(s),q=partnerOf(s,p);
 if(!canHaveChild(s,p))throw Error('Naissance indisponible.');
 const sex=childrenOf(s,p).length%2===0?'f':'m',year=s.year+1;
 const father=p.sex==='m'?p:q;
 // No surname inferred from old display names; unknown stays unknown.
 const surname=father.surname??'';
 const rng=seededRandom(sideSeed(s)+'-'+p.id+'-'+year);
 const identity=makeIdentity(givenName??generateGiven(sex,Math.min(year,1939),s.region,rng),surname);
 return {...identity,sex,year};
}
function createChild(s,p,givenName,additional){
 const q=partnerOf(s,p),legacy=p.id==='p0'&&s.year<1918;
 const {sex,year,...identity}=childIdentity(s,givenName);
 const key=legacy?'child-'+year:'child-'+p.id+'-'+year;
 s.family.push(enrich({id:key,...identity,role:'Enfant',...(additional?{additional:true}:{}),birthYear:year,sex,parents:[p.id,q.id],stats:newborn(),track:'enfance',war:null}));
}
export {formatMoney};
export function estateSummary(s,key){
 const p=person(s,key);const holdings=s.assets.filter(a=>Object.hasOwn(a.shares,key)).map(a=>({...a,share:a.shares[key],portion:a.value*a.shares[key]/10000}));
 const assetValue=holdings.reduce((v,a)=>v+a.portion,0);
 return {cash:p.cash,debt:p.debt,assetValue,net:p.cash+assetValue-p.debt,holdings};
}
function applyEstate(s,p,action,echoes){
 if(!action)return;
 const {kind,amount,label}=action;
 if(kind==='earn'){p.cash+=amount;echoes.push('Épargne personnelle : +'+formatMoney(amount)+'.')}
 else if(kind==='buy'||kind==='credit'){
  if(kind==='buy'){if(p.cash<amount)throw Error('Épargne insuffisante');p.cash-=amount}else p.debt+=amount;
  s.assets.push({id:'asset-'+s.year+'-'+s.assets.length,label,year:s.year,value:amount,shares:{[p.id]:10000}});
  echoes.push(label+' : '+formatMoney(amount)+(kind==='buy'?' prises sur ton épargne.':' financées par une dette de même valeur.'));
 }else if(kind==='repay'){const v=Math.min(amount,p.cash,p.debt);p.cash-=v;p.debt-=v;echoes.push('Dette remboursée : '+formatMoney(v)+'.')}
}
export const successionSource="https://www.legifrance.gouv.fr/codes/section_lc/LEGITEXT000006070721/LEGISCTA000006150133/1938-02-18";
// Same rules for a read-only estimate and the eventual succession. The estate is
// independent of the person selected as the next playable character.
export function successionEstimate(s,key=s.actorId){
 const p=person(s,key);
 if(!living(p)||p.birthYear===null&&!s.circle)return null;
 const before=estateSummary(s,p.id),all=childrenOf(s,p),heirs=all.filter(living),spouse=partnerOf(s,p);
 const record={id:'succ-'+p.id,personId:p.id,year:s.year,status:'pending',reason:'',cash:before.cash,debt:before.debt,holdings:before.holdings.map(h=>({assetId:h.id,share:h.share})),objects:s.objects.filter(o=>o.ownerId===p.id).map(o=>o.id),heirs:[],paidDebt:0};
 // Une succession simple exclusivement : descendants directs issus du mariage,
 // tous vivants ; aucun conjoint, testament ou représentant ; actif liquide suffisant.
 if(living(spouse))record.reason='Conjoint survivant : droits et régime matrimonial à documenter.';
 else if(!heirs.length||all.length!==heirs.length)record.reason='Absence de descendants directs vivants ou branche de représentation non couverte.';
 else if(p.debt>p.cash)record.reason='Liquidités insuffisantes pour régler les dettes ; aucune dette personnelle n’est attribuée automatiquement.';
 else if((p.cash-p.debt)%heirs.length!==0||before.holdings.some(h=>h.share%heirs.length!==0))record.reason='Partage exact non réalisable dans les unités du jeu.';
 else{
  record.status='settled';record.reason='Partage simplifié par parts égales entre enfants directs (article 745).';record.paidDebt=p.debt;
  record.heirs=heirs.map(h=>({personId:h.id,cash:(p.cash-p.debt)/heirs.length}));
 }
 return record;
}
function settleDeath(s,p,echoes,successorId,historical=false){
 const record=successionEstimate(s,p.id);
 if(!record)throw Error('Décès déjà enregistré ou personne inconnue');
 if(historical&&(!s.circle||record.status!=='settled'))Object.assign(record,{status:'pending',reason:'Succession liée à un aléa : droits de cette époque non modélisés, patrimoine conservé en attente.',paidDebt:0,heirs:[]});
 if(successorId!==undefined)record.successorId=successorId;
 if(p.birthYear===null)record.reason='Souvenir familial remis sans prélèvement sur la caisse commune. Aucun patrimoine individuel comptabilisé.';
 delete p.installment;p.deathYear=s.year;
 if(record.status==='settled'){
  p.cash=0;p.debt=0;
  for(const h of record.heirs)person(s,h.personId).cash+=h.cash;
  for(const a of s.assets.filter(a=>Object.hasOwn(a.shares,p.id))){
   const share=a.shares[p.id]/record.heirs.length;delete a.shares[p.id];
   for(const h of record.heirs)a.shares[h.personId]=(a.shares[h.personId]||0)+share;
  }
  // Les souvenirs sans valeur comptable sont attribués dans un accord familial fictif.
  record.objects.forEach((id,i)=>{const o=s.objects.find(o=>o.id===id),to=record.heirs[i%record.heirs.length].personId;const transfer={year:s.year,from:p.id,to,kind:'heritage'};o.transfers.push(transfer);o.ownerId=to;registerTransmission(s,o,transfer)});
 }
 s.successions.push(record);
 s.pending=s.pending.filter(x=>x.actorId!==p.id);
 echoes.push(p.name+' décède dans cette branche fictive. '+record.reason);
}
// Details use the original recorded share and historical object transfer, not
// the recipient's current ownership (which may change later).
export function successionDetails(s,record,{estimate=false}={}){
 const holdings=record.holdings.map(h=>{const a=s.assets.find(a=>a.id===h.assetId);return {...h,label:a.label,value:a.value*h.share/10000}});
 const assetValue=holdings.reduce((sum,h)=>sum+h.value,0);
 const heirs=record.heirs.map(h=>({...h,name:person(s,h.personId).name,assetValue:assetValue/record.heirs.length,net:h.cash+assetValue/record.heirs.length,holdings:holdings.map(a=>({...a,share:a.share/record.heirs.length,value:a.value/record.heirs.length}))}));
 const objects=record.objects.map((id,i)=>{
  const o=s.objects.find(o=>o.id===id);
  const to=record.status!=='settled'?null:estimate?record.heirs[i%record.heirs.length].personId:o.transfers.find(t=>t.kind==='heritage'&&t.from===record.personId&&t.year===record.year)?.to??null;
  return {id,label:o.label,to,name:to?person(s,to).name:null};
 });
 return {record,holdings,assetValue,net:record.cash+assetValue-record.debt,heirs,objects};
}
// Exact preview of an annual branch, after all already planned economic and
// family actions. choose clones its input; no turn, money or story is saved.
export function successionPreview(s,index,successorId){
 const c=currentEvent(s)?.choices[index];
 if(!available(s,c)||!['death','widow'].includes(c.familyAction))return null;
 const next=choose(s,s.year,index,undefined,successorId);
 const key=c.familyAction==='death'?s.actorId:partnerOf(s).id;
 return successionDetails(next,next.successions.find(r=>r.personId===key));
}
export function choose(state,year,index,childGivenName,successorId,{preview=false}={}){
 if(state.ended||state.year!==year||!Number.isInteger(index))throw Error("Tour déjà joué ou indisponible");
 const event=currentEvent(state),choice=event?.choices[index];if(!available(state,choice))throw Error("Choix indisponible");
 if(successorId!==undefined&&(choice.familyAction!=='death'||!successorCandidates(state).some(q=>q.id===successorId)))throw Error('Ce personnage ne peut pas poursuivre le récit.');
 const n=initializeRecovery(structuredClone(state)),echoes=[],before={...n.stats},p=activePerson(n),actorName=p.name,actorId=p.id;
 const residencePlans=n.home?.plans.slice()??[];
 const capacities=new Map(n.family.map(q=>[q.id,vitalityPercent(n,q)]));
 for(const q of n.pending.filter(q=>q.year===year)){
  applyToPerson(n,person(n,q.actorId),q.delta);echoes.push((q.actorId===n.actorId?'':person(n,q.actorId).name+' : ')+q.text);
 }
 n.pending=n.pending.filter(q=>q.year>year);
 if(year===1914&&n.family.some(p=>p.war==='mobilise')){apply(n,{reserve:-5});echoes.push('Dans cette trajectoire fictive, la mobilisation d’un proche perturbe les ressources du foyer.')}
 if(year===1919){for(const p of n.family)if(p.war==='retour-attendu'){p.war='demobilise';echoes.push(p.name+' reprend progressivement une vie civile dans ce scénario.');}}
 if(n.chapter1940){
  const cost=Math.min(Math.floor(funds(n)),shortages[year-1940]);
  apply(n,{reserve:-cost});echoes.push('Pénuries · Foyer −'+amountText(n,cost)+'.');
 }
 apply(n,choice.delta);
 if(choice.notes)echoes.push(...choice.notes);
 if(choice.later)n.pending.push({...structuredClone(choice.later),actorId:n.actorId});
 if(choice.object)addObject(n,choice.object);
 if(choice.track)n.track=choice.track;
 if(choice.career)p.career=choice.career;
 if(choice.familyAction==='partner'&&p.partnerId===null)createPartner(n,p);
 if(['child','expand'].includes(choice.familyAction)&&canHaveChild(n,p)){createChild(n,p,childGivenName,choice.familyAction==='expand');echoes.push('Naissance de '+n.family.at(-1).name+'.');}
 if(choice.familyAction==='teach'){
  for(const q of childrenOf(n,p).filter(q=>living(q)&&q.birthYear<=year)){
   const age=year-q.birthYear,k=n.stats.savoir>=n.stats.habilete?'savoir':'habilete';
   q.stats[k]=statAfter(n,k,q.stats[k],age<6?3:6);echoes.push(q.name+" apprend un geste ou une notion avec toi, à son niveau.");
  }
 }
 const career=careerStatus(n,p.id);
 const earns=choice.estate?.kind==='earn';
 let narrativePay=0;
 if(!earns||!career||career.paused&&workMode(n,p.id)!=='retired'){
  if(earns&&n.home&&(balanced(n)||careerLife(n)&&n.home.plans.some(e=>e.kind==='child'&&e.id===p.id)))narrativePay=Math.round(recoveryPay(n,p.id,choice.estate.amount)*(capacities.get(p.id)??100)/100);
  else applyEstate(n,p,earns?{...choice.estate,amount:recoveryPay(n,p.id,choice.estate.amount)}:choice.estate,echoes);
 }
 for(const e of annualPayroll(n,capacities)){
  const member=person(n,e.actorId),work=occupation(n,e.actorId).work;
  echoes.push(member.name+' · Revenu professionnel ('+jobName(work.job,member.sex)+') : '+(e.amount?'+'+formatMoney(e.amount):'interruption cette année')+'.');
  const spec=specialtyAt(n,e.actorId);if(spec&&n.specialties?.some(x=>x.actorId===e.actorId&&x.year===year))echoes.push(member.name+' · nouvelle spécialité : '+spec.label+'.');
  if(e.promoted)echoes.push(member.name+' · Promotion : '+e.promoted+' (nouveau revenu lors du prochain tour travaillé).');
 }
 for(const t of n.trade??[])if(t.year===year)echoes.push(person(n,t.actorId).name+' · '+tradeLabels[t.action]+'.');
 saveStats(n);
 archiveUnanswered(state,n);
 for(const e of n.inbox??[])if(e.year===year){
  const m=messageText(n,e);
  echoes.push(person(n,e.actorId).name+' · '+m.title+' · '+m.name+' · '+m.answer.label+(e.cost?' (−'+formatMoney(e.cost)+')':'')+'. '+m.answer.reply);
 }
 registerAnnual(n,event,choice);
 const applyMemory=(target,delta)=>{
  const prior={...target.stats,reserve:n.stats.reserve};
  applyToPerson(n,target,delta);
  const after={...target.stats,reserve:n.stats.reserve};
  return Object.fromEntries(Object.keys(delta).map(k=>[k,after[k]-prior[k]]));
 };
 echoes.push(...resolveLongStory(n,year,applyMemory));
 const traces=resolveTraces(n,applyMemory,echoes);
 if(n.mail){
  const story=mailState(n);
  if(story.last.year===year)echoes.push(mailText(n,story.last).title+'.');
  const letter=story.sent.find(e=>e.year===year);
  if(letter){
   const recipient=person(n,letter.targetId);
   if(recipient.stats)applyToPerson(n,recipient,{liens:2});
   echoes.push('Une réponse de '+recipient.name+' sera lisible en '+(year+1)+'.');
  }
  if(year===1945){
   if(story.sent.length){
    const owner=living(story.a)?story.a.id:actorId;
    n.objects.push({id:'courrier-1945',year,label:'Lettres de '+story.a.name+' et '+story.b.name,originId:owner,ownerId:owner,transfers:[]});
    echoes.push('Le courrier familial rejoint les souvenirs de '+person(n,owner).name+'.');
   }
   if(story.waiting)echoes.push(living(story.a)&&living(story.b)?story.a.name+' et '+story.b.name+' vivent encore séparément à la fin du chapitre.':'La correspondance familiale est désormais un souvenir.');
  }
 }
 for(const e of n.lifeStages?.work??[])if(e.year===year)echoes.push(person(n,e.actorId).name+' · '+({full:'Reprise du rythme habituel',reduced:'Activité réduite à mi-temps (simulation)',retired:'Retrait du travail rémunéré, sans pension automatique'}[e.mode])+'.');
 const loads=new Map(n.family.filter(q=>q.stats&&living(q)).map(q=>[q.id,timeUse(n,q)]));
 settleAutonomy(n,echoes);settleHome(n,echoes,narrativePay);const equipmentUsed=equipment(n,p);if(equipmentUsed.time)echoes.push('Équipement du foyer · '+equipmentUsed.time+' points de temps domestique libérés.');
 if(contextTime(state,p))echoes.push('Contexte · crue de Paris, temps de déplacement supplémentaire : '+contextTime(state,p)+' points.');
 dailyRhythm(n,p,echoes,loads.get(p.id));settleHousing(n,echoes);settleOrder(n,echoes);settleCare(n,echoes);settleFood(n,echoes);settleTravel(n,echoes);settleInfo(n,echoes);settleLeisure(n,echoes);settleClothes(n,echoes);settleVisit(n,echoes);settleFamilyEvent(n,echoes);settleRecovery(n,echoes);settleActuality(n,echoes,(target,delta)=>applyToPerson(n,target,delta));sync(n);
 const desires=settleDesires(state,n,delta=>applyToPerson(n,p,delta),echoes);
 payDebts(n,echoes);
 progressChildren(n);
 let nextActor=null;
 if(choice.familyAction==='widow')settleDeath(n,partnerOf(n,p),echoes);
 if(choice.familyAction==='death'){nextActor=successorCandidates(n,p).find(q=>q.id===successorId)??successorCandidates(n,p)[0];settleDeath(n,p,echoes,nextActor.id);echoes.push('Le récit se poursuit avec '+nextActor.name+'.');}
 if(!preview&&!['death','widow'].includes(choice.familyAction)){
  const incident=riskEvent(state);
  const loss=incident?.kind==='fatal'?null:circleDraw(state);
  if(loss){
   const relative=person(n,loss.id);
   if(relative)settleDeath(n,relative,echoes,undefined,true);
   recordLoss(state,n,loss.owner,loss.id,echoes,applyToPerson);
  }else if(incident){
   const target=person(n,incident.personId);
   n.risks.history.push(incident);
   echoes.push('Aléa · '+riskLabels[incident.kind]+' · '+target.name+'.');
   if(incident.kind==='fatal'){
    if(target.id===p.id){
     nextActor=successorCandidates(n,p)[0];
     if(!nextActor)throw Error('Continuité de la lignée impossible.');
     settleDeath(n,target,echoes,nextActor.id,true);
     echoes.push('Le récit se poursuit avec '+nextActor.name+'.');
    }else{
     settleDeath(n,target,echoes,undefined,true);
     if(!n.circle)applyToPerson(n,p,{bienetre:-18,energie:-5});
    }
   }else{
    const severe=incident.severity==='grave';
    if(target.stats)applyToPerson(n,target,{sante:severe?-24:-10,energie:severe?-20:-8,bienetre:severe?-10:-4,...(livingRhythm(n)&&year-target.birthYear>=6?{savoir:severe?-5:-2,habilete:severe?-4:-1}:{})});
    if(target.id!==p.id)applyToPerson(n,p,{energie:severe?-10:-4,bienetre:severe?-9:-3});
    echoes.push(severe?'Une épreuve grave demande du repos et perturbe les activités.':'L’incident pèse sur le quotidien.');
   }
  }else{
   const setback=annualSetback(state);
   if(setback){
    const changes=applyMemory(p,setback.delta);
    const detail=Object.entries(changes).filter(([,v])=>v).map(([k,v])=>labels[k]+' '+v).join(' · ');
    echoes.push('Revers · '+setback.title+' · '+p.name+'. '+setback.story+(detail?' '+detail+'.':''));
   }
  }
 }
 if(!preview){
  const sibling=siblingProposal(n);
  if(sibling&&!n.family.some(q=>q.birthYear===sibling.birthYear&&sibling.parents.every(id=>q.parents.includes(id)))){
   n.family.push(enrich({...sibling,role:'Enfant',demographic:true,stats:newborn(),track:'enfance',war:null}));
   echoes.push('Naissance familiale · '+sibling.name+'.');
  }
 }
 if(n.circle){
  const deceased=n.family.find(q=>q.deathYear===year);
  if(deceased&&n.circle.events.at(-1)?.year!==year)recordLoss(state,n,actorId,deceased.id,echoes,applyToPerson);
  const rite=n.circle.events.find(e=>e.year===year-1)?.rite;
  if(rite)echoes.push('Hommage familial · '+(rite.cost?formatMoney(rite.cost)+' versés.':'avec le soutien des proches.'));
 }
 if(fuelStock(n))echoes.push('Combustible · le lot de '+fuelStock(n).kind+' a servi pendant l’année.');
 finishMoves(n,residencePlans,echoes);
 if(n.lineage)for(const g of n.lineage.gifts.filter(e=>e.year===year&&e.kind==='gift'))echoes.push('Solidarité · '+homeTitle(n,g.from)+' → '+homeTitle(n,g.to)+' · '+formatMoney(g.amount)+'.');
 if(monetary(n))echoes.push('Caisse familiale · variation annuelle '+formatMoney(n.treasury.cash-state.treasury.cash)+' · solde '+formatMoney(n.treasury.cash)+'.');
 n.journal.push({year,...(traces.length?{traces}:{}),...(desires?{desires}:{}),...(choice.tendency?{tendency:choice.tendency}:{}),...(n.lineage?{foyer:homeKey(n)}:{}),title:event.title,choice:choice.label,reply:choice.reply,actorId,actorName,echoes,changes:Object.fromEntries(keys.map(k=>[k,n.stats[k]-before[k]]))});
 n.year++;
 if(n.year<=lastYear(n))for(const member of n.family){
  if(!member.stats||!living(member))continue;
  const job=occupation(n,member.id).work;
  if(job?.finish===n.year)echoes.push(n.year+' · '+member.name+' termine sa formation et exerce le métier suivant — '+jobName(job.job,member.sex)+'.');
 }
 for(const q of n.family)if(q.stats&&living(q)&&q.career==='enfance'&&personAge(n,q)>=schoolEnd(n.year))q.career='inconnu';
 if(n.year===1914)beginWar(n);
 if(n.year===1919)for(const p of n.family)if(p.war==='mobilise')p.war='retour-attendu';
 n.ended=n.year===lastYear(n)+1;
 if(nextActor)n.actorId=nextActor.id;
 focusHouse(n);
 return sync(n);
}
export function chooseMail(s,year,actorId,targetId,action){
 if(year!==s.year||actorId!==s.actorId)throw Error('Cette décision familiale est périmée.');
 const choice=mailOptions(s,targetId).find(c=>c.id===action);
 if(!choice)throw Error('Cette décision familiale est indisponible.');
 const n=structuredClone(s);
 apply(n,choice.delta);saveStats(n);
 n.mail??=[];n.mail.push({year,actorId,targetId,action,changes:Object.fromEntries(Object.keys(choice.delta).map(k=>[k,n.stats[k]-s.stats[k]]))});
 return n;
}
export function supportEducation(state,year,actorId,targetId,action){
 if(state.year!==year||state.actorId!==actorId)throw Error('Décision éducative périmée.');
 const option=educationOptions(state,targetId).find(o=>o.id===action&&o.available);
 if(!option)throw Error('Accompagnement indisponible cette année.');
 const n=structuredClone(state),target=person(n,targetId),before={...target.stats};
 adjustFunds(n,-option.cost);applyToPerson(n,target,option.delta);
 n.education??=[];n.education.push({kind:'support',year,actorId,targetId,action,jobId:option.jobId,cost:option.cost,changes:Object.fromEntries(Object.keys(option.delta).map(k=>[k,target.stats[k]-before[k]]))});
 return n;
}
export function setAspiration(state,year,actorId,targetId,value){
 if(state.year!==year||state.actorId!==actorId||!aspirations.includes(value)||!goalAvailable(state,targetId))throw Error('Projet indisponible cette année.');
 const n=structuredClone(state);if(actorId===targetId)delete activePerson(n).careerSector;
 n.education??=[];n.education.push({kind:'goal',year,actorId,targetId,value});return n;
}
export function resolveCareerEvent(state,year,actorId,eventId,choiceIndex){
 const event=careerEventFor(state);
 if(state.year!==year||state.actorId!==actorId||!event||event.id!==eventId)throw Error('Événement professionnel indisponible ou déjà joué.');
 const choice=choiceIndex===null?null:Number.isInteger(choiceIndex)?event.choices[choiceIndex]:undefined;
 if(choiceIndex!==null&&!careerChoiceAvailable(state,choice))throw Error('Choix professionnel indisponible.');
 const n=structuredClone(state),p=activePerson(n),before={...n.stats},work=occupation(n).work;
 n.careerEvents??={seed:sideSeed(state),entries:[]};
 if(choice){p.cash-=choice.cost;apply(n,choice.delta);saveStats(n)}
 n.careerEvents.entries.push({year,actorId,eventId,choice:choiceIndex,jobId:work.jobId,startYear:work.year,cost:choice?.cost??0,changes:Object.fromEntries(personal.map(k=>[k,n.stats[k]-before[k]]))});
 return n;
}
export function resolvePersonalEvent(state,year,actorId,eventId,choiceIndex){
 const event=personalEventFor(state);
 if(state.year!==year||state.actorId!==actorId||!event||event.id!==eventId)throw Error('Épisode personnel indisponible ou déjà joué');
 const choice=choiceIndex===null?null:Number.isInteger(choiceIndex)?event.choices[choiceIndex]:undefined;
 if(choiceIndex!==null&&!personalChoiceAvailable(state,choice))throw Error('Choix personnel indisponible');
 const n=structuredClone(state),before={...n.stats};
 n.sideStory??={seed:sideSeed(state),entries:[]};
 if(choice){apply(n,choice.delta);saveStats(n)}
 const entry={year,actorId,eventId,choice:choiceIndex,changes:Object.fromEntries(keys.map(k=>[k,n.stats[k]-before[k]]))};n.sideStory.entries.push(entry);registerPersonal(n,entry);
 return n;
}
export function switchPerson(s,personId){
 if(s.actorId===personId)return s;
 const p=person(s,personId);if(!canPlay(s,p))throw Error("Ce personnage n'est pas jouable");
 if(s.lineage&&familyKey(s,p)!==homeKey(s)&&hasDraft(s))throw Error('Termine ou annule les projets du foyer avant de suivre un autre foyer.');
 const n=structuredClone(s);n.actorId=personId;focusHouse(n);return sync(n);
}
export function canTransfer(s,o,p){return !!o&&living(activePerson(s))&&o.ownerId===s.actorId&&living(p)&&p.parents.includes(s.actorId)&&personAge(s,p)>=6}
export function transferObject(s,objectId,toId){
 const n=structuredClone(s),o=n.objects.find(o=>o.id===objectId),p=person(n,toId);
 if(!canTransfer(n,o,p))throw Error("Transmission indisponible");
 const transfer={year:n.year,from:o.ownerId,to:toId,kind:'don'};o.transfers.push(transfer);o.ownerId=toId;
 if(n.lineage&&o.purchase&&familyKey(n,p)!==homeKey(n)&&
   !(validateLeisure(n)&&validateTravel(n)&&validateCare(n)&&validateInfo(n)&&validateClothes(n)))
  throw Error('Cet objet est prévu pour une activité. Termine ou annule cette activité avant de le transmettre.');
 if(!n.ended)registerTransmission(n,o,transfer);return n;
}
export function validate(s){try{return validateV3(s)}catch{return false}}
function validateV3(s){
 if(s&&(!validateTreasury(s)||!validateBalance(s)||!validateLivingRhythm(s)||!validateSocial(s)||!validateCareerLife(s)))return false;
 if(s&&Object.hasOwn(s,'economyFrom')&&(!Number.isInteger(s.economyFrom)||s.economyFrom<1884||s.economyFrom>Math.min(s.year,1945)))return false;
 if(!s||s.schema!==3||!str(s.id,120)||!s.id||!str(s.name,40)||!s.name.trim()||!['f','m'].includes(s.sex)||!['paris','village'].includes(s.region)||!['modeste','aise'].includes(s.wealth))return false;
 if(Object.hasOwn(s,'chapter1940')&&(s.chapter1940!==true||s.year<1940))return false;
 if(!Number.isInteger(s.year)||s.year<START||s.year>lastYear(s)+1||s.ended!==(s.year===lastYear(s)+1)||!s.stats||!keys.every(k=>bounded(s.stats[k]))||!tracks.includes(s.track))return false;
 if(!Array.isArray(s.family)||s.family.length<3||s.family.length>20+s.family.filter(p=>(p.additional===true||p.demographic===true)).length+(s.love?.filter(e=>e.action==='marry').length??0))return false;
 const ids=new Set(s.family.map(f=>f?.id));if(ids.size!==s.family.length||!['p0','p1','p2'].every(k=>ids.has(k)))return false;
 for(const p of s.family){
  if(!p||!str(p.id,100)||!str(p.name,40)||!p.name.trim()||!['f','m'].includes(p.sex)||!['Mère','Père','Fondateur','Conjoint','Enfant'].includes(p.role)||!Array.isArray(p.parents)||new Set(p.parents).size!==p.parents.length||!p.parents.every(k=>ids.has(k)&&k!==p.id)||![null,'mobilise','retour-attendu','demobilise'].includes(p.war)||!Object.hasOwn(careers,p.career)||!money(p.cash)||!money(p.debt))return false;
  if((Object.hasOwn(p,'givenName')||Object.hasOwn(p,'surname'))&&(typeof p.givenName!=='string'||typeof p.surname!=='string'||makeIdentity(p.givenName,p.surname).name!==p.name))return false;
  if(p.birthYear!==null&&(!Number.isInteger(p.birthYear)||p.birthYear<START||p.birthYear>s.year))return false;
  if(p.deathYear!==null&&p.birthYear===null&&(!Number.isInteger(p.deathYear)||p.deathYear>=s.year||!s.circle?.events.some(e=>e.id===p.id&&e.year===p.deathYear)))return false;
  if(p.deathYear!==null&&p.birthYear!==null&&((![1933,1938].includes(p.deathYear)&&!s.risks?.history?.some(e=>e.kind==='fatal'&&e.personId===p.id&&e.year===p.deathYear))||p.deathYear>=s.year||p.birthYear===null||p.deathYear<p.birthYear))return false;
  if(p.stats!==null&&(!p.stats||!personal.every(k=>bounded(p.stats[k]))||!tracks.includes(p.track)))return false;
  if(p.stats===null&&p.track!==null)return false;
  if(p.partnerId!==null){const q=person(s,p.partnerId);if(!q||p.id===q.id||(q.partnerId!==p.id&&!(p.role==='Conjoint'&&Number.isInteger(p.unionEnd)))||p.sex===q.sex||((p.role==='Conjoint')===(q.role==='Conjoint')))return false}
  if(p.id==='p0'&&(p.role!=='Fondateur'||p.birthYear!==START||p.parents.join(',')!=='p1,p2'||!p.stats))return false;
  if(['p1','p2'].includes(p.id)&&(p.role!==(p.id==='p1'?'Mère':'Père')||p.birthYear!==null||p.parents.length||p.stats!==null||p.partnerId!==null||p.cash||p.debt))return false;
  if(!['p0','p1','p2'].includes(p.id)){
   if(p.role==='Conjoint'){
    const q=person(s,p.partnerId);
    if(!q?.stats||p.parents.length||p.stats!==null||p.birthYear===null||!Number.isInteger(p.joinedYear)||p.joinedYear>Math.min(s.year,lastYear(s))||p.joinedYear-p.birthYear<21||p.joinedYear-q.birthYear<21)return false;
    if(!p.id.startsWith('coeur-')&&(![1907,1930,1934].includes(p.joinedYear)||p.joinedYear>=s.year))return false;
    if(p.id==='spouse'&&(q.id!=='p0'||p.joinedYear!==1907||p.birthYear!==1885))return false;
    if(!p.id.startsWith('coeur-')&&p.id!=='spouse'&&p.id!=='spouse-'+q.id+'-'+p.joinedYear)return false;
   }else if(p.role==='Enfant'){
    if(!p.stats||p.birthYear===null||p.parents.length!==2)return false;
    if(p.demographic===true){if(!validSibling(s,p))return false;}else{
    const par=person(s,p.parents[0]),partner=person(s,p.parents[1]);
    if(!par?.stats||partner?.role!=='Conjoint'||partner.partnerId!==par.id||partner.joinedYear>=p.birthYear||partner.unionEnd<p.birthYear)return false;
    if(p.additional===true){
     const j=s.journal[p.birthYear-1-START];
     if(j?.choice!=='Agrandir la famille'||j.actorId!==par.id||p.birthYear-(par.sex==='f'?par:partner).birthYear>45)return false;
    }else if(![1909,1912,1933,1936].includes(p.birthYear))return false;
    const expected=par.id==='p0'&&p.birthYear<=1918?'child-'+p.birthYear:'child-'+par.id+'-'+p.birthYear;
    if(p.id!==expected)return false;
    }
   }else return false;
  }
  for(const pid of p.parents){const par=person(s,pid);if(!par)return false;if(par.birthYear!==null&&(p.birthYear===null||p.birthYear-par.birthYear<21||(par.deathYear!==null&&p.birthYear>par.deathYear+1)))return false}
  if(Object.hasOwn(p,'demographic')&&(p.role!=='Enfant'||p.demographic!==true))return false;
  if(Object.hasOwn(p,'additional')&&(p.role!=='Enfant'||p.additional!==true))return false;
 }
 for(const p of s.family){
  const visit=(f,seen)=>{if(!f||seen.has(f.id))return false;return f.parents.every(k=>visit(person(s,k),new Set([...seen,f.id])))};
  if(!visit(p,new Set()))return false;
 }
 const a=activePerson(s);if(!canPlay(s,a)||s.age!==personAge(s,a)||s.name!==a.name||s.sex!==a.sex||s.track!==a.track||!personal.every(k=>a.stats[k]===s.stats[k]))return false;
 const aliveOn=(p,year)=>p?.birthYear!==null&&p.birthYear<=year&&(p.deathYear===null||p.deathYear>=year);
 if(!Array.isArray(s.journal)||s.journal.length!==s.year-START||!s.journal.every((j,i)=>{const p=person(s,j?.actorId);return j&&validateDesires(s,j)&&(!Object.hasOwn(j,'tendency')||(s.lineage&&j.year>=s.lineage.from&&validTendency(j.tendency)))&&p?.stats&&j.year===START+i&&aliveOn(p,j.year)&&(p.id==='p0'||j.year-p.birthYear>=6)&&j.actorName===p.name&&str(j.title)&&str(j.choice)&&str(j.reply)&&Array.isArray(j.echoes)&&j.echoes.every(x=>str(x))&&j.changes&&keys.every(k=>Number.isInteger(j.changes[k])&&Math.abs(j.changes[k])<=100)}))return false;
 if(!validateLineage(s,validateHome)||!validateActuality(s))return false;
 if(Object.hasOwn(s,'sideStory')){
  const side=s.sideStory;
  if(!side||!str(side.seed,300)||!side.seed||!Array.isArray(side.entries)||side.entries.length>62)return false;
  let previous=START-1;const seen=new Set();
  for(const entry of side.entries){
   if(!entry||!Number.isInteger(entry.year)||entry.year<=previous||entry.year>Math.min(s.year,lastYear(s)))return false;
   const p=person(s,entry.actorId),event=personalEventById(entry.eventId);
   if(!p?.stats||!aliveOn(p,entry.year)||!event||seen.has(event.id)||!fitsYear(event,entry.year-p.birthYear,entry.year,s.region)||(p.id!=='p0'&&entry.year-p.birthYear<6))return false;
   if(entry.choice!==null&&(!Number.isInteger(entry.choice)||!event.choices[entry.choice]))return false;
   const delta=entry.choice===null?{}:event.choices[entry.choice].delta;
   if(!entry.changes||Object.keys(entry.changes).length!==keys.length||!keys.every(k=>{const v=entry.changes[k],d=delta[k]??0;return Number.isInteger(v)&&v>=Math.min(d,0)&&v<=Math.max(d,0)}))return false;
   previous=entry.year;seen.add(event.id);
  }
 }
 if(!validateRisks(s)||!validateRecovery(s)||!validateLove(s)||!validateVisits(s)||!validateRelations(s))return false;
 if(!Array.isArray(s.pending)||s.pending.length>62||!s.pending.every(p=>p&&living(person(s,p.actorId))&&person(s,p.actorId)?.stats&&Number.isInteger(p.year)&&p.year>=s.year&&p.year<=lastYear(s)&&str(p.text)&&p.delta&&Object.entries(p.delta).every(([k,v])=>keys.includes(k)&&Number.isInteger(v)&&Math.abs(v)<=100)))return false;
 if(!Array.isArray(s.objects)||s.objects.length>63+(s.circle?2:0)+maxPurchases||new Set(s.objects.map(o=>o?.id)).size!==s.objects.length)return false;
 for(const o of s.objects){
  if(!o||!str(o.id,80)||!Number.isInteger(o.year)||o.year<START||o.year>=s.year||!str(o.label)||!ids.has(o.originId)||!ids.has(o.ownerId)||!Array.isArray(o.transfers)||o.transfers.length>10)return false;
  let owner=o.originId,year=o.year;
  const origin=person(s,owner);if(!origin?.stats||!aliveOn(origin,o.year))return false;
  for(const t of o.transfers){const p=person(s,t?.to),from=person(s,owner);if(!t||t.from!==owner||!p?.stats||!p.parents.includes(owner)||!Number.isInteger(t.year)||t.year<year||t.year>s.year||!aliveOn(p,t.year)||!aliveOn(from,t.year)||!['don','heritage'].includes(t.kind))return false;
   if(t.kind==='don'&&t.year-p.birthYear<6)return false;
   if(t.kind==='heritage'&&from.deathYear!==t.year)return false;
   owner=t.to;year=t.year;
  }
  if(owner!==o.ownerId)return false;
 }
 if(!Array.isArray(s.assets)||s.assets.length>62||new Set(s.assets.map(a=>a?.id)).size!==s.assets.length)return false;
 for(const a of s.assets){
  if(!a||!str(a.id,80)||!str(a.label)||!money(a.value)||!a.value||!Number.isInteger(a.year)||a.year<1919||a.year>=s.year||!a.shares||typeof a.shares!=='object'||Array.isArray(a.shares))return false;
  const entries=Object.entries(a.shares);
  if(!entries.length||!entries.every(([k,v])=>ids.has(k)&&Number.isInteger(v)&&v>0&&v<=10000&&person(s,k).birthYear!==null)||entries.reduce((sum,[,v])=>sum+v,0)!==10000)return false;
 }
 if(!Array.isArray(s.successions)||new Set(s.successions.map(r=>r?.personId)).size!==s.successions.length||s.successions.length!==s.family.filter(p=>p.deathYear!==null).length)return false;
 for(const r of s.successions){
  const p=person(s,r?.personId);
  if(!p||r.id!=='succ-'+p.id||p.deathYear!==r.year||!['settled','pending'].includes(r.status)||!str(r.reason)||!money(r.cash)||!money(r.debt)||!money(r.paidDebt)||!Array.isArray(r.holdings)||!Array.isArray(r.objects)||!Array.isArray(r.heirs))return false;
  // Legacy successions have no recorded handover. New ones must refer to a
  // playable survivor at the year of death, not a future child or the deceased.
  if(Object.hasOwn(r,'successorId')){
   const q=person(s,r.successorId),j=s.journal[r.year-START];
   if(!q?.stats||q.id===p.id||q.birthYear===null||q.birthYear>r.year-6||(q.deathYear!==null&&q.deathYear<=r.year)||j?.actorId!==p.id||r.year!==1938&&!s.risks?.history?.some(e=>e.kind==='fatal'&&e.personId===p.id&&e.year===r.year)||!j.echoes.includes('Le récit se poursuit avec '+q.name+'.'))return false;
  }
  if(new Set(r.holdings.map(h=>h?.assetId)).size!==r.holdings.length||!r.holdings.every(h=>h&&s.assets.some(a=>a.id===h.assetId)&&Number.isInteger(h.share)&&h.share>0&&h.share<=10000))return false;
  if(new Set(r.objects).size!==r.objects.length||!r.objects.every(k=>s.objects.some(o=>o.id===k)))return false;
  if(r.status==='pending'){
   if(r.heirs.length||r.paidDebt||p.cash!==r.cash||p.debt!==r.debt)return false;
   if(!r.holdings.every(h=>s.assets.find(a=>a.id===h.assetId).shares[p.id]===h.share)||!r.objects.every(k=>s.objects.find(o=>o.id===k).ownerId===p.id))return false;
  }else{
   if(p.cash||p.debt||s.assets.some(a=>Object.hasOwn(a.shares,p.id))||s.objects.some(o=>o.ownerId===p.id)||r.paidDebt!==r.debt||r.cash<r.debt||!r.heirs.length||new Set(r.heirs.map(h=>h?.personId)).size!==r.heirs.length)return false;
   const kids=childrenOf(s,p).filter(k=>k.birthYear<=r.year&&(k.deathYear===null||k.deathYear>=r.year));
   if(kids.length!==r.heirs.length||!r.heirs.every(h=>h&&kids.some(k=>k.id===h.personId)&&money(h.cash)&&h.cash===(r.cash-r.debt)/r.heirs.length))return false;
   if(!r.objects.every(k=>s.objects.find(o=>o.id===k).transfers.some(t=>t.kind==='heritage'&&t.from===p.id&&t.year===r.year)))return false;
  }
 }
 if(!validateCircle(s)||!validateMail(s))return false;
 const archive=s.objects.find(o=>o.id==='courrier-1945'),story=mailState(s);
 if(Boolean(archive)!==Boolean(s.ended&&s.chapter1940&&story.sent.length))return false;
 if(archive&&(archive.year!==1945||archive.originId!==((story.a.deathYear??Infinity)<1945?s.journal.at(-1).actorId:story.a.id)||archive.label!=='Lettres de '+story.a.name+' et '+story.b.name))return false;
 return validInbox(s)&&validTraces(s)&&validFinances(s)&&validTrade(s)&&validateSpecialties(s)&&validateChronicles(s)&&validateAutonomy(s)&&validateLifeStages(s)&&validateFamilyEvents(s)&&validateClothes(s)&&validateInfo(s)&&validateTravel(s)&&validateCare(s)&&validateFood(s)&&validateLeisure(s)&&validateMarket(s)&&validateHousing(s)&&validateHome(s)&&validateLongStory(s)&&validateVocations(s)&&validateCareerEvents(s)&&validateProfessional(s)&&validateEducation(s)&&validateLifeGoals(s);
}
export function importRun(existing,raw){if(raw.length>750000)throw Error("Fichier trop volumineux");const s=migrate(JSON.parse(raw));const n=structuredClone(s);n.id=id();return [...existing,n];}
export function exportBackup(runs){return {format:'vivre-histoire-backup',version:1,runs:structuredClone(runs)}}
export function importBackup(existing,raw){
 if(raw.length>10000000)throw Error("Sauvegarde trop volumineuse");
 const data=JSON.parse(raw);
 if(data?.format!=='vivre-histoire-backup')return importRun(existing,raw);
 if(data.version!==1||!Array.isArray(data.runs)||!data.runs.length||data.runs.length>50)throw Error("Sauvegarde globale incompatible ou vide");
 const migrated=data.runs.map(r=>migrate(r)); // validation atomique avant tout ajout
 return [...existing,...migrated.map(r=>({...structuredClone(r),id:id()}))];
}
