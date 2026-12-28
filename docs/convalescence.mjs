import {statAfter} from './equilibre.mjs';

// Fictional, annualised trade-offs. No medical recommendation, statutory
// benefit or historical incidence/duration is inferred from these parameters.
export const recoveryModes={
 adapt:'Reprise progressive',
 rest:'Repos prolongé',
 keep:'Maintenir davantage l’activité'
};
export const recoverySource=['Sécurité sociale · Les grandes dates (assurances sociales 1928–1930)','https://www.securite-sociale.fr/la-secu-cest-quoi/histoire/les-grandes-dates'];
const aliveAt=(p,y)=>p&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y)&&(p.role!=='Conjoint'||p.joinedYear<y&&(p.unionEnd??Infinity)>=y);
const get=(s,id)=>s.family.find(p=>p.id===id);
const origin=(s,id,y)=>{
 if(y<(s.recovery?.from??s.year)||y>1945||!aliveAt(get(s,id),y))return null;
 const candidates=(s.risks?.history??[]).filter(e=>e.personId===id&&e.severity!=='fatal'&&e.year<y&&y-e.year<=(e.kind==='tb'?2:1));
 // The most recent incident governs; a lingering episode is never added twice.
 return candidates.at(-1)??null;
};
const modeAt=(s,id,y)=>s.recovery?.history.find(e=>e.year===y&&e.personId===id)?.mode??(y===s.year?s.recovery?.plans.find(e=>e.personId===id)?.mode:undefined)??'adapt';
function effects(s,p,e,y,mode){
 const prolonged=y-e.year===2,grave=e.severity==='grave'&&!prolonged;
 const table=grave?{
  adapt:[75,18,{sante:5,energie:-7,bienetre:0}],
  rest:[45,28,{sante:12,energie:5,bienetre:3}],
  keep:[90,10,{sante:-3,energie:-13,bienetre:-4}]
 }:{
  adapt:[90,8,{sante:4,energie:-3,bienetre:0}],
  rest:[75,16,{sante:7,energie:5,bienetre:2}],
  keep:[100,4,{sante:0,energie:-7,bienetre:-2}]
 };
 const [percent,time,delta]=table[mode];
 return {personId:p.id,name:p.name,sourceYear:e.year,kind:e.kind,grave,prolonged,mode,percent,time,delta,
  seasons:grave?['Hiver','Printemps']:['Hiver'],options:p.birthYear<=y-18?Object.keys(recoveryModes):['adapt','rest']};
}
export function recoveryStatus(s,id=s.actorId,year=s.year,mode){
 const p=get(s,id),e=origin(s,id,year);
 if(!e)return null;
 return effects(s,p,e,year,mode??modeAt(s,id,year));
}
export function recoveryMembers(s,year=s.year){
 if(s.ended&&year===s.year)return [];
 return s.family.map(p=>recoveryStatus(s,p.id,year)).filter(Boolean);
}
export const recoveryPercent=(s,id,year=s.year)=>recoveryStatus(s,id,year)?.percent??100;
export const recoveryPay=(s,id,pay,year=s.year)=>Math.round(pay*recoveryPercent(s,id,year)/100);
export function initializeRecovery(s){
 // A legacy save first acquires this feature in its current playing year.
 // Historical payroll before that point must keep its old values.
 if(s.risks&&!s.recovery&&!s.ended)s.recovery={from:s.year,plans:[],history:[]};
 return s;
}
export function planRecovery(s,year,personId,mode){
 if(s.ended||year!==s.year||!recoveryStatus(s,personId)?.options.includes(mode))throw Error('Convalescence indisponible.');
 const n=initializeRecovery(structuredClone(s));
 n.recovery.plans=n.recovery.plans.filter(e=>e.personId!==personId);
 if(mode!=='adapt')n.recovery.plans.push({personId,mode});
 return n;
}
export function recoveryTime(s,p){
 const own=recoveryStatus(s,p.id)?.time??0;
 const relative=recoveryMembers(s).filter(q=>q.personId!==p.id&&(p.partnerId===q.personId||get(s,q.personId)?.parents.includes(p.id)&&s.year-get(s,q.personId).birthYear<18));
 const help=Math.min(24,relative.reduce((n,q)=>n+(q.grave?10:5)+(q.mode==='rest'?4:0),0));
 return own+help;
}
export function recoveryText(r){
 return 'Convalescence · '+r.name+' · '+recoveryModes[r.mode]+'.';
}
export function settleRecovery(s,echoes){
 if(!s.recovery)return;
 for(const r of recoveryMembers(s)){
  const p=get(s,r.personId);
  if(p.stats)for(const [k,v] of Object.entries(r.delta))p.stats[k]=statAfter(s,k,p.stats[k],v);
  s.recovery.history.push({year:s.year,personId:p.id,sourceYear:r.sourceYear,mode:r.mode});
  echoes.push(recoveryText(r));
 }
 s.recovery.plans=[];
}
export function validateRecovery(s){
 if(!Object.hasOwn(s,'recovery'))return true;
 const h=s.recovery;
 if(!s.risks||!h||!Number.isInteger(h.from)||h.from<s.risks.from||h.from>Math.min(s.year,1945)||!Array.isArray(h.plans)||!Array.isArray(h.history)||h.history.length>124||s.ended&&h.plans.length)return false;
 const seen=new Set();
 for(const e of h.plans){
  const r=e&&recoveryStatus(s,e.personId);
  if(!r||seen.has(e.personId)||e.mode==='adapt'||!r.options.includes(e.mode))return false;
  seen.add(e.personId);
 }
 let i=0;
 for(let y=h.from;y<s.year;y++)for(const p of s.family){
  const source=origin(s,p.id,y);if(!source)continue;
  const e=h.history[i++];
  if(!e||e.personId!==p.id||e.year!==y||e.sourceYear!==source.year)return false;
  const r=effects(s,p,source,y,e.mode);
  if(!r.options.includes(e.mode)||!s.journal[y-1884]?.echoes.includes(recoveryText(r)))return false;
 }
 return i===h.history.length;
}
