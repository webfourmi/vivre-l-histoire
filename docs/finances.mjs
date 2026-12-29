// Paramètres ludiques. Les indices historiques et les écritures anciennes ne changent pas.
import {priceAt} from './economie.mjs';
import {changeCash} from './ressources.mjs';
import {formatMoney} from './monnaie.mjs';
import {desires} from './envies.mjs';
export const levels=[['normal','Équilibré · petits travaux de dépannage'],['soft','Accompagné · petits travaux et charges allégées'],['strict','Exigeant · revenus choisis uniquement']];
export const level=s=>s.difficulty??'normal';
export function difficulty(s,value){
 if(s.ended||!s.lineage||!levels.some(([k])=>k===value))throw Error('Difficulté indisponible.');
 return {...s,difficulty:value};
}
export function envelope(s){
 let amount=0,label='';
 for(const e of s.treasury?.transactions??[])if(e.kind==='reserveProject'||e.kind==='releaseProject'){
  if(e.kind==='reserveProject')label=e.project;
  amount-=e.amount;
 }
 return {amount,label:amount?label:''};
}
export function release(s){
 const pot=envelope(s);
 if(pot.amount)changeCash(s,pot.amount,'releaseProject');
}
const actor=s=>s.family.find(p=>p.id===s.actorId);
export const loanLimit=s=>priceAt(s,150);
export function manageMoney(s,year,id,action,amount){
 const p=actor(s),valid=Number.isSafeInteger(amount)&&amount>0;
 if(s.ended||!s.lineage||year!==s.year||id!==s.actorId||s.age<6)throw Error('Opération périmée.');
 const n=structuredClone(s),q=actor(n),pot=envelope(s);
 if(action==='save'){
  const project=desires(s)?.project;
  if(!project||!valid||amount>s.treasury.cash||pot.amount+amount>project.cost||pot.amount&&pot.label!==project.label)throw Error('Vérifie le projet, le montant et la caisse disponible.');
  changeCash(n,-amount,'reserveProject');n.treasury.transactions.at(-1).project=project.label;
 }else if(action==='release'&&pot.amount)release(n);
 else if(s.age<18)throw Error('Crédit réservé aux adultes.');
 else if(action==='borrow'&&valid&&!p.debt&&p.loanYear!==year&&amount<=loanLimit(s)){
  q.loanYear=year;q.debt=amount;q.installment=Math.ceil(amount/4);changeCash(n,amount,'loan');
 }else if(action==='pay'&&valid&&amount<=p.cash&&amount<=p.debt){
  q.cash-=amount;q.debt-=amount;if(!q.debt)delete q.installment;
 }else if(action==='schedule'&&p.debt&&!p.installment)q.installment=Math.ceil(p.debt/4);
 else throw Error('Vérifie la dette et le montant disponible.');
 return n;
}
export function payDebts(s,echoes){
 for(const p of s.family){
  if(!p.installment||p.deathYear!==null)continue;
  const amount=Math.min(p.cash,p.debt,p.installment);
  p.cash-=amount;p.debt-=amount;
  if(!p.debt)delete p.installment;
  echoes.push(p.name+' · '+(amount?'Remboursement de '+formatMoney(amount):'Échéance reportée faute d’épargne')+' · dette restante '+formatMoney(p.debt)+'.');
 }
}
export function validFinances(s){
 if(Object.hasOwn(s,'difficulty')&&(!s.lineage||!levels.some(([k])=>s.difficulty===k)))return false;
 for(const p of s.family){
  if(Object.hasOwn(p,'installment')&&(!p.stats||!p.debt||!Number.isSafeInteger(p.installment)||p.installment<1||p.installment>100000000||p.deathYear!==null))return false;
  if(Object.hasOwn(p,'loanYear')&&(!p.stats||!s.lineage||!Number.isInteger(p.loanYear)||p.loanYear<s.lineage.from||p.loanYear<p.birthYear+18||p.loanYear>Math.min(1945,s.year)))return false;
 }
 return true;
}
