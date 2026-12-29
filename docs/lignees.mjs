// Un seul calendrier. La caisse et le budget du foyer suivi restent aux
// emplacements historiques. Les autres comptes sont rangés dans « others ».
import {priceAt,wageAt} from './economie.mjs';
import {formatMoney} from './monnaie.mjs';
import {changeCash,validateTreasury} from './ressources.mjs';
import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {recordResidence} from './etapes-vie.mjs';
const get=(s,id)=>s.family.find(p=>p.id===id);
export const homeKey=s=>s.lineage?.active??'p0';
export function familyKey(s,p){
 if(!s.lineage||!p)return 'p0';
 if(p.role==='Conjoint')p=get(s,p.partnerId);
 for(let i=0;p?.role==='Enfant'&&i<s.family.length;i++){
  if(p.residence==='leave')return p.id;
  p=get(s,p.parents[0]);
 }
 return 'p0';
}
export const homeAt=(s,y)=>y<s.year?s.journal[y-1884]?.foyer??'p0':homeKey(s);
export const houseHistory=(s,y=s.year)=> (s.dwelling?.history??[]).filter(e=>(e.foyer??'p0')===homeAt(s,y));
export const childhood=s=>!!s.lineage?.parents&&s.year<1902&&homeKey(s)==='p0';
export const residents=s=>s.family.filter(p=>p.deathYear===null&&!p.unionEnd&&
 (p.birthYear===null?childhood(s):p.birthYear<=s.year&&familyKey(s,p)===homeKey(s)));
export const homeTitle=(s,id=homeKey(s))=>id==='p0'?'Foyer d’origine':'Foyer de '+get(s,id).name;
export function accounts(s){
 return [{id:homeKey(s),treasury:s.treasury,home:s.home},...(s.lineage?.others??[])];
}
export function homeView(s,a){
 if(a.id===homeKey(s))return s;
 return {...s,treasury:a.treasury,home:a.home,lineage:{...s.lineage,active:a.id,others:accounts(s).filter(q=>q.id!==a.id)}};
}
export function openHouse(s,id){
 if(accounts(s).some(a=>a.id===id))return;
 const policy=s.home.policy??(s.home.mode==='off'||!Number.isInteger(s.balanceFrom)?'sandbox':'historical');
 s.lineage.others.push({id,treasury:{from:s.year,cash:0,converted:0,previous:0,transactions:[]},
  home:{policy,plans:[],years:[],mode:policy==='sandbox'?'off':'flex'}});
}
export function focusHouse(s){
 if(!s.lineage)return;
 const key=familyKey(s,get(s,s.actorId));
 if(key===homeKey(s))return;
 const a=s.lineage.others.find(v=>v.id===key);
 if(!a)throw Error('Foyer introuvable.');
 const old=accounts(s)[0];
 s.home=a.home;s.treasury=a.treasury;s.lineage.active=key;
 Object.assign(a,old);
}
export function hasDraft(s){
 return !!(s.home?.plans.length||s.order||s.leisure?.plans?.length||s.leisure?.plan||
 ['dwelling','care','food','travel','info','visits','clothes','autonomy','familyEvents','actualite'].some(k=>s[k]?.plan));
}
export function enableLineage(s){
 if(s.ended||s.lineage||!s.treasury||!s.home||hasDraft(s))throw Error('Termine ou annule les projets de cette année avant d’activer les foyers.');
 const n=structuredClone(s),rng=seededRandom(sideSeed(s)+'|parents-014');
 n.lineage={from:s.year,active:'p0',others:[],gifts:[]};
 if(s.year<1902){
  n.lineage.parents=['p1','p2'].map((id,i)=>({id,age:23+i*3+Math.floor(rng()*6),energy:80,health:85,pace:'normal'}));
 }
 for(const p of n.family)if(p.residence==='leave')openHouse(n,p.id);
 focusHouse(n);return n;
}
export const paces={normal:'Rythme habituel',extra:'Accepter davantage de travail',care:'Consacrer du temps à l’enfant'};
export function parentsView(s){
 if(!childhood(s))return [];
 return s.lineage.parents.filter(p=>get(s,p.id).deathYear===null).map(p=>{
  const first=p.id==='p1',city=s.region==='paris',rich=s.wealth==='aise';
  const job=city?(first?(rich?'Modiste':'Couturière'):(rich?'Libraire':'Menuisier')):(first?(rich?'Épicière':'Travaux de la ferme'):(rich?'Exploitant agricole':'Ouvrier agricole'));
  const base=(first?145:225)+(rich?55:0)-(city?0:25);
  const wage=wageAt(s,base);
  const age=p.age+s.year-1884;
  const sick=seededRandom(sideSeed(s)+'|indisposition|'+p.id+'|'+s.year)()<(p.health<40?.2:.08);
  const options=Object.entries(paces).map(([id,label])=>{
   const factor=id==='extra'?1.25:id==='care'?.72:1;
   const energy=id==='extra'?-18:id==='care'?12:4;
   const pay=Math.round(wage*factor*(sick?.72:1));
   return {id,label,pay,energy,blocked:id==='extra'&&(sick||p.energy<30)};
  });
  const selected=options.find(o=>o.id===(p.plan??p.pace)&&!o.blocked)??options[0];
  return {...p,age,name:get(s,p.id).name,job,sick,options,selected};
 });
}
export function planParent(s,year,id,pace){
 const p=parentsView(s).find(q=>q.id===id);
 if(s.ended||s.year!==year||!p||!p.options.some(o=>o.id===pace&&!o.blocked))throw Error('Rythme parental indisponible.');
 const n=structuredClone(s),parent=n.lineage.parents.find(q=>q.id===id);
 if(pace==='normal')delete parent.plan;else parent.plan=pace;
 return n;
}
export function settleParents(s,echoes){
 const rows=parentsView(s),cap=x=>Math.max(0,Math.min(100,x));
 for(const r of rows){
  const p=s.lineage.parents.find(q=>q.id===r.id),o=r.selected;
  p.energy=cap(p.energy+o.energy-(r.sick?8:0));
  p.health=cap(p.health+(r.sick?-12:p.energy<25?-5:3)+(o.id==='care'?6:0));
  if(o.id==='care'){
   const child=get(s,'p0').stats;child.liens=cap(child.liens+2);
   const k=s.year<1890?'bienetre':'savoir';child[k]=cap(child[k]+2);
  }
  echoes.push(r.name+' · '+r.job+' · '+o.label+(r.sick?' · indisposition':'')+' · '+formatMoney(o.pay)+'.');
  delete p.plan;
 }
 if(childhood(s)&&s.year===1901)echoes.push('À 18 ans, tu reprends la caisse et le logement.'+(rows.length===2?' Tes parents gèrent désormais leurs propres revenus et charges.':''));
 return rows;
}
// Un déménagement ne modifie ni les frais ni les commandes du tour déjà vécu.
export function finishMoves(s,plans,echoes){
 if(!s.lineage)return;
 const returns=[];
 for(const p of s.family.filter(x=>x.role==='Enfant'&&x.deathYear===null&&s.year-x.birthYear>=18)){
  const prev=p.residence??'stay';
  let to=plans.find(x=>x.kind==='residence'&&x.id===p.id)?.value??prev;
  if(to==='host'&&get(s,p.parents[0]).deathYear!==null)to='stay';
  if(prev===to)continue;
  if(to==='leave')openHouse(s,p.id);
  if(prev==='leave')returns.push(p);
  recordResidence(s,p,prev,to);p.residence=to;
  echoes.push(p.name+(to==='leave'?' ouvre un foyer indépendant.':' rejoint le foyer familial.')+' Le nouveau budget commence en '+(s.year+1)+'.');
 }
 for(const p of returns){
  const all=accounts(s),from=all.find(a=>a.id===p.id),to=all.find(a=>a.id===familyKey(s,p));
  const saved=from.treasury.transactions.reduce((v,t)=>['reserveProject','releaseProject'].includes(t.kind)?v-t.amount:v,0);
  if(saved)changeCash(homeView(s,from),saved,'releaseProject');
  const balance=from.treasury.cash;
  if(balance){
   moveMoney(s,from,to,balance,'return');
   echoes.push('Regroupement des caisses · solde repris '+formatMoney(balance)+'.');
  }
 }
}
function moveMoney(s,from,to,amount,kind){
 changeCash(homeView(s,from),-amount,kind);changeCash(homeView(s,to),amount,kind);
 s.lineage.gifts.push({year:s.year,from:from.id,to:to.id,amount,kind});
}
export function giftOptions(s){
 if(!s.lineage||s.ended||s.age<18||s.lineage.gifts.some(e=>e.year===s.year&&e.kind==='gift'))return [];
 return s.lineage.others.filter(a=>residents(homeView(s,a)).length).flatMap(a=>[25,50,100].map(v=>({id:a.id,amount:priceAt(s,v)})));
}
export function sendGift(s,year,actorId,to,amount){
 if(year!==s.year||actorId!==s.actorId||!giftOptions(s).some(o=>o.id===to&&o.amount===amount)||amount>s.treasury.cash)throw Error('Versement indisponible.');
 const n=structuredClone(s);moveMoney(n,accounts(n)[0],n.lineage.others.find(a=>a.id===to),amount,'gift');return n;
}
export function validateLineage(s,validateHome){
 if(!Object.hasOwn(s,'lineage'))return !s.journal.some(j=>j.foyer!==undefined)&&!s.treasury?.transactions.some(t=>['gift','return'].includes(t.kind));
 const h=s.lineage;
 if(!h||!s.treasury||!s.home||!Number.isInteger(h.from)||h.from<1884||h.from>Math.min(s.year,1945)||!Array.isArray(h.others)||h.others.length>=s.family.length||!Array.isArray(h.gifts)||h.gifts.length>62*s.family.length)return false;
 const all=accounts(s),ids=new Set(all.map(a=>a.id));
 if(all.find(a=>a.id==='p0')?.treasury.from>h.from||!ids.has('p0')||ids.size!==all.length||h.active!==familyKey(s,get(s,s.actorId)))return false;
 if(s.family.some(p=>p.residence==='leave'&&!ids.has(p.id)))return false;
 if(s.journal.some(j=>j.year<h.from?j.foyer!==undefined:!ids.has(j.foyer)||keyAt(s,get(s,j.actorId),j.year)!==j.foyer))return false;
 if(h.from<1902){
  if(!Array.isArray(h.parents)||h.parents.length!==2||!h.parents.every((p,i)=>p.id==='p'+(i+1)&&Number.isInteger(p.age)&&p.age>=23+i*3&&p.age<=28+i*3&&[p.energy,p.health].every(v=>Number.isInteger(v)&&v>=0&&v<=100)&&p.pace==='normal'&&(p.plan===undefined||s.year<1902&&get(s,p.id).deathYear===null&&Object.hasOwn(paces,p.plan))))return false;
 }else if(h.parents!==undefined)return false;
 let prev=h.from,lastGift=0;
 for(const g of h.gifts){
  if(!g||!Number.isInteger(g.year)||g.year<prev||g.year>Math.min(s.year,1945)||!ids.has(g.from)||!ids.has(g.to)||g.from===g.to||!Number.isSafeInteger(g.amount)||!g.amount)return false;
  if(g.kind==='gift'){
   if(g.year===lastGift||![25,50,100].some(x=>priceAt(s,x,g.year)===g.amount))return false;
   lastGift=g.year;
  }else if(g.kind!=='return'||!s.lifeStages?.moves.some(m=>m.actorId===g.from&&m.year===g.year&&m.from==='leave'))return false;
  prev=g.year;
 }
 for(const a of all){
  if(a.id!=='p0'&&(!s.lifeStages?.moves.some(m=>m.actorId===a.id&&(m.to==='leave'||m.from==='leave'))&&get(s,a.id)?.residence!=='leave'||get(s,a.id)?.role!=='Enfant'||a.treasury.converted!==0||a.treasury.previous!==0||a.treasury.from<h.from||a.treasury.from-get(s,a.id).birthYear<18))return false;
  const v=homeView(s,a);
  if(!a.home||!a.treasury||!validateTreasury(v)||!validateHome(v)||a.id!==h.active&&a.home.plans.length)return false;
  for(const row of a.home.years)if(row.year>=h.from&&row.budget?.incomes.some(i=>keyAt(s,get(s,i.id),row.year)!==a.id))return false;
  const tx=a.treasury.transactions.filter(t=>['gift','return'].includes(t.kind)),gifts=h.gifts.filter(g=>g.from===a.id||g.to===a.id);
  if(tx.length!==gifts.length||tx.some((t,i)=>t.year!==gifts[i].year||t.kind!==gifts[i].kind||t.amount!==(gifts[i].from===a.id?-1:1)*gifts[i].amount))return false;
 }
 return true;
}

// Les transferts et les départs ultérieurs ne changent pas les droits de
// l'année enregistrée. Un héritage est remis après les activités du tour.
export function keyAt(s,p,y){
 if(!s.lineage||y<s.lineage.from)return 'p0';
 if(p?.role==='Conjoint')p=get(s,p.partnerId);
 for(let i=0;p?.role==='Enfant'&&i<s.family.length;i++){
  const move=s.lifeStages?.moves.find(e=>e.actorId===p.id&&e.year>=y);
  if((move?.from??p.residence)==='leave')return p.id;
  p=get(s,p.parents[0]);
 }
 return 'p0';
}
export function localObject(s,id,y=s.year){
 return s.objects.some(o=>{
  if(o.purchase?.id!==id||o.year>=y)return false;
  if(!s.lineage||y<s.lineage.from)return true;
  if(['washer','fridge','vacuum'].includes(id)&&!houseHistory(s,y).some(e=>e.id==='power'&&e.year<y))return false;
  const last=o.transfers.findLast(e=>e.year<y||e.year===y&&e.kind==='don');
  const owner=get(s,last?.to??o.originId);
  return !!owner&&(owner.deathYear===null||owner.deathYear>=y)&&keyAt(s,owner,y)===homeAt(s,y);
 });
}

// Accueil fictif à domicile. Le tuteur ne prend ni l’épargne ni le contrôle du récit.
export function wardCare(s){
 if(!s.circle)return [];
 return s.family.filter(p=>p.stats&&p.deathYear===null&&p.birthYear<=s.year&&s.year-p.birthYear<18&&
  p.parents.length===2&&p.parents.every(id=>get(s,id).deathYear!==null)).map(child=>{
   const adult=s.family.find(p=>p.stats&&p.deathYear===null&&s.year-p.birthYear>=18&&familyKey(s,p)===familyKey(s,child));
   return {child,guardian:adult?.name??'une tante de la famille',home:familyKey(s,child)};
  });
}
