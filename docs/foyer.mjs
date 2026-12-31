import {careerLife,youthRules} from './career-life.mjs';
import {childProfile} from './personnalites.mjs';
export {childProfile};
import {wardCare,settleParents,homeView,homeKey,homeTitle,residents,familyKey} from './lignees.mjs';
import {equipment,contextTime,contextSavings} from './vie-quotidienne.mjs';
import {specialtyAt} from './specialites.mjs';
import {recoveryStatus,recoveryPay,recoveryPercent,recoveryTime} from './convalescence.mjs';
import {balanced,statAfter} from './equilibre.mjs';
import {assistanceTime,settleAutonomy} from './autonomie.mjs';
import {workMode,recordResidence} from './etapes-vie.mjs';
import {amountText,funds,adjustFunds,monetary,changeCash,fuelStock} from './ressources.mjs';
import {priceAt,wageAt,indexed} from './economie.mjs';
import {formatMoney} from './monnaie.mjs';
import {foodBudget,foodResidents} from './alimentation.mjs';
import {housing} from './logement.mjs';
import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {annualPayroll} from './carrieres.mjs';
import {occupation,schoolEnd} from './metiers.mjs';


const member=(s,id)=>s.family.find(p=>p.id===id);
const living=p=>p&&p.deathYear===null;
const busy=(s,p)=>s.year>=1914&&s.year<=1918&&p.war!==null;
const cap=n=>Math.max(0,Math.min(100,n));
const earnings=(s,n)=>indexed(s)?wageAt(s,n):Math.round(n*period(s.year)/100);
const period=y=>y>=1940?80:y>=1930&&y<1936?85:y>=1914&&y<=1918?90:100;
const option=(id,label,pay=0,time=0,fatigue=0)=>({id,label,pay,time,fatigue});
export function extraJobs(s,p){
 if(!living(p)||!p.stats||s.year-p.birthYear<18||busy(s,p)||workMode(s,p.id)==='retired')return [];
 const {training,work}=occupation(s,p.id);
 if(!training&&!work){
  if(!balanced(s)||s.year-p.birthYear>=65)return [];
  const rural=s.region==='village';
  // Fictional unqualified annual work, not a historically certified salary.
  return [option('journees',rural?'Journées de travail agricole':'Journées de travail pour les commerces',450,40,9),
   option('services',rural?'Services et petits travaux au bourg':'Services et petits travaux du quartier',260,24,5)]
   .map(o=>({...o,regular:true,pay:recoveryPay(s,p.id,earnings(s,o.pay)),blocked:p.stats.energie<o.fatigue+10}));
 }
 const rural=s.region==='village',list=[];
 if(work&&!training&&p.stats.savoir>=35)list.push(option('cours','Second métier · leçons particulières',220,22,10));
 if(work&&!training&&p.stats.habilete>=20)list.push(option('atelier','Second métier · entretien d’un atelier',210,24,12));
 list.push(rural?option('saison','Vendanges et récoltes',125,13,9):option('courses','Courses pour les commerçants',95,10,6));
 if(p.stats.habilete>=12)list.push(option('couture','Retouches à domicile',110,12,5));
 if(rural&&s.year<1940)list.push(option('jardin','Vente du potager',85,9,4));
 if(s.year>=1914)list.push(option('reparation','Raccommodage de linge',75,8,4));
 return list.map(o=>({...o,pay:recoveryPay(s,p.id,earnings(s,o.pay)),blocked:p.stats.energie<o.fatigue+10||recoveryStatus(s,p.id)?.mode==='rest',note:recoveryStatus(s,p.id)?.mode==='rest'?'Travail d’appoint suspendu pendant le repos prolongé':undefined}));
}
export const selected=(s,kind,id)=>s.home?.plans.find(e=>e.kind===kind&&e.id===id)?.value;
export const rates={off:0,half:50,most:75,all:100,flex:50};
export const budgetOptions=Object.entries(rates).map(([id,v])=>option(id,id==='flex'?'Ajuster aux dépenses · 50 à 100 %':v?v+' % des revenus adultes':'Mode libre · aucune charge courante'));
export const budgetPolicy=s=>s.home?.policy??(monetary(s)&&balanced(s)&&s.home?.mode!=='off'&&!s.home?.plans.some(e=>e.kind==='budget'&&e.value==='off')?'historical':'sandbox');
export const availableBudgetOptions=s=>budgetOptions.filter(o=>o.id!=='off'||budgetPolicy(s)==='sandbox');
export function setBudgetPolicy(s,policy){
 if(s.ended||!monetary(s)||!['historical','sandbox'].includes(policy)||policy==='sandbox'&&(s.year!==1884||s.journal.length||s.home?.policy))throw Error('Mode de budget indisponible.');
 const n=structuredClone(s);n.home??={plans:[],years:[]};n.home.policy=policy;
 if(policy==='historical'){delete n.home.mode;n.home.plans=n.home.plans.filter(e=>e.kind!=='budget'||e.value!=='off')}
 else n.home.mode='off';
 return n;
}
export const budgetMode=s=>{
 const mode=s.home?.plans.find(e=>e.kind==='budget')?.value??s.home?.mode;
 if(s.lineage&&budgetPolicy(s)==='historical')return mode&&mode!=='off'?mode:'flex';
 if(budgetPolicy(s)==='historical'){
  // During the founder's childhood, parents cover essentials outside the
  // playable account. A child successor does not suspend an existing household.
  if(!s.family.some(p=>p.stats&&living(p)&&p.birthYear<=s.year-18&&p.residence!=='leave')&&s.age<18)return 'off';
  return mode&&mode!=='off'?mode:'flex';
 }
 return mode??(monetary(s)&&s.age>=18?'flex':'off');
};
const adults=s=>s.family.filter(p=>living(p)&&p.stats&&s.year-p.birthYear>=18);
const children=(s,p)=>s.family.filter(c=>living(c)&&c.parents.includes(p.id)&&c.birthYear<=s.year&&s.year-c.birthYear<18);
const priorities=[option('rest','Préserver mon énergie'),option('family','Temps en famille',0,12),option('couple','Temps à deux',0,10)];
export const timeOptions=(s,p)=>priorities.filter(o=>o.id==='rest'||(o.id==='couple'?living(member(s,p.partnerId)):children(s,p).length));
export function partnerOptions(s,p){
 const q=member(s,p.partnerId);
 if(!living(p)||!living(q)||q.role!=='Conjoint'||q.partnerId!==p.id||q.unionEnd)return [];
 const rural=s.region==='village';
 return [option('home','Se consacrer au foyer'),option('part',rural?'Marché à temps partiel':'Boutique à temps partiel',180),option('trade',rural?'Exploitation agricole':'Commerce de quartier',415),option('craft','Atelier de confection',390)]
 .map((o,i)=>({...o,pay:recoveryPay(s,q.id,earnings(s,o.pay)),relief:Math.round([16,8,0,0][i]*(recoveryStatus(s,q.id)?recoveryPercent(s,q.id)/100:1)),note:['Jusqu’à 16 % de temps libéré','Jusqu’à 8 % de temps libéré','Temps plein','Temps plein'][i]}));
}
function partnerWork(s,p){
 const q=member(s,p.partnerId);
 return partnerOptions(s,p).find(o=>o.id===(selected(s,'spouse',q.id)??q.houseJob));
}
const parent=(s,c)=>member(s,c.parents[0]);
export const residence=(s,c)=>selected(s,'residence',c.id)??c.residence??'stay';
const resident=(s,p)=>s.lineage?familyKey(s,p)===homeKey(s)&&!p.unionEnd:p.role==='Conjoint'?!p.unionEnd&&member(s,p.partnerId)?.residence!=='leave':p.residence!=='leave';
export function adultOptions(s,c,p,kind){
 if(!living(c)||c.role!=='Enfant'||s.year-c.birthYear<18||!(c===p||parent(s,c)===p))return [];
 const a=parent(s,c),older=living(a)&&s.year-a.birthYear>=55;
 if(kind==='support')return older?[{...option('gift','Aider '+a.name+' · 100 F cette année'),blocked:c.cash<100}]:[];
 const list=[option('stay','Vivre au foyer familial'),option('leave','Prendre son indépendance')];
 if(older)list.push(option('host','Héberger '+a.name+' · logement commun réduit de '+formatMoney(priceAt(s,30))));
 return list;
}
function settleAdults(s,lines,echoes){
 for(const p of adults(s)){
  const q=member(s,p.partnerId),o=partnerWork(s,p);
  if(o){
   q.houseJob=o.id;
   if(!busy(s,q)){
    q.cash+=o.pay;
    lines.push({id:q.id,kind:'spouse',label:o.label,amount:o.pay});
    echoes.push(q.name+' · '+o.label+' (+'+formatMoney(o.pay)+').');
   }
  }
  if(s.lineage||p.role!=='Enfant')continue;
  const a=parent(s,p),previousResidence=p.residence??'stay';
  if(p.residence==='host'&&!living(a))p.residence='stay';
  const move=adultOptions(s,p,p,'residence').find(x=>x.id===selected(s,'residence',p.id));
  if(move){p.residence=move.id;echoes.push(p.name+' · '+move.label+'.')}
  recordResidence(s,p,previousResidence,p.residence??'stay');
 }
}
export function timeUse(s,p){
 const {training,work}=occupation(s,p.id);
 const school=balanced(s)&&s.year-p.birthYear>=6&&s.year-p.birthYear<schoolEnd(s.year)?20:0;
 const main=busy(s,p)?90:school+(work?Math.round(Math.max(0,({full:40,reduced:20,retired:0}[workMode(s,p.id)])+(workMode(s,p.id)==='retired'?0:(specialtyAt(s,p.id)?.time??0)))*recoveryPercent(s,p.id)/100):0)+(training?(work?25:38):0);
 const extra=(extraJobs(s,p).find(o=>o.id===selected(s,'extra',p.id)&&!o.blocked)?.time??0)+(careerLife(s)?childOptions(s,p,p).find(o=>o.id===selected(s,'child',p.id)&&!o.blocked)?.load??0:0);
 const relief=partnerWork(s,p)?.relief??0;
 const care=Math.max(0,Math.min(75,children(s,p).reduce((v,c)=>{
  const o=childOptions(s,c,p).find(a=>a.id===selected(s,'child',c.id));
  return v+(s.year-c.birthYear<6?15:7)+(o?.time??0);
 },0))-relief);
 const couple=living(member(s,p.partnerId))?8:0;
 const focus=timeOptions(s,p).find(o=>o.id===selected(s,'time',p.id))?.time??0;
 const elder=assistanceTime(s,p.id);
 const recovery=recoveryTime(s,p);
 const leisure=balanced(s)?(s.leisure?.plans??(s.leisure?.plan?[s.leisure.plan]:[])).filter(e=>e.actorId===p.id).length*2:0;
 const civic=balanced(s)&&s.actualite?.plan?.actorId===p.id&&s.actualite.plan.choiceId!=='observe'?2:0;
 const domestic=balanced(s)&&s.year-p.birthYear>=18?Math.max(0,8-equipment(s,p).time):0,context=contextTime(s,p);
 return {main,extra,care,couple,focus,elder,recovery,leisure,civic,domestic,context,free:100-main-extra-care-couple-focus-elder-recovery-leisure-civic-domestic-context};
}
export function housingCharge(s,bill,year=s.year,host=foodResidents(s).some(p=>p.residence==='host')){
 const gross=priceAt(s,(s.region==='paris'?120:70)+bill,year);
 return Math.max(0,gross-(host?priceAt(s,30,year):0));
}
export function expenses(s){
 const people=foodResidents(s);
 const house=housing(s);
 const wards=wardCare(s).filter(w=>w.home===homeKey(s));
 // Les proches fournissent les repas et les fournitures des enfants recueillis.
 if(wards.length&&wards.length===people.length)return {logement:0,alimentation:0,école:0,imprévu:0};
 const school=people.filter(p=>!wards.some(w=>w.child.id===p.id)&&s.year-p.birthYear>=6&&s.year-p.birthYear<schoolEnd(s.year)).length;
 const unexpected=seededRandom(sideSeed(s)+'|foyer|'+s.year)()<.18?90:0;
 const gear=equipment(s),baseFood=foodBudget(s,people.length-wards.length,house.food,wards.length).total,unplanned=priceAt(s,unexpected);
 return {logement:Math.max(0,housingCharge(s,house.bill)-(fuelStock(s)?.cost??0)),alimentation:Math.max(0,baseFood-gear.saving),école:priceAt(s,school*25),imprévu:unplanned-contextSavings(s,unplanned),...(gear.maintenance?{entretien:gear.maintenance}:{})};
}
export function reliefOptions(s,p){
 if(!monetary(s)||budgetPolicy(s)!=='historical'||budgetMode(s)==='off'||!p?.stats||s.year-p.birthYear<18||p.stats.liens<45||s.treasury.cash>=Object.values(expenses(s)).reduce((a,b)=>a+b,0)||(s.home?.years??[]).some(e=>e.year>=s.year-2&&e.budget?.aid))return [];
 return [option('ask','Demander une aide en nature (si déficit confirmé)')];
}
const previous=s=>s.home?.years.findLast(b=>b.budget)?.budget?.balance??0;
export function forecast(s){
 const n=structuredClone(s);
 n.home??={plans:[],years:[]};
 annualPayroll(n);
 settleAutonomy(n,[]);
 return settleHome(n,[]);
}
function account(s,lines,echoes,narrativePay=0,parents=[]){
 const mode=budgetMode(s);if(budgetPolicy(s)==='historical'&&mode==='off'){delete s.home.mode;}else if(!monetary(s)||mode!=='off'||s.home.mode!==undefined||s.home.plans.some(e=>e.kind==='budget'))s.home.mode=mode;
 if(mode==='off')return null;
 for(const w of wardCare(s))if(w.home===homeKey(s))echoes.push(w.guardian+' prend en charge les repas et la scolarité de '+w.child.name+'.');
 const bills=expenses(s),modern=s.lineage&&balanced(s)&&budgetPolicy(s)==='historical';
 if(modern&&s.difficulty==='soft')for(const k of Object.keys(bills))bills[k]=Math.round(bills[k]*.8);
 const opening=monetary(s)?s.treasury.cash:previous(s);
 const incomes=parents.map(p=>({id:p.id,pay:p.selected.pay,bonus:0,contribution:p.selected.pay}));
 for(const p of s.family.filter(p=>living(p)&&resident(s,p)&&((p.stats&&(s.year-p.birthYear>=18||youth(s,p)||careerLife(s)&&lines.some(l=>l.id===p.id&&l.kind==='child'&&l.amount>0)))||p.houseJob))){
  const pay=lines.find(l=>l.id===p.id&&l.kind==='spouse')?.amount??s.professional?.entries.find(e=>e.actorId===p.id&&e.year===s.year)?.amount??(p.id===s.actorId?narrativePay:0);
  const bonus=lines.filter(l=>l.id===p.id&&['extra','child'].includes(l.kind)).reduce((n,l)=>n+l.amount,0);
  const gross=pay+bonus;
  const share=selected(s,'share',p.id);
  const rate=share==='keep'?0:share?rates[share]:s.year-p.birthYear<18?0:rates[mode];
  const contribution=Math.min(p.cash,Math.floor(gross*rate/100));
  p.cash-=contribution;
  incomes.push({id:p.id,pay,bonus,contribution});
 }
 if(mode==='flex'){
  // Complete the shortfall proportionally from this year's unallocated adult wages.
  const eligible=incomes.filter(x=>member(s,x.id).birthYear!==null&&s.year-member(s,x.id).birthYear>=18&&!selected(s,'share',x.id));
  const room=x=>Math.min(member(s,x.id).cash,x.pay+x.bonus-x.contribution);
  let capacity=eligible.reduce((n,x)=>n+room(x),0);
  let need=Math.min(capacity,Math.max(0,Object.values(bills).reduce((a,b)=>a+b,0)-opening-incomes.reduce((n,x)=>n+x.contribution,0)));
  for(const x of eligible){
   if(!need)break;
   const available=room(x),extra=Math.round(need*available/capacity);
   member(s,x.id).cash-=extra;x.contribution+=extra;
   capacity-=available;need-=extra;
  }
 }
 const spent=Object.values(bills).reduce((a,b)=>a+b,0);
 // Petits services occasionnels en mode flexible, seulement pour combler un manque.
 // Aucun cumul avec une rémunération, une formation ou un travail déjà choisi.
 if(modern&&mode==='flex'&&s.difficulty!=='strict'){
  let gap=Math.max(0,spent-opening-incomes.reduce((a,x)=>a+x.contribution,0));
  for(const x of incomes){
   if(!gap)break;
   const p=member(s,x.id),age=s.year-p.birthYear;
   if(!p.stats||age<18||age>=65||busy(s,p)||x.pay||x.bonus||p.stats.energie<15||p.stats.sante<15||
     selected(s,'share',p.id)||selected(s,'time',p.id)||selected(s,'extra',p.id)||workMode(s,p.id)!=='full'||recoveryStatus(s,p.id))continue;
   const {work,training}=occupation(s,p.id);if(work||training)continue;
   const time=Math.min(24,Math.max(0,timeUse(s,p).free-10));
   const part=Math.min(gap,Math.floor(earnings(s,260)*time/24));
   if(!part)continue;
   x.bonus=x.contribution=x.casual=part;gap-=part;
   p.stats.energie=cap(p.stats.energie-Math.ceil(5*part/Math.max(1,earnings(s,260))));
   echoes.push(p.name+' · petits services pour les dépenses essentielles · +'+formatMoney(part)+'.');
  }
 }
 const total=incomes.reduce((n,x)=>n+x.contribution,0);
 const ask=s.home.plans.find(e=>e.kind==='relief'&&e.value==='ask'),eligible=ask&&reliefOptions(s,member(s,ask.actorId)).length;
 const aid=eligible?Math.max(0,Math.min(Math.floor(spent*.2),spent-total-opening)):0;
 const balance=opening+total+aid-spent;
 if(aid)echoes.push('Entraide du voisinage · aide en nature évaluée à '+formatMoney(aid)+' ; dépenses essentielles uniquement.');
 if(monetary(s))changeCash(s,total+aid-spent);else if(balance<0)adjustFunds(s,-4);
 echoes.push('Caisse familiale · solde '+formatMoney(balance)+(balance<0?(monetary(s)?' · déficit reporté.':' · réserves −4.'):'.'));
 return {bills,opening,incomes,total,spent,balance,...(aid?{aid}:{}),...(monetary(s)?{adjustment:opening-previous(s),prepaid:Math.min(housingCharge(s,housing(s).bill),fuelStock(s)?.cost??0)}:{})};
}
function validBudget(b,s,opening){
 if(!b||b.opening!==opening||!Array.isArray(b.incomes)||b.incomes.length>s.family.length||!b.bills)return false;
 const ids=new Set();
 for(const x of b.incomes){
  if(!member(s,x.id)||ids.has(x.id)||![x.pay,x.bonus,x.contribution].every(amount)||x.contribution>x.pay+x.bonus)return false;
  if(Object.hasOwn(x,'casual')&&(!amount(x.casual)||x.casual!==x.bonus||x.casual!==x.contribution||x.pay))return false;
  ids.add(x.id);
 }
 return Object.values(b.bills).every(amount)&&b.total===b.incomes.reduce((n,x)=>n+x.contribution,0)&&
 b.spent===Object.values(b.bills).reduce((a,b)=>a+b,0)&&b.balance===opening+b.total+(b.aid??0)-b.spent&&(!Object.hasOwn(b,'aid')||amount(b.aid)&&b.aid>0&&b.aid<=Math.floor(b.spent*.2)&&b.aid<=Math.max(0,b.spent-opening-b.total));
}
const childIds=['care','nurse','play','read','help','study','practice','student','stand','leave','stay'];
export function childOptions(s,c,p){
 if(!living(c)||!c.stats||!p||!living(p)||busy(s,c)||s.lineage&&familyKey(s,c)!==homeKey(s))return [];
 const age=s.year-c.birthYear,{work,training}=occupation(s,c.id),modern=careerLife(s),self=c.id===p.id;
 if(!(c.parents.includes(p.id)||modern&&self&&age>=6&&age<18))return [];
 if(age<0)return [];
 const items=[];
 function add(id,label,pay,time,cost,delta,load=0){
  const o=option(id,label,recoveryPay(s,c.id,earnings(s,pay)),time);
  if(cost<0)cost=-recoveryPay(s,c.id,-cost);
  const match=childProfile(s,c).wish===id;
  items.push({...o,cost,delta,load,...(modern&&age<18&&pay>0?{blocked:c.stats.energie<16||c.stats.sante<20}:{}),note:[cost?(cost>0?'Coût −'+amountText(s,cost):'Gain +'+amountText(s,-cost)):'',match?'Souhait de l’enfant':'',...Object.entries(delta).map(([k,v])=>({savoir:'Instruction',sante:'Santé',liens:'Liens',energie:'Énergie',bienetre:'Bien-être',habilete:'Savoir-faire'}[k])+' '+(v>0?'+':'')+v)].filter(Boolean).join(' · ')});
 }
 if(age<4){
  add('care','Soins et repas à la maison',0,8,1,{sante:5,liens:4});
  add('nurse','Faire appel à une nourrice',0,-9,5,{sante:4,bienetre:3});
 }else if(age<6){
  add('play','Jeux avec les autres enfants',0,4,0,{liens:5,bienetre:3});
  add('read','Lire ensemble',0,5,0,{savoir:5,liens:2});
 }else{
  if(age<schoolEnd(s.year)){
   add('read',c.stats.savoir<30?'Reprendre les leçons difficiles':'Découvrir de nouveaux livres',0,5,1,{savoir:7,bienetre:2});
   add('help',s.region==='village'?'Aider au potager après les leçons':'Aider à la maison après les leçons',0,0,modern?0:-2,{habilete:3,energie:-2},modern?4:0);
  }else if(!work&&age<=20){
   if(!training)add('study','Financer la poursuite des études',0,4,5,{savoir:9,bienetre:3});
   if(modern&&age<18){
    const pre1892=s.year<1892,post1936=s.year>=1936;
    add('practice',training?'Pratique rémunérée en formation':s.region==='village'?'Apprentissage agricole encadré':'Apprentissage en atelier de jour',age<16?55:100,2,0,{habilete:5,energie:pre1892?-7:-5},training?10:17);
    if(!training&&!selected(s,'extra',c.id))add('student',s.region==='village'?'Aide rémunérée de jour à la ferme':'Aide rémunérée de jour chez un commerçant',age<16?(post1936?75:pre1892?105:90):155,0,0,{habilete:3,energie:pre1892?-12:-8,bienetre:-4,savoir:-2},age<16?27:33);
    if(!training)add('help','Aider la famille en nature',0,0,0,{liens:3,habilete:3},5);
   }else{
    add('practice',training?'Pratique rémunérée en formation':s.region==='village'?'Apprentissage agricole':'Apprentissage en atelier',age<16?70:120,2,0,{habilete:6,energie:-4});
    if(!training&&age>=16&&!selected(s,'extra',c.id))add('student','Emploi de jeune aide',age<18?180:250,0,0,{habilete:4,energie:-7});
    if(!training)add('help','Aider la famille en nature',0,0,-4,{liens:3,habilete:3});
   }
  }else add('stand','Accompagner ses projets',0,3,1,{liens:5,bienetre:3});
 }
 return items;
}
export const shares=[option('keep','Garder son revenu'),option('half','Verser la moitié au foyer'),option('all','Verser la totalité au foyer')];
function youth(s,p){
 return p.role==='Enfant'&&s.year-p.birthYear>=schoolEnd(s.year);
}
const groups={spouse:['home','part','trade','craft'],residence:['stay','leave','host'],support:['gift'],child:childIds,share:shares.map(o=>o.id),budget:Object.keys(rates),relief:['ask'],time:priorities.map(o=>o.id),extra:['cours','atelier','saison','courses','couture','jardin','reparation','journees','services']};
function choices(s,kind,p,actor){
 if(kind==='spouse'&&actor.partnerId===p.id)return partnerOptions(s,actor);
 if(kind==='residence'||kind==='support')return adultOptions(s,p,actor,kind);
 if(kind==='child')return childOptions(s,p,actor);
 if(s.lineage&&['child','share','spouse'].includes(kind)&&familyKey(s,p)!==homeKey(s))return [];
 if(kind==='share'&&youth(s,p)&&p.parents.includes(actor.id))return shares;
 if(p===actor&&s.year-p.birthYear>=18){
  if(kind==='budget')return availableBudgetOptions(s);
  if(kind==='relief')return reliefOptions(s,p);
  if(kind==='time')return timeOptions(s,p);
 }
 if(kind==='extra'&&p.id===actor.id)return extraJobs(s,p);
 return [];
}
export function plannedHome(s){
 return (s.home?.plans??[]).map(e=>{
  const p=member(s,e.id),actor=member(s,e.actorId);
  const o=p&&actor?choices(s,e.kind,p,actor).find(x=>x.id===e.value):null;
  return {kind:e.kind,child:e.id!==e.actorId&&['child','share','residence','support'].includes(e.kind),name:p?.name??'Membre du foyer',label:o?.label??'Activité à revoir',blocked:!o||!!o.blocked};
 });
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
export function settleHome(s,echoes,narrativePay=0){
 if(!s.home)return;
 const lines=[];
 settleAdults(s,lines,echoes);
 const loads=adults(s).map(p=>[p,timeUse(s,p)]);
 for(const e of s.home.plans){
  const p=member(s,e.id),actor=member(s,e.actorId);
  const o=choices(s,e.kind,p,actor).find(x=>x.id===e.value&&!x.blocked);
  if(!o){echoes.push(p.name+' · activité devenue indisponible.');continue}
  if(e.kind==='support'){
   const a=parent(s,p);
   p.cash-=100;a.cash+=100;
   a.stats.liens=cap(a.stats.liens+4);
   lines.push({id:p.id,kind:'support',amount:100,label:o.label});
   echoes.push(p.name+' verse 100 F à '+a.name+'.');
  }
  if(e.kind==='child'){
   if(o.cost>funds(s)){echoes.push(p.name+' · réserves insuffisantes pour '+o.label+'.');continue}
   adjustFunds(s,-o.cost);
   const profile=childProfile(s,p);
   for(const [k,v] of Object.entries(o.delta))p.stats[k]=statAfter(s,k,p.stats[k],v+(profile.skill===k&&(!careerLife(s)||v>0)?2:0));
   if(profile.wish===o.id){p.stats.bienetre=statAfter(s,'bienetre',p.stats.bienetre,4);p.stats.liens=cap(p.stats.liens+3)}
   if(o.id==='student'&&profile.wish==='study'){p.stats.bienetre=cap(p.stats.bienetre-4);p.stats.liens=cap(p.stats.liens-2)}
   p.cash+=o.pay;lines.push({id:p.id,kind:e.kind,label:o.label,amount:o.pay});
   echoes.push(p.name+' · '+o.label+(o.pay?' +'+formatMoney(o.pay):'')+'.');
  }
  if(e.kind==='time'){
   if(o.id==='rest'){p.stats.energie=cap(p.stats.energie+(balanced(s)?12:5));if(balanced(s))p.stats.sante=cap(p.stats.sante+5);}
   else p.stats.liens=cap(p.stats.liens+4);
   echoes.push(p.name+' · '+o.label+'.');
  }
  if(e.kind==='extra'){
   p.cash+=o.pay;p.stats.energie=cap(p.stats.energie-o.fatigue);
   lines.push({id:p.id,kind:e.kind,label:o.label,amount:o.pay});
   echoes.push(p.name+' · '+o.label+' +'+formatMoney(o.pay)+', énergie −'+o.fatigue+'.');
  }
 }
 if(narrativePay){
  const actor=member(s,s.actorId);
  const casual=lines.some(l=>l.id===actor.id&&(l.kind==='extra'&&extraJobs(s,actor).some(o=>o.regular&&o.label===l.label)||careerLife(s)&&l.kind==='child'&&l.amount>0));
  if(casual){narrativePay=0;echoes.push('Le revenu courant réalisé remplace le revenu générique de cette décision.')}
  else{actor.cash+=narrativePay;echoes.push('Revenu du récit : +'+formatMoney(narrativePay)+'.')}
 }
 const parents=settleParents(s,echoes);
 const budget=account(s,lines,echoes,narrativePay,parents);
 if(s.lineage)for(const a of s.lineage.others){
  const v=homeView(s,a),people=residents(v);
  if(!people.length)continue;
  const separate=account(v,lines,[],0);
  const own=lines.filter(l=>people.some(p=>p.id===l.id));
  if(separate||own.length)a.home.years.push({year:s.year,lines:own,budget:separate});
  if(separate)echoes.push(homeTitle(s,a.id)+' · solde '+formatMoney(separate.balance)+'.');
 }
 for(const [p,t] of loads)if(t.free<0&&(budget||s.home.plans.some(e=>e.actorId===p.id)||t.elder)){
  p.stats.energie=cap(p.stats.energie+t.free);p.stats.bienetre=cap(p.stats.bienetre-4);p.stats.liens=cap(p.stats.liens-3);
  echoes.push(p.name+' · surcharge, énergie −'+(-t.free)+', bien-être −4, liens −3.');
 }
 const book={year:s.year,lines:s.lineage?lines.filter(l=>resident(s,member(s,l.id))):lines,budget};
 if(book.lines.length||budget)s.home.years.push(book);
 s.home.plans=[];return book;
}
const amount=v=>Number.isSafeInteger(v)&&v>=0&&v<=100000000;
export function validateHome(s){
 for(const p of s.family){
  if(p.houseJob!==undefined&&(!s.home||p.role!=='Conjoint'||!groups.spouse.includes(p.houseJob)))return false;
  if(p.residence!==undefined&&(!s.home||p.role!=='Enfant'||s.year-p.birthYear<18||!groups.residence.includes(p.residence)))return false;
 }
 if(!Object.hasOwn(s,'home'))return true;
 const h=s.home;
 if(!h||!Array.isArray(h.plans)||!Array.isArray(h.years)||h.years.length>62||h.plans.length>s.family.length*8)return false;
 if(h.mode!==undefined&&!Object.hasOwn(rates,h.mode))return false;
 if(h.policy!==undefined&&(!monetary(s)||!['historical','sandbox'].includes(h.policy)||h.policy==='historical'&&h.mode==='off'))return false;
 const seen=new Set();
 for(const e of h.plans){
  const p=member(s,e.id),a=member(s,e.actorId),key=e.kind==='budget'?'budget':e.kind+'|'+e.id;
  if(s.ended||!living(p)||!living(a)||!a.stats||e.year!==s.year||seen.has(key)||!Object.hasOwn(groups,e.kind)||!groups[e.kind].includes(e.value))return false;
  if(e.kind==='budget'&&h.policy==='historical'&&e.value==='off')return false;
  if(e.kind==='extra'&&['journees','services'].includes(e.value)&&!balanced(s,e.year))return false;
  if(['extra','time','budget','relief'].includes(e.kind)&&(p!==a||s.year-p.birthYear<18))return false;
  if(['child','share'].includes(e.kind)&&(!p.stats||!(p.parents.includes(a.id)||e.kind==='child'&&careerLife(s)&&p===a&&s.year-p.birthYear>=6&&s.year-p.birthYear<18)||p.birthYear>s.year))return false;
  if(e.kind==='child'&&p===a&&!['read','help','study','practice','student','stand'].includes(e.value))return false;
  if(e.kind==='spouse'&&(p.role!=='Conjoint'||p.partnerId!==a.id))return false;
  if(['support','residence'].includes(e.kind)&&!adultOptions(s,p,a,e.kind).some(o=>o.id===e.value))return false;
  seen.add(key);
 }
 let year=1883,opening=0,lastAid=1881;
 for(const b of h.years){
  if(!Number.isInteger(b.year)||b.year<=year||b.year>=s.year||!Array.isArray(b.lines)||b.lines.length>s.family.length*10)return false;
  year=b.year;if(b.budget?.aid){if(year-lastAid<3)return false;lastAid=year;}if(b.budget){const modern=monetary(s)&&b.year>=s.treasury.from;const adj=modern?b.budget.adjustment:0;if(modern&&(!amount(b.budget.prepaid)||b.budget.prepaid>Math.max(0,-(s.treasury.transactions.find(t=>t.year===b.year&&t.kind==='fuel')?.amount??0))))return false;if(!Number.isSafeInteger(adj)||Math.abs(adj)>1000000000||!validBudget(b.budget,s,opening+adj))return false;opening=b.budget.balance}
  for(const l of b.lines)if(!member(s,l.id)||!Object.hasOwn(groups,l.kind)||typeof l.label!=='string'||l.label.length>160||!amount(l.amount))return false;
 }
 return true;
}
