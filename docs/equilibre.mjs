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
 if(!balanced(s)||delta<=0||!lasting.has(key))return delta;
 const rate=value>=90?.25:value>=75?.5:value>=50?.75:1;
 return Math.max(1,Math.floor(delta*rate));
}
export function statAfter(s,key,value,delta){
 return Math.max(0,Math.min(100,value+effectiveGain(s,key,value,delta)));
}
// Routine duties are not an extra action; occasional leisure can replenish these
// temporary indicators later in the same resolution. No forced loss of knowledge.
export function dailyRhythm(s,person,echoes){
 if(!balanced(s)||!person?.stats||s.year-person.birthYear<6)return;
 const age=s.year-person.birthYear;
 const fatigue=age<14?4:age>=55?7:6;
 const changes={energie:-fatigue,bienetre:-3,liens:-2};
 const bill=s.home?.years.findLast(x=>x.year===s.year)?.budget;
 if(bill&&bill.total<bill.spent&&bill.balance<0){changes.bienetre-=2;changes.energie-=2}
 const actual=[];
 for(const[k,d]of Object.entries(changes)){
  const before=person.stats[k];person.stats[k]=statAfter(s,k,before,d);
  if(before!==person.stats[k])actual.push(({energie:'énergie',bienetre:'bien-être',liens:'relations'})[k]+' −'+(before-person.stats[k]));
 }
 if(actual.length)echoes.push('Rythme quotidien · '+actual.join(' · ')+'. Les loisirs et rencontres peuvent compenser ces efforts.');
}
export function budgetDiagnosis(model){
 const b=model?.budget;if(!b)return null;
 return {flow:b.total-b.spent,debt:Math.max(0,-b.balance),previousDebt:Math.max(0,-b.opening),shortfall:Math.max(0,b.spent-b.total)};
}
