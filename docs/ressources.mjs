// The old action catalogue retains its nominal costs for saved histories.
// For converted lives the only spendable household balance is in francs.
import {priceAt,activateEconomy} from './economie.mjs';
import {formatMoney} from './monnaie.mjs';
const cap=n=>Math.max(0,Math.min(100,Math.round(n)));
export const monetary=s=>!!s.treasury;
// La date de conversion de la partie reste celle de la caisse d’origine.
export const monetarySince=s=>s.lineage&&s.lineage.active!=='p0'?s.lineage.others.find(a=>a.id==='p0').treasury.from:s.treasury.from;
export const unitPrice=(s,y=s.year)=>Math.max(1,priceAt(s,5,y));
export const priceUnits=(s,n,y=s.year)=>Math.round(n*unitPrice(s,y));
export const funds=s=>monetary(s)?Math.max(0,s.treasury.cash)/unitPrice(s):s.stats.reserve;
export const amountText=(s,n,y=s.year)=>monetary(s)&&y>=monetarySince(s)?formatMoney(priceUnits(s,n,y)):n+' réserves';
export const cashText=s=>monetary(s)?formatMoney(s.treasury.cash):s.stats.reserve+' / 100';
export function adjustFunds(s,n){
 if(monetary(s)){
  const value=priceUnits(s,n);
  changeCash(s,value,'action');
 }
 // Only for the old journal and validation of old narrative effects.
 s.stats.reserve=cap(s.stats.reserve+n);
}
export function changeCash(s,n,kind='budget'){
 if(!monetary(s)||n===0)return;
 if(!Number.isSafeInteger(n))throw Error('Montant invalide.');
 s.treasury.cash+=n;s.treasury.transactions.push({year:s.year,amount:n,kind});
}
export function activateTreasury(s){
 if(s.ended||monetary(s))throw Error('Conversion indisponible.');
 const n=Object.hasOwn(s,'economyFrom')?structuredClone(s):activateEconomy(structuredClone(s)),old=n.home?.years.findLast(b=>b.budget)?.budget?.balance??0;
 n.treasury={from:n.year,cash:old+priceUnits(n,n.stats.reserve),converted:priceUnits(n,n.stats.reserve),previous:old,transactions:[]};
 n.home??={plans:[],years:[]};
 return n;
}
export function validateTreasury(s){
 if(!Object.hasOwn(s,'treasury'))return true;
 const t=s.treasury,n=x=>Number.isSafeInteger(x)&&Math.abs(x)<=1000000000;
 if(!t||!Array.isArray(t.transactions)||t.transactions.length>3000)return false;
 let pot=0,project;
 let balance=t.converted+t.previous,year=t.from;
 for(const row of t.transactions){if(!row||!Number.isInteger(row.year)||row.year<year||row.year>s.year||!n(row.amount)||!row.amount||!['action','budget','deposit','fuel','gift','return','funeral','reserveProject','releaseProject','loan'].includes(row.kind)||row.kind==='deposit'&&row.amount<0||row.kind==='fuel'&&row.amount!==-fuelPrice(s,row.year))return false;if(row.kind==='reserveProject'){
  if(!s.lineage||row.amount>=0||-row.amount>balance||typeof row.project!=='string'||!row.project.trim()||row.project.length>120||pot&&project!==row.project)return false;
  pot-=row.amount;project=row.project;
 }else if(row.kind==='releaseProject'){
  if(!pot||pot!==row.amount)return false;pot=0;
 }else if(row.kind==='loan'&&(!s.lineage||row.amount<1||row.amount>priceAt(s,150,row.year)))return false;
 year=row.year;balance+=row.amount;}
 if(balance!==t.cash)return false;
 return !!t&&Number.isInteger(t.from)&&t.from>=1884&&t.from<=Math.min(s.year,1945)&&n(t.cash)&&n(t.converted)&&t.converted>=0&&n(t.previous)&&t.previous===(s.home?.years.findLast(b=>b.year<t.from&&b.budget)?.budget?.balance??0)&&(!t.fuel||Number.isInteger(t.fuel.year)&&t.fuel.year>=t.from&&t.fuel.year<=s.year&&n(t.fuel.cost)&&t.fuel.cost===fuelPrice(s,t.fuel.year)&&t.fuel.kind===(s.region==='paris'?'charbon':'bois'));
}
export function deposit(s,actorId,amount){
 const p=s.family.find(p=>p.id===actorId);
 if(!monetary(s)||s.ended||s.actorId!==actorId||!p||s.year-p.birthYear<18||!Number.isSafeInteger(amount)||amount<=0||amount>p.cash)throw Error('Versement indisponible.');
 const n=structuredClone(s);n.family.find(p=>p.id===actorId).cash-=amount;changeCash(n,amount,'deposit');return n;
}
export function fuelStock(s){return monetary(s)&&s.treasury.fuel?.year===s.year?s.treasury.fuel:null}
export const fuelPrice=(s,year=s.year)=>priceAt(s,s.region==='paris'?15:10,year);
export function buyFuel(s){
 const cost=fuelPrice(s),kind=s.region==='paris'?'charbon':'bois';
 if(!monetary(s)||s.ended||fuelStock(s)||!['bois','charbon'].includes(kind)||!Number.isSafeInteger(cost)||cost<1||cost>s.treasury.cash)throw Error('Combustible indisponible.');
 const n=structuredClone(s);changeCash(n,-cost,'fuel');n.treasury.fuel={year:s.year,cost,kind};return n;
}
