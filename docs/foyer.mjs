import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {annualPayroll} from './carrieres.mjs';
import {occupation,schoolEnd} from './metiers.mjs';
import {lastYear} from './calendrier.mjs';

const member=(s,id)=>s.family.find(p=>p.id===id);
const living=p=>p&&p.deathYear===null;
const busy=(s,p)=>s.year>=1914&&s.year<=1918&&p.war!==null;
const cap=n=>Math.max(0,Math.min(100,n));
const period=y=>y>=1940?80:y>=1930&&y<1936?85:y>=1914&&y<=1918?90:100;
const option=(id,label,pay=0,time=0,fatigue=0)=>({id,label,pay,time,fatigue});
export function extraJobs(s,p){
 if(!living(p)||!p.stats||s.year-p.birthYear<18||busy(s,p))return [];
 const {training,work}=occupation(s,p.id);
 if(!training&&!work)return [];
 const rural=s.region==='village',list=[];
 if(work&&!training&&p.stats.savoir>=35)list.push(option('cours','Second métier · leçons particulières',220,22,10));
 if(work&&!training&&p.stats.habilete>=20)list.push(option('atelier','Second métier · entretien d’un atelier',210,24,12));
 list.push(rural?option('saison','Vendanges et récoltes',125,13,9):option('courses','Courses pour les commerçants',95,10,6));
 if(p.stats.habilete>=12)list.push(option('couture','Retouches à domicile',110,12,5));
 if(rural&&s.year<1940)list.push(option('jardin','Vente du potager',85,9,4));
 if(s.year>=1914)list.push(option('reparation','Raccommodage de linge',75,8,4));
 return list.map(o=>({...o,pay:Math.round(o.pay*period(s.year)/100),blocked:p.stats.energie<o.fatigue+10}));
}
export const selected=(s,kind,id)=>s.home?.plans.find(e=>e.kind===kind&&e.id===id)?.value;
export const rates={off:0,half:50,most:75,all:100};
export const budgetOptions=Object.entries(rates).map(([id,v])=>option(id,v?v+' % des revenus adultes':'Suspendre le budget'));
export const budgetMode=s=>s.home?.plans.find(e=>e.kind==='budget')?.value??s.home?.mode??'off';
const adults=s=>s.family.filter(p=>living(p)&&p.stats&&s.year-p.birthYear>=18);
const children=(s,p)=>s.family.filter(c=>living(c)&&c.parents.includes(p.id)&&c.birthYear<=s.year&&s.year-c.birthYear<18);
const priorities=[option('rest','Préserver mon énergie'),option('family','Temps en famille',0,12),option('couple','Temps à deux',0,10)];
export const timeOptions=(s,p)=>priorities.filter(o=>o.id==='rest'||(o.id==='couple'?living(member(s,p.partnerId)):children(s,p).length));
export function timeUse(s,p){
 const {training,work}=occupation(s,p.id);
 const main=busy(s,p)?90:(work?40:0)+(training?(work?25:38):0);
 const extra=extraJobs(s,p).find(o=>o.id===selected(s,'extra',p.id)&&!o.blocked)?.time??0;
 const care=Math.min(45,children(s,p).reduce((v,c)=>v+(s.year-c.birthYear<6?15:7),0));
 const couple=living(member(s,p.partnerId))?8:0;
 const focus=timeOptions(s,p).find(o=>o.id===selected(s,'time',p.id))?.time??0;
 return {main,extra,care,couple,focus,free:100-main-extra-care-couple-focus};
}
function expenses(s){
 const people=s.family.filter(p=>living(p)&&p.birthYear!==null&&p.birthYear<=s.year);
 const school=people.filter(p=>s.year-p.birthYear>=6&&s.year-p.birthYear<schoolEnd(s.year)).length;
 const unexpected=seededRandom(sideSeed(s)+'|foyer|'+s.year)()<.18?90:0;
 return {logement:s.region==='paris'?120:70,alimentation:people.length*(s.year>=1940?85:65),école:school*25,imprévu:unexpected};
}
const previous=s=>s.home?.years.findLast(b=>b.budget)?.budget?.balance??0;
export function forecast(s){
 const n=structuredClone(s);
 n.home??={plans:[],years:[]};
 annualPayroll(n);
 return settleHome(n,[]);
}
function account(s,lines,echoes){
 const mode=budgetMode(s);s.home.mode=mode;
 if(mode==='off')return null;
 const bills=expenses(s),opening=previous(s);
 const incomes=[];
 for(const p of adults(s)){
  const pay=s.professional?.entries.find(e=>e.actorId===p.id&&e.year===s.year)?.amount??0;
  const bonus=lines.filter(l=>l.id===p.id&&l.kind==='extra').reduce((n,l)=>n+l.amount,0);
  const gross=pay+bonus;
  const contribution=Math.min(p.cash,Math.floor(gross*rates[mode]/100));
  p.cash-=contribution;
  incomes.push({id:p.id,pay,bonus,contribution});
 }
 const total=incomes.reduce((n,x)=>n+x.contribution,0);
 const spent=Object.values(bills).reduce((a,b)=>a+b,0);
 const balance=opening+total-spent;
 if(balance<0)s.stats.reserve=cap(s.stats.reserve-4);
 echoes.push('Caisse familiale · solde '+(balance/100).toLocaleString('fr-FR')+' u'+(balance<0?' · réserves −4.':'.'));
 return {bills,opening,incomes,total,spent,balance};
}
function validBudget(b,s,opening){
 if(!b||b.opening!==opening||!Array.isArray(b.incomes)||b.incomes.length>s.family.length||!b.bills)return false;
 const ids=new Set();
 for(const x of b.incomes){
  if(!member(s,x.id)||ids.has(x.id)||![x.pay,x.bonus,x.contribution].every(amount)||x.contribution>x.pay+x.bonus)return false;
  ids.add(x.id);
 }
 return Object.values(b.bills).every(amount)&&b.total===b.incomes.reduce((n,x)=>n+x.contribution,0)&&
 b.spent===Object.values(b.bills).reduce((a,b)=>a+b,0)&&b.balance===opening+b.total-b.spent;
}
const groups={budget:Object.keys(rates),time:priorities.map(o=>o.id),extra:['cours','atelier','saison','courses','couture','jardin','reparation']};
function choices(s,kind,p,actor){
 if(p===actor&&s.year-p.birthYear>=18){
  if(kind==='budget')return budgetOptions;
  if(kind==='time')return timeOptions(s,p);
 }
 if(kind==='extra'&&p.id===actor.id)return extraJobs(s,p);
 return [];
}
export function planHome(s,year,actorId,kind,id,value){
 const actor=member(s,actorId),p=member(s,id);
 if(s.ended||s.year!==year||actorId!==s.actorId||!living(actor)||!living(p)||!Object.hasOwn(groups,kind))throw Error('Choix périmé.');
 const old=s.home?.plans.find(e=>e.kind===kind&&e.id===id);
 if(value===null?old?.actorId!==actorId:!choices(s,kind,p,actor).some(o=>o.id===value&&!o.blocked))throw Error('Choix indisponible.');
 const n=structuredClone(s);
 n.home??={plans:[],years:[]};
 n.home.plans=n.home.plans.filter(e=>e.kind!==kind||(kind!=='budget'&&e.id!==id));
 if(value!==null)n.home.plans.push({year,actorId,kind,id,value});
 return n;
}
export function settleHome(s,echoes){
 if(!s.home)return;
 const lines=[];
 const loads=adults(s).map(p=>[p,timeUse(s,p)]);
 for(const e of s.home.plans){
  const p=member(s,e.id),actor=member(s,e.actorId);
  const o=choices(s,e.kind,p,actor).find(x=>x.id===e.value&&!x.blocked);
  if(!o){echoes.push(p.name+' · activité devenue indisponible.');continue}
  if(e.kind==='time'){
   if(o.id==='rest')p.stats.energie=cap(p.stats.energie+5);
   else p.stats.liens=cap(p.stats.liens+4);
   echoes.push(p.name+' · '+o.label+'.');
  }
  if(e.kind==='extra'){
   p.cash+=o.pay;p.stats.energie=cap(p.stats.energie-o.fatigue);
   lines.push({id:p.id,kind:e.kind,label:o.label,amount:o.pay});
   echoes.push(p.name+' · '+o.label+' +'+(o.pay/100).toLocaleString('fr-FR')+' u, énergie −'+o.fatigue+'.');
  }
 }
 const budget=account(s,lines,echoes);
 for(const [p,t] of loads)if(t.free<0&&(budget||s.home.plans.some(e=>e.actorId===p.id))){
  p.stats.energie=cap(p.stats.energie+t.free);p.stats.bienetre=cap(p.stats.bienetre-4);p.stats.liens=cap(p.stats.liens-3);
  echoes.push(p.name+' · surcharge, énergie −'+(-t.free)+', bien-être −4, liens −3.');
 }
 const book={year:s.year,lines,budget};
 if(lines.length||budget)s.home.years.push(book);
 s.home.plans=[];return book;
}
const amount=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
export function validateHome(s){
 if(!Object.hasOwn(s,'home'))return true;
 const h=s.home;
 if(!h||!Array.isArray(h.plans)||!Array.isArray(h.years)||h.years.length>62||h.plans.length>s.family.length*8)return false;
 if(h.mode!==undefined&&!Object.hasOwn(rates,h.mode))return false;
 const seen=new Set();
 for(const e of h.plans){
  const p=member(s,e.id),a=member(s,e.actorId),key=e.kind==='budget'?'budget':e.kind+'|'+e.id;
  if(s.ended||!living(p)||!living(a)||!a.stats||e.year!==s.year||seen.has(key)||!Object.hasOwn(groups,e.kind)||!groups[e.kind].includes(e.value))return false;
  if(['extra','time','budget'].includes(e.kind)&&(p!==a||s.year-p.birthYear<18))return false;
  seen.add(key);
 }
 let year=1883,opening=0;
 for(const b of h.years){
  if(!Number.isInteger(b.year)||b.year<=year||b.year>=s.year||!Array.isArray(b.lines)||b.lines.length>s.family.length*10)return false;
  year=b.year;if(b.budget){if(!validBudget(b.budget,s,opening))return false;opening=b.budget.balance}
  for(const l of b.lines)if(!member(s,l.id)||!Object.hasOwn(groups,l.kind)||typeof l.label!=='string'||l.label.length>160||!amount(l.amount))return false;
 }
 return true;
}
