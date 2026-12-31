// Activation prospective: no historical receipts or existing scores are rewritten.
export const livingRhythm=s=>Number.isInteger(s.lifeFrom)&&s.year>=s.lifeFrom;
export const enableLivingRhythm=s=>s.ended||Number.isInteger(s.lifeFrom)?s:{...s,lifeFrom:s.year};
export const validateLivingRhythm=s=>!Object.hasOwn(s,'lifeFrom')||Number.isInteger(s.lifeFrom)&&s.lifeFrom>=1884&&s.lifeFrom<=Math.min(s.year,1945);
// Fictional game tuning, never a rewrite of a player's previous life.
export const balanced=(s,year=s.year)=>Number.isInteger(s.balanceFrom)&&year>=s.balanceFrom;
export function enableBalance(s){
 if(s.ended||Object.hasOwn(s,'balanceFrom'))throw Error('Ce réglage est indisponible.');
 return {...structuredClone(s),balanceFrom:s.year};
}
export function validateBalance(s){
 return !Object.hasOwn(s,'balanceFrom')||Number.isInteger(s.balanceFrom)&&s.balanceFrom>=1884&&s.balanceFrom<=Math.min(s.year,1945);
}
// Diminishing returns preserve learned skills and do not slow recovery or monetary gains.
const lasting=new Set(['savoir','habilete','reputation']);
export function effectiveGain(s,key,value,delta){
 if(delta>0&&livingRhythm(s)&&['savoir','habilete','bienetre'].includes(key)){
  // Early learning remains accessible; advanced expertise and sustained happiness take time.
  const rate=key==='bienetre'?(value>=85?.20:value>=70?.35:value>=50?.55:.85):(value>=90?.15:value>=75?.30:value>=55?.45:value>=35?.65:.85);
  return value>=85?Math.floor(delta*rate):Math.max(1,Math.floor(delta*rate));
 }
 if(!balanced(s)||delta<=0||!lasting.has(key))return delta;
 const rate=value>=90?.25:value>=75?.5:value>=50?.75:1;
 return Math.max(1,Math.floor(delta*rate));
}
export function statAfter(s,key,value,delta){
 return Math.max(0,Math.min(100,value+effectiveGain(s,key,value,delta)));
}
// Game rules, not medical or historical measures. Capacity is sampled before
// annual decisions and stored with payroll to keep older receipts valid.
export function vitalityPercent(s,p){
 if(!balanced(s)||!p?.stats)return 100;
 const v=Math.min(p.stats.sante,p.stats.energie);
 return v<10?40:v<25?70:v<40?85:100;
}
export function dailyRhythm(s,person,echoes,load=null){
 if((!balanced(s)&&!livingRhythm(s))||!person?.stats||s.year-person.birthYear<6)return;
 const age=s.year-person.birthYear,free=load?.free??65;
 // Ordinary sleep/rest is part of every year, no paid activity required.
 const recovery=Math.round(Math.max(0,free)*.12)+(person.stats.energie<35?6:2);
 const effort=age<14?3:age>=55?5:4;
 const changes={energie:recovery-effort,bienetre:person.stats.bienetre<35?1:livingRhythm(s)&&person.stats.bienetre>=60?-3:-1,liens:-1};
 if(person.stats.sante<65&&free>=15)changes.sante=person.stats.sante<30?8:4;
 const bill=s.home?.years.findLast(x=>x.year===s.year)?.budget;
 if(bill&&bill.total<bill.spent&&bill.balance<0){changes.bienetre-=2;changes.energie-=2}
 const actual=[];
 for(const[k,d]of Object.entries(changes)){
  const before=person.stats[k];person.stats[k]=statAfter(s,k,before,d);
  if(before!==person.stats[k])actual.push(({sante:'santé',energie:'énergie',bienetre:'bien-être',liens:'relations'})[k]+' '+(person.stats[k]>before?'+':'−')+Math.abs(person.stats[k]-before));
 }
 if(actual.length)echoes.push('Rythme quotidien · '+actual.join(' · ')+'. Repos ordinaire et contraintes de l’année.');
}
export function budgetDiagnosis(model){
 const b=model?.budget;if(!b)return null;
 return {flow:b.total+(b.aid??0)-b.spent,debt:Math.max(0,-b.balance),previousDebt:Math.max(0,-b.opening),shortfall:Math.max(0,b.spent-b.total-(b.aid??0))};
}
