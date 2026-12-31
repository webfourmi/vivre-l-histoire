import {socialRules,bondGain} from './social-rules.mjs';
import {historicalPalette} from './portraits-historiques.mjs';
import {neighbourActions,reputation,localReason,serviceLabel,serviceStory} from './entraide.mjs';
import {acquaintances} from './habitants.mjs';
import {lastYear} from './calendrier.mjs';
import {registerRelationship} from './long-story.mjs';
import {generateIdentity,seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';

// Fictional, bounded social simulation. Individual affinity is distinct from the existing global Liens index.
const slots=Object.freeze([
 {id:'npc:friend',age:6,role:'Camarade',base:45},
 {id:'npc:neighbor',age:14,role:'Voisinage',base:40},
 {id:'npc:acquaintance',age:21,role:'Connaissance',base:35},
 {id:'npc:work',age:14,role:'Collègue',base:40}
]);
export const relationActions=Object.freeze([
 Object.freeze({id:'news',label:'Échanger des nouvelles',reply:'Un échange de nouvelles entretient le lien.',delta:8,min:0}),
 Object.freeze({id:'trust',label:'Confier une préoccupation',reply:'La confiance grandit grâce à cette conversation.',delta:12,min:45}),
 Object.freeze({id:'distance',label:'Prendre ses distances',reply:'Le lien se refroidit ; chacun reprend ses occupations.',delta:-16,min:0})
]);
export const coupleActions=Object.freeze([
 {id:'couple-time',label:'Passer un moment à deux',reply:'Un moment partagé renforce la complicité.',delta:10,min:0,couple:true},
 {id:'couple-project',label:'Parler des projets du couple',reply:'Vous échangez sur votre avenir commun.',delta:12,min:45,couple:true},
 {id:'couple-reconcile',label:'Apaiser une tension',reply:'Vous prenez le temps de vous écouter.',delta:15,min:0,max:59,couple:true}
]);
const isCouple=t=>t?.role==='Conjoint'||t?.role==='Conjointe';
const isParent=t=>t?.role==='Mère'||t?.role==='Père';
const parentActions=[
 ['hug',0,5,'Faire un câlin','Un moment tendre rassure.',6],['play-parent',0,5,'Jouer avec son parent','Le jeu laisse un souvenir heureux.',7],['tantrum',0,5,'Faire un caprice','Le parent se fatigue et perd patience.',-6],['story-parent',0,5,'Écouter une histoire','Une histoire partagée crée de la complicité.',6],
 ['school-talk',6,10,'Raconter sa journée d’école','Le parent découvre les petites joies de la journée.',8],['homework-help',6,10,'Demander de l’aide pour comprendre','Le parent prend le temps d’expliquer.',7],['sulk',6,10,'Bouder après une remarque','Le dialogue devient difficile.',-7],['small-gift',6,10,'Fabriquer un petit cadeau','Le geste touche le parent.',9],
 ['future-talk',11,15,'Parler de son avenir','Le parent écoute ses aspirations.',9],['help-home',11,15,'Aider aux tâches du foyer','L’effort contribue à la confiance.',7],['argue-rule',11,15,'Contester une règle familiale','Le ton monte et laisse une tension.',-9],['share-friend',11,15,'Présenter un camarade','Le parent apprend à connaître son entourage.',6],
 ['independence',16,20,'Négocier davantage d’autonomie','Chacun expose ses attentes.',8],['career-parent',16,20,'Discuter de son orientation','Le parent entend ses projets.',9],['defy',16,20,'Refuser sèchement un conseil','La conversation tourne au désaccord.',-10],['take-duty',16,20,'Assumer une responsabilité familiale','Le parent apprécie cette maturité.',8],
 ['adult-visit',21,49,'Prendre le temps de rendre visite','Une visite entretient la proximité.',8],['share-life',21,49,'Partager ses projets de vie','Le parent se sent associé à son avenir.',9],['dismiss',21,49,'Écarter un avis avec froideur','Le parent se sent rejeté.',-10],['help-parents',21,49,'Proposer une aide concrète','Le soutien renforce la solidarité.',8],
 ['care-parent',50,100,'Veiller au confort de son parent','Le parent apprécie cette présence.',9],['memories-parent',50,100,'Évoquer des souvenirs de famille','Les souvenirs rapprochent les générations.',8],['neglect',50,100,'Repousser une demande de soutien','Le parent ressent une forme d’abandon.',-12],['family-story',50,100,'Transmettre une histoire familiale','Le passé trouve une nouvelle place.',7]
].map(([id,lo,hi,label,reply,delta])=>({id,lo,hi,label,reply,delta,min:0,parent:true}));
const parentEligible=(t,s,y,age,a)=>isParent(t)&&socialRules(s,y)&&a.parent&&age>=a.lo&&age<=a.hi;
export function actionsFor(t,s){
 if(s&&socialRules(s)&&isParent(t)){
  const a=parentActions.filter(a=>parentEligible(t,s,s.year,s.age,a));
  const pos=a.filter(a=>a.delta>0),negative=a.find(a=>a.delta<0);
  // Two of the three positive choices rotate annually; the negative choice remains available.
  return [pos[s.year%pos.length],pos[(s.year+1)%pos.length],negative].filter(Boolean);
 }
 if(s&&s.age<6&&socialRules(s))return [];
 return [...(isCouple(t)?coupleActions:[]),...relationActions,...(s&&socialRules(s)?conflicts:[])];
}
const conflicts=[{id:'disagree',label:'Exprimer un désaccord sans ménagement',reply:'Les mots blessent et la conversation s’interrompt.',delta:-9,min:0},{id:'break-promise',label:'Ne pas tenir une promesse',reply:'La déception laisse une trace dans votre relation.',delta:-12,min:35}];
const actions=new Map([...relationActions,...coupleActions,...neighbourActions,...conflicts,...parentActions].map(a=>[a.id,a]));
const get=(s,id)=>s.family.find(p=>p.id===id);
const clamp=n=>Math.max(0,Math.min(100,n));
export const relationSeed=s=>s.relations?.seed??sideSeed(s);
export function affinityLabel(score,family=false){
 if(score>=80)return family?'Lien très fort':'Amitié solide';
 if(score>=60)return family?'Lien chaleureux':'Amitié naissante';
 if(score>=40)return 'Entente';
 if(score>=20)return 'Distance';
 return family?'Lien tendu':'Rivalité';
}
function roleOf(p,q,year){
 if(p.parents.includes(q.id))return q.sex==='f'?'Mère':'Père';
 if(q.parents.includes(p.id))return q.sex==='f'?'Fille':'Fils';
 if(p.partnerId===q.id||(q.partnerId===p.id&&q.unionEnd>=year))return q.sex==='f'?'Conjointe':'Conjoint';
 if(p.parents.some(id=>q.parents.includes(id)))return q.sex==='f'?'Sœur':'Frère';
 return null;
}
function existsOn(p,year){
 return (p.birthYear===null||p.birthYear<year||p.id==='p0'&&p.birthYear===year)&&(p.joinedYear===undefined||p.joinedYear<=year);
}
function currentSlot(s,actorId,slot,year){
 let id=slot.id;
 for(const e of s.circle?.events??[]){
  if(e.year>=year)break;
  if(e.owner===actorId&&e.id===id){
   if(slot.id==='npc:friend')return null;
   id=slot.id+':'+(e.year+1);
  }
 }
 return id;
}
function targetAt(s,actorId,targetId,year,seed=relationSeed(s)){
 const p=get(s,actorId);if(!p?.stats||p.birthYear===null||p.birthYear>year||p.deathYear!==null&&p.deathYear<year)return null;
 const q=get(s,targetId);
 if(q&&q.id!==p.id&&existsOn(q,year)){
  const role=roleOf(p,q,year);if(!role)return null;
  const base=q.role==='Conjoint'?70:60;
  return {id:q.id,key:[p.id,q.id].sort().join('|'),name:q.name,role,base,family:true,dead:q.deathYear!==null&&q.deathYear<year};
 }
 if(typeof targetId==='string'&&targetId.startsWith('local:'))return acquaintances(s,actorId,year).get(targetId)??null;
 const slot=slots.find(x=>x.id===targetId||targetId?.startsWith(x.id+':'));
 if(!slot||currentSlot(s,actorId,slot,year)!==targetId||year-p.birthYear<slot.age)return null;
 if(slot.id==='npc:work'&&(!s.circle||year<s.circle.from||!s.professional?.entries.some(e=>e.actorId===actorId&&e.year<year&&e.amount>0)))return null;
 const rng=seededRandom(seed+'|relations|'+actorId+'|'+targetId);
 const sex=rng()<.5?'f':'m',birth=Math.max(1800,Math.min(1939,p.birthYear+Math.floor(rng()*5)-2));
 const identity=generateIdentity(sex,birth,s.region,rng);
 // Separate stream keeps all existing identities and names unchanged.
 const palette=historicalPalette(s.region,Math.max(1884,p.birthYear+6),seed+'|faces|'+actorId);
 const offset=Math.floor(seededRandom(seed+'|faces|'+actorId)()*palette.length);
 const face=palette[(offset+slots.indexOf(slot))%palette.length];
 return {id:targetId,sex,birthYear:birth,face,key:actorId+'|'+targetId,name:identity.name,role:slot.id==='npc:friend'?(year-p.birthYear<14?'Camarade':'Connaissance d’enfance'):slot.role,base:slot.base,family:false,dead:false};
}
function pairMatches(target,entry){
 return target.family?[entry.actorId,entry.targetId].sort().join('|')===target.key:entry.actorId+'|'+entry.targetId===target.key;
}
function scoreAt(s,target,year,entries,inbox=[]){
 const initial=ordinaryScore(s,target,year,entries);
 if(!inbox.length||target.visits)return initial;
 const since=entries.findLast(e=>e.year<=year&&pairMatches(target,e))?.year??1883;
 // Les réponses de cette année prennent effet au prochain tour, après les échanges ordinaires.
 return inbox.reduce((score,e)=>e.year>=since&&e.year<year&&e.bond&&pairMatches(target,e)?clamp(score+e.bond):score,initial);
}
function ordinaryScore(s,target,year,entries){
 const last=entries.findLast(e=>e.year<=year&&pairMatches(target,e));
 if(target.visits){
  // Visits settle after the social action of the same year.
  let score=last?.after??target.base,since=last?.year??target.visits[0].year;
  function drift(to){
   const change=3*Math.floor((to-since)/4);
   score+=Math.sign(target.base-score)*Math.min(change,Math.abs(target.base-score));
  }
  for(const visit of target.visits){
   if(visit.year<since)continue;
   drift(visit.year);
   score=clamp(score+bondGain(s,visit.year,score,visit.action===1?10:5));since=visit.year;
  }
  drift(year);return score;
 }
 if(!last)return target.base;
 if(target.family){
  const elapsed=socialRules(s,year)?Math.max(0,year-Math.max(last.year,s.socialFrom)):0;
  return last.after>target.base?Math.max(target.base,last.after-Math.floor(elapsed/4)):last.after;
 }
 // Contact outside the family slowly returns toward its initial familiarity if left unattended.
 const drift=Math.floor((year-last.year)/4)*3;
 return last.after>target.base?Math.max(target.base,last.after-drift):Math.min(target.base,last.after+drift);
}
export function relationTargets(s,actorId=s.actorId){
 const year=Math.min(s.year,lastYear(s)),p=get(s,actorId);if(!p?.stats)return [];
 const entries=s.relations?.entries??[];
 return [...s.family.map(q=>q.id),...slots.map(x=>currentSlot(s,actorId,x,year)).filter(Boolean)]
 .filter(id=>!get(s,id)?.unionEnd).map(id=>targetAt(s,actorId,id,year)).filter(Boolean)
 .concat([...acquaintances(s,actorId,year).values()])
 .map(t=>({...t,score:scoreAt(s,t,year,entries,s.inbox),last:entries.findLast(e=>pairMatches(t,e))??null}));
}
export function localStanding(s,actor=s.actorId){
 return reputation(s.relations?.entries??[],actor);
}
export function localOptions(s,t){
 if(!t.visits)return [];
 const standing=localStanding(s);
 return neighbourActions.filter(a=>a.id==='peace'?t.score<20:t.score>=20).map(a=>{
  const reason=(get(s,s.actorId).war==='mobilise'?'Indisponible pendant la mobilisation.':'')||localReason(s.relations?.entries??[],s.actorId,s.year,t,a,t.score)||
   (s.stats.energie+a.energy<0?'Énergie insuffisante.':a.energy>0&&s.stats.energie===100?'Ton énergie est déjà au maximum.':'');
  return {...a,label:serviceLabel(t,a),reason,scoreAfter:clamp(t.score+bondGain(s,s.year,t.score,a.delta)),
   energyAfter:clamp(s.stats.energie+a.energy),standingAfter:clamp(standing+a.standing)};
 });
}
const limitFor=level=>level>=80?3:level>=60?2:1;
export function relationQuota(s){
 const records=(s.relations?.entries??[]).filter(e=>e.year===s.year);
 const level=records.find(e=>e.quotaLevel!==undefined)?.quotaLevel??s.stats.liens;
 const limit=limitFor(level),family=records.filter(e=>!!get(s,e.targetId)).length,local=records.length-family;
 return {level,limit,family,local,familyLeft:Math.max(0,limit-family),localLeft:Math.max(0,limit-local)};
}
export function relationAvailable(s,target,action){
 return !s.ended&&(s.age>=6||action?.parent&&socialRules(s))&&!!target&&!target.dead&&!!action&&target.score>=action.min&&(action.local||actionsFor(target,s).some(a=>a.id===action.id))&&
  (!action.couple||isCouple(target))&&(action.max===undefined||target.score<=action.max)&&
  (!action.local||localOptions(s,target).some(o=>o.id===action.id&&!o.reason))&&
  (target.family?relationQuota(s).familyLeft:relationQuota(s).localLeft)>0&&
  !s.relations?.entries.some(e=>e.year===s.year&&pairMatches(target,e));
}
export function resolveRelation(s,year,actorId,targetId,actionId){
 const action=actions.get(actionId),target=relationTargets(s).find(t=>t.id===targetId);
 if(s.year!==year||s.actorId!==actorId||!relationAvailable(s,target,action))throw Error('Interaction relationnelle indisponible ou déjà jouée');
 const n=structuredClone(s);n.relations??={seed:relationSeed(s),entries:[]};
 n.relations.multiFrom??=year;
 const entry={year,actorId,targetId,actionId,quotaLevel:relationQuota(s).level,before:target.score,after:clamp(target.score+bondGain(s,year,target.score,action.delta))};
 if(action.local){
  const beforeEnergy=n.stats.energie;
  n.stats.energie=get(n,actorId).stats.energie=clamp(beforeEnergy+action.energy);
  entry.energyBefore=beforeEnergy;
  entry.energyAfter=n.stats.energie;
 }
 n.relations.entries.push(entry);registerRelationship(n,entry);
 return n;
}
export function relationRecordText(s,entry){
 const target=targetAt(s,entry.actorId,entry.targetId,entry.year),action=actions.get(entry.actionId);
 const label=serviceLabel(target,action),reply=action.local?serviceStory(target,entry):action.reply;
 return {actor:get(s,entry.actorId).name,target:target.name,label,reply};
}
export function validateRelations(s){
 if(!Object.hasOwn(s,'relations'))return true;
 const r=s.relations;
 if(!r||typeof r.seed!=='string'||!r.seed||r.seed.length>300||!Array.isArray(r.entries)||r.entries.length>(r.multiFrom===undefined?62:372))return false;
 if(r.multiFrom!==undefined&&(!Number.isInteger(r.multiFrom)||r.multiFrom<1884||r.multiFrom>s.year||!r.entries.some(e=>e?.year===r.multiFrom&&e.quotaLevel!==undefined)))return false;
 let previous=1883;const checked=[];
 for(const e of r.entries){
  if(!e||!Number.isInteger(e.year)||e.year<previous||e.year>Math.min(s.year,lastYear(s)))return false;
  const p=get(s,e.actorId),target=targetAt(s,e.actorId,e.targetId,e.year,r.seed),action=actions.get(e.actionId);
  if(!p?.stats||!target||target.dead||!action||(e.year-p.birthYear<6&&!parentEligible(target,s,e.year,e.year-p.birthYear,action))||(action.parent&&!parentEligible(target,s,e.year,e.year-p.birthYear,action))||action.couple&&!isCouple(target)||conflicts.includes(action)&&!socialRules(s,e.year))return false;
  const same=checked.filter(x=>x.year===e.year);
  if(e.quotaLevel===undefined){
   if(same.length||r.multiFrom!==undefined&&e.year>r.multiFrom||action.couple)return false;
  }else{
   if(r.multiFrom===undefined||e.year<r.multiFrom||!Number.isInteger(e.quotaLevel)||e.quotaLevel<0||e.quotaLevel>100)return false;
   if(same.some(x=>x.quotaLevel!==undefined&&x.quotaLevel!==e.quotaLevel)||same.some(x=>pairMatches(target,x)))return false;
   if(same.filter(x=>!!get(s,x.targetId)===target.family).length>=limitFor(e.quotaLevel))return false;
  }
  const before=scoreAt(s,target,e.year,checked,s.inbox);
  if(e.before!==before||before<action.min||action.max!==undefined&&before>action.max||e.after!==clamp(before+bondGain(s,e.year,before,action.delta)))return false;
  if(action.local){
   if(e.year>=1914&&e.year<=1918&&p.sex==='m'&&1914-p.birthYear>=20&&1914-p.birthYear<=40)return false;
   if(localReason(checked,e.actorId,e.year,target,action,before))return false;
   if(!Number.isInteger(e.energyBefore)||e.energyBefore<0||e.energyBefore>100||
     e.energyBefore+action.energy<0||action.energy>0&&e.energyBefore===100||
     e.energyAfter!==clamp(e.energyBefore+action.energy))return false;
  }else if(Object.hasOwn(e,'energyBefore')||Object.hasOwn(e,'energyAfter'))return false;
  checked.push(e);previous=e.year;
 }
 return true;
}

export function contactAt(s,actorId,targetId,year){
 const target=targetAt(s,actorId,targetId,year);
 if(!target)return null;
 return target.family?get(s,targetId):target;
}
