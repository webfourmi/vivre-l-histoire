import {lastYear} from './calendrier.mjs';

export const autonomySources=[
 ['Conseil économique et social · Histoire de l’assistance publique','https://www.vie-publique.fr/files/rapport/pdf/004001427.pdf#page=56'],
 ['Médiathèques de Strasbourg · Hôpital et Charité','https://www.mediatheques.strasbourg.eu/Default/doc/RADIOFRANCE/2024C36128S0323/hopital-et-charite-une-histoire-bien-ordonnee?_lg=fr-FR'],
 ['Sécurité sociale · Les grandes dates','https://www.securite-sociale.fr/la-secu-cest-quoi/histoire/les-grandes-dates']
];
const who=(s,id)=>s.family.find(p=>p.id===id);
const alive=(p,y)=>!!p&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y);
const present=p=>!!p&&p.deathYear===null;
const busy=(p,y)=>p.war!==null&&y>=1914&&y<=1918;
const cap=n=>Math.max(0,Math.min(100,n));
const age=(p,y)=>y-p.birthYear;
const adult=(p,y)=>alive(p,y)&&!!p.stats&&age(p,y)>=18&&!busy(p,y);
const elder=(p,y)=>alive(p,y)&&age(p,y)>=55;
const descendant=(s,a,b)=>a.parents.includes(b.id)||a.parents.some(id=>who(s,id)?.parents.includes(b.id));
const union=(a,b,y)=>{
 const q=a.role==='Conjoint'?a:b.role==='Conjoint'?b:null,other=q===a?b:a;
 return !!q&&q.partnerId===other.id&&q.joinedYear<=y&&(q.unionEnd??Infinity)>=y;
};
const linked=(s,a,b,y)=>descendant(s,a,b)||descendant(s,b,a)||union(a,b,y);
const options=[
 {id:'tasks',label:'Prendre le relais pour les courses et les tâches ménagères',story:'Un proche prend en charge les courses, le linge ou le portage des affaires. Le quotidien devient un peu moins fatigant.',time:8,fatigue:3,delta:{energie:4,bienetre:2}},
 {id:'room',label:'Réorganiser la pièce et les affaires du quotidien',story:'Les objets usuels sont rapprochés, la pièce est rangée et les petites tâches sont mieux réparties. Aucun achat ni aménagement structurel n’est supposé.',time:6,fatigue:2,delta:{energie:2,bienetre:5}},
 {id:'papers',label:'Aider pour les démarches auprès de la commune',story:'Le proche accompagne les démarches pour se renseigner sur les secours ou les services existants. Aucun droit ni remboursement n’est promis.',since:1893,time:4,fatigue:2,delta:{savoir:3,bienetre:2}},
 {id:'organize',label:'Répartir mes tâches et préserver mon énergie',story:'La personne réorganise ses journées à son rythme et réserve du temps pour les moments de calme.',self:true,time:5,fatigue:0,delta:{energie:3,bienetre:2}}
];
const lookup=id=>options.find(o=>o.id===id);
function eligible(s,e,y){
 if(!e)return false;
 const a=who(s,e.actorId),h=who(s,e.helperId),t=who(s,e.targetId),o=lookup(e.id);
 if(!o||!adult(a,y)||!adult(h,y)||!elder(t,y)||y<(o.since??1884)||busy(t,y))return false;
 if(a.id!==h.id&&a.id!==t.id)return false;
 if(o.self)return h===t&&a===h;
 return h!==t&&linked(s,h,t,y);
}
function available(s,e){
 if(!eligible(s,e,s.year))return false;
 const h=who(s,e.helperId),t=who(s,e.targetId);
 if(h!==t&&!descendant(s,h,t)&&!descendant(s,t,h)&&[h,t].some(p=>p.role==='Conjoint'&&p.unionEnd!==undefined))return false;
 return [e.actorId,e.helperId,e.targetId].every(id=>present(who(s,id)))&&who(s,e.helperId).stats.energie>=lookup(e.id).fatigue;
}
export function autonomyProfile(p,y){
 if(!elder(p,y))return null;
 const stats=p.stats;
 const level=!stats?'unknown':Math.min(stats.sante,stats.energie)<35?'support':Math.min(stats.sante,stats.energie)<65?'occasional':'steady';
 return {id:p.id,name:p.name,age:age(p,y),level,label:{unknown:'Jauges non renseignées',support:'Soutien à organiser',occasional:'Aide ponctuelle à envisager',steady:'Quotidien autonome dans le jeu'}[level],health:stats?.sante??null,energy:stats?.energie??null};
}
export function autonomy(s){
 const year=Math.min(s.year,lastYear(s));
 const people=s.family.filter(p=>present(p)&&elder(p,year)).map(p=>autonomyProfile(p,year));
 const offers=[];
 if(!s.ended){
  for(const t of people)for(const h of s.family.filter(p=>present(p)&&adult(p,year))){
   for(const o of options){
    const e={year,actorId:s.actorId,helperId:h.id,targetId:t.id,id:o.id};
    if(eligible(s,e,year))offers.push({...o,...e,helper:h.name,target:t.name,blocked:!available(s,e)});
   }
  }
 }
 const describe=e=>({...lookup(e.id),...e,helper:who(s,e.helperId).name,target:who(s,e.targetId).name});
 return {year,people,offers,plan:s.autonomy?.plan?describe(s.autonomy.plan):null,history:(s.autonomy?.history??[]).map(describe)};
}
export function planAutonomy(s,year,actorId,id,helperId=actorId,targetId=actorId){
 if(s.ended||s.year!==year||s.actorId!==actorId||!adult(who(s,actorId),year))throw Error('Choix d’aide indisponible.');
 const e={year,actorId,helperId,targetId,id};
 if(id===null?!s.autonomy?.plan:!available(s,e))throw Error('Choix d’aide indisponible.');
 const n=structuredClone(s);n.autonomy??={plan:null,history:[]};
 n.autonomy.plan=id===null?null:e;return n;
}
export function assistanceTime(s,id){
 const e=s.autonomy?.plan??s.autonomy?.history.findLast(r=>r.year===s.year);
 return e?.helperId===id&&(s.autonomy?.plan===null||available(s,e))?lookup(e.id).time:0;
}
export function settleAutonomy(s,echoes){
 const e=s.autonomy?.plan;if(!e)return;
 s.autonomy.plan=null;
 const o=lookup(e.id);
 if(!available(s,e)){echoes.push('Autonomie · aide reportée, sans coût ni fatigue.');return;}
 const h=who(s,e.helperId),t=who(s,e.targetId),before=t.stats?Object.fromEntries(Object.keys(o.delta).map(k=>[k,t.stats[k]])):null;
 const helperEnergy=h===t?null:{before:h.stats.energie,after:h.stats.energie-o.fatigue};
 if(helperEnergy)h.stats.energie=helperEnergy.after;
 const after=before?Object.fromEntries(Object.entries(before).map(([k,v])=>[k,cap(v+o.delta[k])])):null;
 if(after)Object.assign(t.stats,after);
 s.autonomy.history.push({...e,before,after,helperEnergy});
 // Household time accounting is shared with the existing planning system.
 s.home??={plans:[],years:[]};
 echoes.push('Autonomie · '+h.name+' · '+o.label+(h===t?'':' · pour '+t.name)+'. '+o.story);
}
export function validateAutonomy(s){
 if(!Object.hasOwn(s,'autonomy'))return true;
 const h=s.autonomy,year=Math.min(s.year,lastYear(s));
 if(!h||!Array.isArray(h.history)||h.history.length>62)return false;
 const bounded=v=>Number.isInteger(v)&&v>=0&&v<=100;
 let previous=1883;
 for(const e of h.history){
  if(!e||!Number.isInteger(e.year)||e.year<=previous||e.year>=s.year||e.year>year||!eligible(s,e,e.year))return false;
  const o=lookup(e.id),t=who(s,e.targetId);
  if(e.helperId===e.targetId){if(e.helperEnergy!==null)return false;}
  else if(!e.helperEnergy||!bounded(e.helperEnergy.before)||e.helperEnergy.before<o.fatigue||e.helperEnergy.after!==e.helperEnergy.before-o.fatigue)return false;
  if(!t.stats){if(e.before!==null||e.after!==null)return false;}
  else {
   const ks=Object.keys(o.delta);
   if(!e.before||!e.after||Object.keys(e.before).length!==ks.length||Object.keys(e.after).length!==ks.length||ks.some(k=>!bounded(e.before[k])||e.after[k]!==cap(e.before[k]+o.delta[k])))return false;
  }
  previous=e.year;
 }
 const e=h.plan;
 return e===null||(!s.ended&&e?.year===s.year&&eligible(s,e,s.year)&&[e.actorId,e.helperId,e.targetId].every(id=>present(who(s,id))));
}
