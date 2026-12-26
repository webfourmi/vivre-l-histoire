import {events,childEvent} from './content.mjs';
export const START=1884, LAST=1918, END=LAST+1;
export const labels={sante:"Santé",energie:"Énergie",bienetre:"Bien-être",reserve:"Réserves du foyer",savoir:"Instruction",habilete:"Savoir-faire",liens:"Relations",reputation:"Réputation"};
const keys=Object.keys(labels), personal=keys.filter(k=>k!=='reserve'), clamp=x=>Math.max(0,Math.min(100,x));
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const str=(v,max=1000)=>typeof v==='string'&&v.length<=max;
const bounded=(v)=>Number.isInteger(v)&&v>=0&&v<=100;
const tracks=['enfance','etudes','atelier','foyer'];
function personStats(s){return Object.fromEntries(personal.map(k=>[k,s[k]]))}
const newborn=()=>({sante:65,energie:65,bienetre:55,savoir:0,habilete:0,liens:35,reputation:0});
function founder(s){return s.family.find(f=>f.id==='p0')}
export function activePerson(s){return s.family.find(f=>f.id===s.actorId)}
export function personAge(s,p){return p.birthYear===null?null:s.year-p.birthYear}
function children(s){return s.family.filter(f=>f.parents.includes('p0'))}
function partner(s){return s.family.find(f=>f.role==='Conjoint')}
function sync(s){const p=activePerson(s);s.name=p.name;s.sex=p.sex;s.age=personAge(s,p);s.track=p.track;s.stats={...p.stats,reserve:s.stats.reserve};return s}
function saveStats(s){const p=activePerson(s);p.stats=personStats(s.stats);p.track=s.track}
function initialFamily(name,sex,stats,track,old=[]){
 return [{id:'p1',name:old[0]?.name||'Jeanne',role:'Mère',birthYear:null,sex:'f',parents:[],stats:null,track:null,war:null},{id:'p2',name:old[1]?.name||'Émile',role:'Père',birthYear:null,sex:'m',parents:[],stats:null,track:null,war:null},{id:'p0',name,role:'Fondateur',birthYear:START,sex,parents:['p1','p2'],stats:personStats(stats),track,war:null}];
}
export function create(name,sex,region,wealth){
 if(typeof name!=='string'||!name.trim()||name.trim().length>40||!['f','m'].includes(sex)||!['paris','village'].includes(region)||!['modeste','aise'].includes(wealth))throw Error("Identité invalide");
 const stats={...newborn(),liens:40,reserve:wealth==='modeste'?25:65};
 return {schema:2,id:id(),name:name.trim(),sex,region,wealth,year:START,age:0,ended:false,stats,journal:[],pending:[],objects:[],track:'enfance',actorId:'p0',family:initialFamily(name.trim(),sex,stats,'enfance')};
}
export function migrate(s){
 if(s?.schema===2){if(!validate(s))throw Error("Sauvegarde incompatible ou incomplète");return s}
 if(!validateV1(s))throw Error("Sauvegarde incompatible ou incomplète");
 const n=structuredClone(s);
 n.schema=2;n.actorId='p0';n.ended=false;n.family=initialFamily(s.name,s.sex,s.stats,s.track,s.family);
 n.journal=n.journal.map(j=>({...j,actorId:'p0',actorName:s.name}));
 n.pending=n.pending.map(p=>({...p,actorId:'p0'}));
 n.objects=n.objects.map((o,i)=>({...o,id:'legacy-'+i,ownerId:'p0',originId:'p0',transfers:[]}));
 if(!validate(n))throw Error("Migration de sauvegarde impossible");
 return n;
}
export function currentEvent(s){
 if(s.ended)return null;
 const e=s.actorId==='p0'?events[s.year-START]:childEvent(s.year,s.age);
 if(!e)return null;
 if(s.actorId==='p0'&&activePerson(s).war==='mobilise'&&s.year>=1914){
  const prefix="Dans cette trajectoire fictive, tu es mobilisé. Les décisions concernent les liens, les souvenirs et les ressources des proches, pas les opérations militaires. ";
  return {...e,paris:prefix+e.paris,village:prefix+e.village};
 }
 return e;
}
export function available(state,choice){
 return !!choice&&(!choice.requires||(choice.requires==='partner'&&!!partner(state))||(choice.requires==='child'&&children(state).length>0))&&Object.entries(choice.min||{}).every(([k,v])=>state.stats[k]>=v);
}
function apply(state,delta){for(const [k,v] of Object.entries(delta))if(keys.includes(k))state.stats[k]=clamp(state.stats[k]+v)}
function applyToPerson(state,p,delta){
 if(!p?.stats)return;
 for(const [k,v] of Object.entries(delta)){if(k==='reserve')state.stats.reserve=clamp(state.stats.reserve+v);else if(personal.includes(k))p.stats[k]=clamp(p.stats[k]+v)}
 if(p.id===state.actorId)sync(state);
}
function addObject(s,label){s.objects.push({id:'o-'+s.year+'-'+s.objects.length,year:s.year,label,originId:s.actorId,ownerId:s.actorId,transfers:[]})}
function progressChildren(s){
 for(const p of children(s))if(p.id!==s.actorId&&p.birthYear<=s.year){
  const age=s.year-p.birthYear;
  if(age>=6&&age<=13)p.stats.savoir=clamp(p.stats.savoir+3);
  if(age>=1)p.stats.liens=clamp(p.stats.liens+1);
 }
}
function beginWar(s){
 for(const p of s.family)if(p.sex==='m'&&p.birthYear!==null&&s.year-p.birthYear>=20&&s.year-p.birthYear<=40){
  // Trajectoire fictive, pas une décision administrative ou un calcul juridique.
  p.war='mobilise';
 }

}
export function choose(state,year,index){
 if(state.ended||state.year!==year||!Number.isInteger(index))throw Error("Tour déjà joué ou indisponible");
 const event=currentEvent(state),choice=event?.choices[index];
 if(!available(state,choice))throw Error("Choix indisponible");
 const n=structuredClone(state),echoes=[],before={...n.stats};
 for(const p of n.pending.filter(p=>p.year===year)){
  applyToPerson(n,n.family.find(f=>f.id===p.actorId),p.delta);
  echoes.push((p.actorId===n.actorId?'':n.family.find(f=>f.id===p.actorId).name+' : ')+p.text);
 }
 n.pending=n.pending.filter(p=>p.year>year);
 if(year===1914&&n.family.some(p=>p.war==='mobilise')){apply(n,{reserve:-5});echoes.push('Dans cette trajectoire fictive, la mobilisation d’un proche perturbe les ressources du foyer.')}
 apply(n,choice.delta);
 if(choice.later)n.pending.push({...structuredClone(choice.later),actorId:n.actorId});
 if(choice.object)addObject(n,choice.object);
 if(choice.track)n.track=choice.track;
 if(choice.familyAction==='partner'&&!partner(n)){
  n.family.push({id:'spouse',name:n.sex==='f'?'Henri':'Lucie',role:'Conjoint',birthYear:1885,sex:n.sex==='f'?'m':'f',parents:[],stats:null,track:null,war:null,joinedYear:year});
 }
 if(choice.familyAction==='child'&&partner(n)){
  const first=children(n).length===0;
  n.family.push({id:'child-'+(year+1),name:first?'Jeanne':'Paul',role:'Enfant',birthYear:year+1,sex:first?'f':'m',parents:['p0','spouse'],stats:newborn(),track:'enfance',war:null});
 }
 if(choice.familyAction==='teach'){
  for(const p of children(n).filter(p=>p.birthYear<=year)){
   const age=year-p.birthYear;
   const k=n.stats.savoir>=n.stats.habilete?'savoir':'habilete';
   p.stats[k]=clamp(p.stats[k]+(age<6?3:6));
   echoes.push(p.name+" apprend un geste ou une notion avec toi, à son niveau.");
  }
 }
 saveStats(n);progressChildren(n);
 n.journal.push({year,title:event.title,choice:choice.label,reply:choice.reply,actorId:n.actorId,actorName:n.name,echoes,changes:Object.fromEntries(keys.map(k=>[k,n.stats[k]-before[k]]))});
 n.year++;
 if(n.year===1914)beginWar(n);
 if(n.year===END)for(const p of n.family)if(p.war==='mobilise')p.war='retour-attendu';
 n.ended=n.year===END;
 return sync(n);
}
export function canPlay(s,p){return !!p?.stats&&p.birthYear!==null&&(p.id==='p0'||personAge(s,p)>=6)}
export function switchPerson(s,personId){
 if(s.actorId===personId)return s;
 const p=s.family.find(f=>f.id===personId);
 if(!canPlay(s,p))throw Error("Ce personnage n'est pas encore jouable");
 const n=structuredClone(s);n.actorId=personId;return sync(n);
}
export function canTransfer(s,o,p){return !!o&&o.ownerId===s.actorId&&p?.parents.includes(s.actorId)&&personAge(s,p)>=6}
export function transferObject(s,objectId,toId){
 const n=structuredClone(s),o=n.objects.find(o=>o.id===objectId),p=n.family.find(f=>f.id===toId);
 if(!canTransfer(n,o,p))throw Error("Transmission indisponible");
 o.transfers.push({year:n.year,from:o.ownerId,to:toId});o.ownerId=toId;return n;
}
function validateV1(s){
 if(!s||s.schema!==1||typeof s.id!=='string'||s.id.length>120||typeof s.name!=='string'||!s.name.trim()||s.name.length>40||!['f','m'].includes(s.sex)||!['paris','village'].includes(s.region)||!['modeste','aise'].includes(s.wealth))return false;
 if(!Number.isInteger(s.age)||s.age<0||s.age>22||s.year!==1884+s.age||s.ended!==(s.age===22))return false;
 if(!s.stats||!keys.every(k=>Number.isInteger(s.stats[k])&&s.stats[k]>=0&&s.stats[k]<=100)||!Array.isArray(s.journal)||s.journal.length!==s.age)return false;
 const str=(v,max=1000)=>typeof v==='string'&&v.length<=max;
 if(!s.journal.every((j,i)=>j&&j.year===1884+i&&str(j.title)&&str(j.choice)&&str(j.reply)&&Array.isArray(j.echoes)&&j.echoes.every(x=>str(x))&&j.changes&&keys.every(k=>Number.isInteger(j.changes[k])&&Math.abs(j.changes[k])<=100)))return false;
 if(!Array.isArray(s.pending)||s.pending.length>22||!s.pending.every(p=>p&&Number.isInteger(p.year)&&p.year>=s.year&&p.year<=1905&&str(p.text)&&p.delta&&Object.entries(p.delta).every(([k,v])=>keys.includes(k)&&Number.isInteger(v)&&Math.abs(v)<=100)))return false;
 if(!Array.isArray(s.objects)||s.objects.length>22||!s.objects.every(o=>o&&Number.isInteger(o.year)&&o.year>=1884&&o.year<s.year&&str(o.label)))return false;
 if(!['enfance','etudes','atelier','foyer'].includes(s.track)||!Array.isArray(s.family)||s.family.length!==3||!s.family.every(f=>f&&str(f.id,40)&&str(f.name,40)&&str(f.role,40)))return false;
 return true;
}

export function validate(s){try{return validateV2(s)}catch{return false}}
function validateV2(s){
 if(!s||s.schema!==2||!str(s.id,120)||!s.id||!str(s.name,40)||!s.name.trim()||!['f','m'].includes(s.sex)||!['paris','village'].includes(s.region)||!['modeste','aise'].includes(s.wealth))return false;
 if(!Number.isInteger(s.year)||s.year<START||s.year>END||s.ended!==(s.year===END)||!s.stats||!keys.every(k=>bounded(s.stats[k]))||!tracks.includes(s.track))return false;
 if(!Array.isArray(s.family)||s.family.length<3||s.family.length>6)return false;
 const ids=new Set(s.family.map(f=>f?.id));if(ids.size!==s.family.length||!['p0','p1','p2'].every(k=>ids.has(k)))return false;
 for(const p of s.family){
  if(!p||!str(p.id,40)||!str(p.name,40)||!p.name.trim()||!['f','m'].includes(p.sex)||!['Mère','Père','Fondateur','Conjoint','Enfant'].includes(p.role)||!Array.isArray(p.parents)||new Set(p.parents).size!==p.parents.length||!p.parents.every(k=>ids.has(k)&&k!==p.id)||![null,'mobilise','retour-attendu'].includes(p.war))return false;
  if(p.birthYear!==null&&(!Number.isInteger(p.birthYear)||p.birthYear<START||p.birthYear>s.year))return false;
  if(p.stats!==null&&(!p.stats||!personal.every(k=>bounded(p.stats[k]))||!tracks.includes(p.track)))return false;
  if(p.stats===null&&p.track!==null)return false;
  for(const pid of p.parents){const par=s.family.find(f=>f.id===pid);if(par.birthYear!==null&&(p.birthYear===null||p.birthYear-par.birthYear<16))return false}
  const visit=(f,seen)=>{if(seen.has(f.id))return false;return f.parents.every(k=>visit(s.family.find(x=>x.id===k),new Set([...seen,f.id])))};
  if(!visit(p,new Set()))return false;
  if(p.id==='p0'&&(p.role!=='Fondateur'||p.birthYear!==START||p.parents.join(',')!=='p1,p2'||!p.stats))return false;
  if(['p1','p2'].includes(p.id)&&(p.role!==(p.id==='p1'?'Mère':'Père')||p.birthYear!==null||p.parents.length||p.stats!==null))return false;
  if(p.id==='spouse'&&(p.role!=='Conjoint'||p.birthYear!==1885||p.parents.length||p.stats!==null||p.joinedYear!==1907||s.year<1908||p.sex===founder(s).sex))return false;
  if(!['p0','p1','p2','spouse'].includes(p.id)&&(p.role!=='Enfant'||![1909,1912].includes(p.birthYear)||p.id!=='child-'+p.birthYear||p.parents.join(',')!=='p0,spouse'||!p.stats||!ids.has('spouse')))return false;
 }
 const a=activePerson(s);if(!canPlay(s,a)||s.age!==personAge(s,a)||s.name!==a.name||s.sex!==a.sex||s.track!==a.track||!personal.every(k=>a.stats[k]===s.stats[k]))return false;
 if(!Array.isArray(s.journal)||s.journal.length!==s.year-START||!s.journal.every((j,i)=>{const p=s.family.find(f=>f.id===j?.actorId);return j&&p?.stats&&j.year===START+i&&p.birthYear<=j.year&&(p.id==='p0'||j.year-p.birthYear>=6)&&j.actorName===p.name&&str(j.title)&&str(j.choice)&&str(j.reply)&&Array.isArray(j.echoes)&&j.echoes.every(x=>str(x))&&j.changes&&keys.every(k=>Number.isInteger(j.changes[k])&&Math.abs(j.changes[k])<=100)}))return false;
 if(!Array.isArray(s.pending)||s.pending.length>35||!s.pending.every(p=>p&&ids.has(p.actorId)&&s.family.find(f=>f.id===p.actorId)?.stats&&Number.isInteger(p.year)&&p.year>=s.year&&p.year<=LAST&&str(p.text)&&p.delta&&Object.entries(p.delta).every(([k,v])=>keys.includes(k)&&Number.isInteger(v)&&Math.abs(v)<=100)))return false;
 if(!Array.isArray(s.objects)||s.objects.length>35||new Set(s.objects.map(o=>o?.id)).size!==s.objects.length)return false;
 for(const o of s.objects){
  if(!o||!str(o.id,80)||!Number.isInteger(o.year)||o.year<START||o.year>=s.year||!str(o.label)||!ids.has(o.originId)||!ids.has(o.ownerId)||!Array.isArray(o.transfers)||o.transfers.length>6)return false;
  let owner=o.originId,year=o.year;
  const origin=s.family.find(f=>f.id===owner);if(!origin?.stats||origin.birthYear>o.year)return false;
  for(const t of o.transfers){const p=s.family.find(f=>f.id===t?.to);if(!t||t.from!==owner||!p?.stats||!p.parents.includes(owner)||!Number.isInteger(t.year)||t.year<year||t.year>s.year||t.year-p.birthYear<6)return false;owner=t.to;year=t.year;}
  if(owner!==o.ownerId)return false;
 }
 return true;
}
export function importRun(existing,raw){if(raw.length>150000)throw Error("Fichier trop volumineux");const s=migrate(JSON.parse(raw));const n=structuredClone(s);n.id=id();return [...existing,n];}
