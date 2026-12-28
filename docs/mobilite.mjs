import {housing} from './logement.mjs';
import {foodResidents} from './alimentation.mjs';
import {housingCharge} from './foyer.mjs';
import {priceAt} from './economie.mjs';
import {lastYear} from './calendrier.mjs';

export function movingCosts(s,h,o){
 const year=Math.min(s.year+1,1945);
 const before=housingCharge(s,h.bill,year),after=housingCharge(s,h.bill+o.bill,year);
 return {year,before,after,change:after-before};
}
const sum=(list,fn)=>list.reduce((n,x)=>n+fn(x),0);
const levels=['Fragile','Modeste','Stable','À l’aise'];
function level(rows,origin){
 if(!rows.length)return origin;
 const ratio=sum(rows,x=>x.income/x.expenses)/rows.length;
 return levels[ratio<1?0:ratio<1.3?1:ratio<2?2:3];
}
// This is an indicator of material circumstances, not a census classification.
// Never recompute past spending from a future address or convert historic francs twice.
export function livingStandard(s,h=housing(s)){
 const origin=s.wealth==='aise'?'À l’aise':'Modeste';
 const people=foodResidents(s),count=people.length;
 const members=new Set(people.map(p=>p.id));
 const pay=s.professional?.entries??[],accounts=s.home?.years??[];
 const first=Math.min(...pay.filter(e=>members.has(e.actorId)&&e.amount>0).map(e=>e.year),
  ...accounts.filter(e=>e.budget||e.lines.some(l=>l.kind!=='support'&&members.has(l.id)&&l.amount>0)).map(e=>e.year));
 const rows=[];
 for(let year=Math.max(first,s.year-4);year<s.year;year++){
  const book=accounts.find(b=>b.year===year),budget=book?.budget;
  if(budget&&budget.spent+(budget.prepaid??0)>0){
   rows.push({year,income:sum(budget.incomes,e=>e.pay+e.bonus),expenses:budget.spent+(budget.prepaid??0),estimated:false});
   continue;
  }
  const earnings=sum(pay.filter(e=>e.year===year&&members.has(e.actorId)),e=>e.amount);
  const bonus=sum((book?.lines??[]).filter(l=>members.has(l.id)&&['extra','child','spouse'].includes(l.kind)),l=>l.amount);
  const bill=sum(h.history.filter(e=>e.year<year),e=>e.bill??0);
  const meals=sum(people.filter(p=>p.birthYear<=year&&(!p.joinedYear||p.joinedYear<=year)),p=>year-p.birthYear<14?45:65);
  rows.push({year,income:earnings+bonus,expenses:Math.max(1,housingCharge(s,bill,year,false)+priceAt(s,meals,year)),estimated:true});
 }
 const recent=rows.slice(-3),current=level(recent,origin),previous=level(rows.slice(0,-1),origin);
 const space=count>h.rooms*2?'À l’étroit':count>h.rooms?'Pièces partagées':'De la place pour chacun';
 return {origin,current,previous,rows:recent,count,space,year:Math.min(s.year,lastYear(s))};
}
