import {socialRules} from './social-rules.mjs';
import {keyAt} from './lignees.mjs';
import {localObject} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {occupation} from './metiers.mjs';
import {leisure} from './loisirs.mjs';

const person=(s,id)=>s.family.find(p=>p.id===id);
const present=(p,y)=>p?.stats&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y);
const machine=(s,y)=>localObject(s,'sewing',y);
const sizeLimit=x=>x.name==='Brassière de laine'?3:x.name==='Blouse d’enfant'?14:null;
const scarce=y=>y>=1914&&y<=1918||y>=1940;
const labels={reuse:'Retourner une veste usée',make:'Confectionner un vêtement',mend:'Raccommoder',sunday:'Préparer les habits du dimanche',work:'Renforcer la tenue de travail',pass:'Transmettre à un enfant plus jeune'};
const effects={reuse:{bienetre:3,liens:2},make:{bienetre:4},mend:{bienetre:2},sunday:{liens:4},work:{energie:4},pass:{liens:5}};
const art={reuse:6,make:3,mend:5,sunday:7,work:4,pass:6};
const price=(s,y,id)=>({reuse:1,make:5+(scarce(y)?2:0)-(machine(s,y)?2:0),mend:0,sunday:1,work:2,pass:0})[id];
function garment(s,p,y){
 const age=y-p.birthYear;
 if(age<3)return 'Brassière de laine';
 if(age<14)return 'Blouse d’enfant';
 if(y>=1941)return 'Veste en tissu de récupération';
 if(y<1914)return s.region==='village'?'Blouse de toile':'Veste de drap';
 return y<1930?'Gilet tricoté':'Veste à poches';
}
function replay(s,y,events){
 const pieces=[];
 for(const p of s.family.filter(p=>p.stats)){
  pieces.push({id:'base-'+p.id,owner:p.id,name:'Tenue de tous les jours',since:p.birthYear});
 }
 for(const e of events){
  if(e.id==='make')pieces.push({id:'made-'+e.year,name:garment(s,person(s,e.target),e.year),owner:e.target,since:e.year});
  if(['mend','pass','reuse'].includes(e.id)){
   const item=pieces.find(x=>x.id===e.piece);
   item.since=e.year;
   if(e.id==='pass')item.owner=e.target;
   if(e.id==='reuse')item.name='Veste retournée';
  }
 }
 return pieces.map(x=>{
  const owner=person(s,x.owner),age=y-owner.birthYear,limit=sizeLimit(x);
  const small=limit!==null&&age>=limit,storeYear=Math.max(owner.birthYear+(limit??0),x.since,s.socialFrom??y);
  const stored=socialRules(s,y)&&small&&(owner.deathYear===null||storeYear<=owner.deathYear);
  return {...x,worn:y-x.since>=3,small,stored,...(stored?{storedAt:storeYear,home:keyAt(s,owner,storeYear)}:{})};
 }).filter(x=>x.stored||present(person(s,x.owner),y));
}
function eligible(s,e,items){
 const y=e.year,p=person(s,e.target),actor=person(s,e.actorId);
 if(!present(p,y)||!present(actor,y)||actor.id!=='p0'&&y-actor.birthYear<6||!Object.hasOwn(labels,e.id))return false;
 const piece=items.find(x=>x.id===e.piece);
 if(e.id==='reuse')return y>=1941&&piece?.owner===p.id&&piece.worn&&piece.name.startsWith('Veste ')&&piece.name!=='Veste retournée';
 if(e.id==='mend')return piece?.owner===p.id&&piece.worn&&!piece.small;
 if(e.id==='pass'){
  if(!piece?.id.startsWith('made-')||piece.name==='Brassière de laine'&&y-p.birthYear>=3||piece.name==='Blouse d’enfant'&&y-p.birthYear>=14)return false;
  const donor=person(s,piece.owner);
  if(socialRules(s,y))return piece.stored&&sizeLimit(piece)!==null&&y-p.birthYear<sizeLimit(piece)&&donor.birthYear<p.birthYear&&
   donor.parents.length===2&&donor.parents.every(id=>p.parents.includes(id))&&piece.home===keyAt(s,p,y);
  return p.role==='Enfant'&&donor.role==='Enfant'&&y-p.birthYear<18&&donor.birthYear<p.birthYear&&donor.parents.some(id=>p.parents.includes(id));
 }
 if(e.piece!==null)return false;
 if(e.id==='work')return y-p.birthYear>=13&&p.id===actor.id&&s.vocations?.some(v=>v.actorId===p.id&&v.year<=y);
 return e.id!=='make'||!items.some(x=>x.owner===p.id&&x.id.startsWith('made-')&&!x.worn&&!x.small);
}
function describe(s,e){
 const p=person(s,e.target),y=e.year;
 return {...e,title:labels[e.id]+' · '+p.name,cost:price(s,y,e.id),art:art[e.id],delta:effects[e.id]};
}
export function wardrobe(s){
 const year=Math.min(s.year,lastYear(s)),events=s.clothes?.history??[],items=replay(s,year,events);
 const people=s.family.filter(p=>present(p,year)),offers=[];
 const job=occupation(s),sector=(job.training??job.work)?.job.sector;
 const clothes=sector==='Agriculture'?'Un tablier solide protège des ronces et de la terre.':sector==='Santé'?'On reprend les coutures de la blouse avant la prochaine lessive.':sector==='Artisanat'||sector==='Industrie'?'On double les coudes de la veste d’atelier.':'On recoud les boutons et on renforce les poches.';
 const l=leisure(s),reserve=Math.max(0,l.reserve-l.plannedCost);
 function add(p,id,story,item){
  const e={year,id,target:p.id,actorId:s.actorId,piece:item?.id??null};
  if(!eligible(s,e,items))return;
  const o=describe(s,e);if(item?.id.startsWith('made-'))story+=' · Confection de '+item.id.slice(5);offers.push({...o,story,blocked:o.cost>reserve});
 }
 if(!s.ended)for(const p of people){
  add(p,'make',garment(s,p,year)+' · '+(machine(s,year)?'La machine du foyer économise deux points de réserves.':'On reporte le patron sur l’étoffe et on assemble les pièces à la main.'));
  add(p,'sunday',s.region==='village'?'On brosse les souliers avant de gagner le bourg.':'On repasse le col pour la promenade du dimanche.');
  if(sector&&p.id===s.actorId&&p.war!=='mobilise')add(p,'work',sector+' · '+clothes);
  for(const item of items){
   if(item.owner===p.id){
    add(p,'reuse','On découd la veste et on retourne le drap pour montrer la face la moins usée.',item);
    add(p,'mend',item.name+' · Une pièce cousue sur l’endroit usé prolonge sa durée de vie.',item);
   }
   else add(p,'pass',item.name+' de '+person(s,item.owner).name+' · Le foyer reprend les ourlets pour ajuster le vêtement.',item);
  }
 }
 return {year,items:items.filter(x=>!x.stored),reserveItems:items.filter(x=>x.stored),people,offers,reserve,history:events.map(e=>describe(s,e)),plan:s.clothes?.plan?describe(s,s.clothes.plan):null};
}
export function planClothes(s,year,actorId,choice){
 if(s.ended||s.year!==year||s.actorId!==actorId)throw Error('Choix périmé.');
 const o=choice&&wardrobe(s).offers.find(x=>x.id===choice.id&&x.target===choice.target&&x.piece===choice.piece&&!x.blocked);
 if(choice===null?!s.clothes?.plan:!o)throw Error('Action indisponible.');
 const n=structuredClone(s);n.clothes??={history:[],plan:null};
 n.clothes.plan=o?{year,actorId,id:o.id,target:o.target,piece:o.piece}:null;
 return n;
}
export function settleClothes(s,echoes){
 const e=s.clothes?.plan;if(!e)return;
 s.clothes.plan=null;
 const o=describe(s,e);
 if(o.cost>funds(s)||!eligible(s,e,replay(s,s.year,s.clothes.history))){
  echoes.push(o.title+' · reporté sans débit.');return;
 }
 adjustFunds(s,-(o.cost));
 const p=person(s,e.target);
 for(const [k,v] of Object.entries(o.delta))p.stats[k]=statAfter(s,k,p.stats[k],v);
 s.clothes.history.push({...e,cost:o.cost});
 echoes.push('Garde-robe · '+o.title+' · '+(o.cost?'−'+amountText(s,o.cost):'gratuit')+'.');
}
export function validateClothes(s){
 if(!Object.hasOwn(s,'clothes'))return true;
 const c=s.clothes;
 if(!c||!Array.isArray(c.history)||c.history.length>62||c.plan!==null&&(!c.plan||s.ended||c.plan.year!==s.year||Object.hasOwn(c.plan,'cost')))return false;
 const past=[];let last=1883;
 for(const e of c.history){
  if(!e||!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!eligible(s,e,replay(s,e.year,past))||e.cost!==price(s,e.year,e.id))return false;
  past.push(e);last=e.year;
 }
 return c.plan===null||eligible(s,c.plan,replay(s,s.year,past));
}
