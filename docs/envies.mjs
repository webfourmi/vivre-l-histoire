// Des envies fictives, facultatives, liées aux actions et catalogues existants.
import {personality} from './personnalites.mjs';
import {leisure} from './loisirs.mjs';
import {market} from './commerces.mjs';
import {housing} from './logement.mjs';
import {homeKey,residents} from './lignees.mjs';
import {priceUnits} from './ressources.mjs';
import {relationTargets,relationAvailable,actionsFor} from './relations.mjs';

const leisureIds=['reading','walk','winter','season-shade','recovery-winter','recovery-spring','season-knit','season-window','season-sow','guinguette','feast','cinema','accordion-evening','gramophone-evening','phonograph-evening','radio'];
const wishes={
 reading:'J’aimerais m’accorder une soirée pour lire.',
 walk:'J’ai envie de prendre l’air et de changer de décor.',
 winter:'J’aimerais rire et jouer avec les miens.',
 'season-shade':'J’aimerais un moment de tranquillité cet été.',
 'recovery-winter':'J’aimerais une veillée tranquille au chaud.',
 'recovery-spring':'J’aimerais retrouver mon rythme au printemps.',
 'season-knit':'J’aimerais partager un ouvrage avec d’autres personnes.',
 'season-window':'J’aimerais voir fleurir mes jardinières.',
 'season-sow':'J’aimerais mettre les mains dans la terre.',
 guinguette:'J’aimerais aller danser et écouter de la musique.',
 feast:'J’aimerais profiter de la fête du village.',
 cinema:'J’aimerais découvrir une histoire au cinéma.',
 'accordion-evening':'J’aimerais écouter de l’accordéon avec les miens.',
 'gramophone-evening':'J’aimerais écouter quelques disques.',
 'phonograph-evening':'J’aimerais écouter le phonographe.',
 radio:'J’aimerais écouter les nouvelles ensemble.',
 'couple-time':'J’aimerais passer un vrai moment à deux.'
};
const tastes={lecture:['reading','cinema','radio'],jardin:['season-sow','season-window','walk'],nature:['walk','season-sow','season-window'],voyages:['walk','season-shade'],danse:['guinguette','feast','winter'],musique:['accordion-evening','gramophone-evening','phonograph-evening','feast','winter'],dessin:['walk','reading'],théâtre:['cinema','feast','reading']};
const gifts={lecture:['book','typewriter'],jardin:['basket','sewing'],nature:['bike','basket'],voyages:['bike','trunk','camera'],danse:['accordion','gramophone'],musique:['accordion','phonograph','gramophone'],dessin:['camera','book','sewing'],théâtre:['radio','book']};
const houseIds=['bed','stove','desk','water','power','move','own','garden','hens','kitchen','pantry','washroom','draught','salon','extension','extension2'];
const objectIds=[...new Set(['sewing','book','slate','top',...Object.values(gifts).flat()])];
const get=(s,id)=>s.family.find(p=>p.id===id);
const coupleDone=(s,id,y)=>s.relations?.entries.some(e=>e.year===y&&e.actorId===id&&['couple-time','couple-project','couple-reconcile'].includes(e.actionId));
const seasonalDone=(s,id,y,w)=>s.leisure?.history.some(e=>e.year===y&&e.actorId===id&&e.id===w);
const projectDone=(s,p,actor,y)=>p.kind==='housing'?s.dwelling?.history.some(e=>e.year===y&&e.id===p.id&&(e.foyer??'p0')===p.foyer):s.objects.some(o=>o.year===y&&o.originId===actor&&o.purchase?.id===p.id);
function wishFor(s,p,a){
 const l=leisure(s),candidates=l.offers.filter(o=>leisureIds.includes(o.id)&&!o.recoveryBlocked);
 const partner=get(s,p.partnerId),target=relationTargets(s).find(t=>t.id===partner?.id);
 if(s.age>=21&&partner?.deathYear===null&&s.year%3===0){
  return {id:'couple-time',text:wishes['couple-time'],view:'relations',planned:!!coupleDone(s,p.id,s.year),blocked:!target||!actionsFor(target).some(o=>o.couple&&relationAvailable(s,target,o)),action:'Passer du temps avec '+partner.name};
 }
 const preferred=tastes[a.taste]??['reading','walk','winter'];
 const pool=preferred.filter(id=>candidates.some(o=>o.id===id));
 const fallback=['walk','winter','season-shade','recovery-winter','recovery-spring','reading'].filter(id=>candidates.some(o=>o.id===id));
 const ids=s.year%3===1&&fallback.length?fallback:pool.length?pool:fallback;
 const id=ids[(s.year-p.birthYear)%ids.length],o=candidates.find(o=>o.id===id);
 if(!o)return null;
 return {id,text:wishes[id],view:'seasons',planned:l.plans.some(x=>x.id===id&&x.actorId===p.id&&!x.recoveryBlocked),action:o.title+' · '+o.season,season:o.season,blocked:o.blocked};
}
function projectFor(s,a,h,p){
 const people=residents(s).length;
 const options=h.projects.filter(o=>houseIds.includes(o.id)&&!o.locked);
 const house=s.age>=18&&people>h.rooms*2?options.find(o=>['move','extension','extension2'].includes(o.id)):null;
 const products=market(s),stock=products.stock.filter(o=>!o.owner&&!o.missing);
 const preference=s.age<14?['book','slate','top']:a.trait==='Prévoyance'||a.trait==='Patience'?['sewing',...(gifts[a.taste]??[])]:[...(gifts[a.taste]??[]),'sewing','book'];
 const previous=s.journal.findLast(j=>j.actorId===p.id)?.desires?.project;
 const ongoing=previous&&!previous.done&&previous.foyer===homeKey(s)?previous:null;
 const item=(ongoing?.kind==='object'?stock.find(o=>o.id===ongoing.id):null)??preference.map(id=>stock.find(o=>o.id===id)).find(Boolean);
 const affordableHome=house??(ongoing?.kind==='housing'?options.find(o=>o.id===ongoing.id):null)??(s.age>=18&&!item?['bed','stove','desk','water','power','own','garden','hens','kitchen','pantry','washroom','draught','salon','extension','extension2'].map(id=>options.find(o=>o.id===id)).find(Boolean):null);
 if(affordableHome)return {kind:'housing',id:affordableHome.id,foyer:homeKey(s),label:affordableHome.label,view:'dwelling',cost:priceUnits(s,affordableHome.cost),cash:Math.max(0,s.treasury.cash),personal:null,planned:h.plan?.id===affordableHome.id};
 if(item)return {kind:'object',id:item.id,foyer:homeKey(s),label:item.label,view:'shops',cost:item.price,cash:Math.max(0,s.treasury.cash),personal:p.cash,planned:products.order?.id===item.id};
 return null;
}
export function desires(s){
 if(s.ended||!s.lineage||s.age<6)return null;
 const p=get(s,s.actorId),a=personality(s,p),h=housing(s);
 const concern=s.stats.sante<35?{text:'Ma santé me préoccupe. Je voudrais pouvoir me soigner.',view:'care',label:'Soins'}:
 s.stats.energie<35?{text:'Je me fatigue trop. Il faudrait ménager mes forces.',view:'household',label:'Organisation du foyer'}:
 s.treasury.cash<0?{text:'La caisse est à découvert. Comment équilibrer les prochaines dépenses ?',view:'resources',label:'Ressources'}:
 residents(s).length>h.rooms*2?{text:'Nous manquons de place à la maison.',view:'dwelling',label:'Logement'}:
 s.stats.liens<35?{text:'Mes proches me manquent.',view:'relations',label:'Vie sociale'}:null;
 return {wish:wishFor(s,p,a),concern,project:projectFor(s,a,h,p)};
}
// Le bonus n'est appliqué qu'après règlement effectif des activités et des achats.
export function settleDesires(before,after,apply,echoes){
 const d=desires(before);if(!d)return null;
 const y=before.year,id=before.actorId,w=d.wish,p=d.project;
 const result={};
 if(w){
  const done=!!(w.id==='couple-time'?coupleDone(after,id,y):seasonalDone(after,id,y,w.id));
  result.wish={id:w.id,done};
  if(done){apply({bienetre:2});echoes.push('Envie réalisée · '+w.action+'.')}
 }
 if(p){
  const done=!!projectDone(after,p,id,y);
  result.project={kind:p.kind,id:p.id,foyer:p.foyer,done};
  if(done){apply({bienetre:3});echoes.push('Projet réalisé · '+p.label+'.')}
 }
 return Object.keys(result).length?result:null;
}
export function validateDesires(s,j){
 if(!Object.hasOwn(j,'desires'))return true;
 const d=j.desires;
 if(!s.lineage||j.year<s.lineage.from||j.year-get(s,j.actorId).birthYear<6||!d||typeof d!=='object'||Array.isArray(d)||!Object.keys(d).length||Object.keys(d).some(k=>!['wish','project'].includes(k)))return false;
 if(Object.hasOwn(d,'wish')){
  const w=d.wish;
  if(!w||!Object.hasOwn(wishes,w.id)||typeof w.done!=='boolean'||w.done!==!!(w.id==='couple-time'?coupleDone(s,j.actorId,j.year):seasonalDone(s,j.actorId,j.year,w.id)))return false;
 }
 if(Object.hasOwn(d,'project')){
  const p=d.project;
  if(!p||!['housing','object'].includes(p.kind)||!(p.kind==='housing'?houseIds:objectIds).includes(p.id)||!get(s,p.foyer)||typeof p.done!=='boolean')return false;
  if(p.done!==!!projectDone(s,p,j.actorId,j.year))return false;
 }
 return true;
}
