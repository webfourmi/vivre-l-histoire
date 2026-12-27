import {occupation} from './metiers.mjs';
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
const groups={extra:['cours','atelier','saison','courses','couture','jardin','reparation']};
function choices(s,kind,p,actor){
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
 n.home.plans=n.home.plans.filter(e=>e.kind!==kind||e.id!==id);
 if(value!==null)n.home.plans.push({year,actorId,kind,id,value});
 return n;
}
export function settleHome(s,echoes){
 if(!s.home)return;
 const lines=[];
 for(const e of s.home.plans){
  const p=member(s,e.id),actor=member(s,e.actorId);
  const o=choices(s,e.kind,p,actor).find(x=>x.id===e.value&&!x.blocked);
  if(!o){echoes.push(p.name+' · activité devenue indisponible.');continue}
  if(e.kind==='extra'){
   p.cash+=o.pay;p.stats.energie=cap(p.stats.energie-o.fatigue);
   lines.push({id:p.id,kind:e.kind,label:o.label,amount:o.pay});
   echoes.push(p.name+' · '+o.label+' +'+(o.pay/100).toLocaleString('fr-FR')+' u, énergie −'+o.fatigue+'.');
  }
 }
 if(lines.length)s.home.years.push({year:s.year,lines});
 s.home.plans=[];
}
const amount=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
export function validateHome(s){
 if(!Object.hasOwn(s,'home'))return true;
 const h=s.home;
 if(!h||!Array.isArray(h.plans)||!Array.isArray(h.years)||h.years.length>62||h.plans.length>s.family.length*8)return false;
 const seen=new Set();
 for(const e of h.plans){
  const p=member(s,e.id),a=member(s,e.actorId),key=e.kind+'|'+e.id;
  if(s.ended||!living(p)||!living(a)||!a.stats||e.year!==s.year||seen.has(key)||!Object.hasOwn(groups,e.kind)||!groups[e.kind].includes(e.value))return false;
  if(e.kind==='extra'&&(p!==a||s.year-p.birthYear<18))return false;
  seen.add(key);
 }
 let year=1883;
 for(const b of h.years){
  if(!Number.isInteger(b.year)||b.year<=year||b.year>=s.year||!Array.isArray(b.lines)||b.lines.length>s.family.length*10)return false;
  year=b.year;
  for(const l of b.lines)if(!member(s,l.id)||!Object.hasOwn(groups,l.kind)||typeof l.label!=='string'||l.label.length>160||!amount(l.amount))return false;
 }
 return true;
}
