import {residents,houseHistory,homeKey,homeAt} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {priceAt,indexed} from './economie.mjs';
import {careCommitment} from './hygiene.mjs';
import {lastYear} from './calendrier.mjs';
import {housing} from './logement.mjs';
import {market} from './commerces.mjs';

export const foodSources=[
 ['Archives du Pas-de-Calais · La carte du pain en 1917','https://www.archivespasdecalais.fr/Decouvrir/Chroniques-de-la-Grande-Guerre/A-l-ecoute-des-temoins/A-l-ecoute-des-temoins/1917/La-carte-du-pain-vue-par-la-presse'],
 ['Musée de la Résistance en ligne · Mesures de rationnement de 1940','https://museedelaresistanceenligne.org/media149-Article-iLe-Petit-Dauphinois-i-du-23-septembre-1940-sur-les-nouvelles-mesures-de-rationnement'],
 ['Musée de la Résistance en ligne · Le ravitaillement en 1945','https://museedelaresistanceenligne.org/media4077-Le-centre-de-ravitaillement-aprs-la-manifestation-doctobre-1944'],
 ['BnF · La Cuisine des familles','https://catalogue.bnf.fr/ark:/12148/cb327534194'],
 ['BnF · Nicolas Appert et la conservation','https://catalogue.bnf.fr/ark:/12148/cb17879809f']
];
const option=(id,title,cost,delta,story,art,extra={})=>({id,title,cost,delta,story,art,...extra});
const options=[
 option('shared','Préparer des repas familiaux',0,{liens:4,bienetre:3},'La soupière trône au milieu de la table. On raconte les nouvelles de la journée.',0),
 option('market','Faire le marché',3,{habilete:3,bienetre:4},'On compare les étals et on rapporte un panier de produits de saison.',1),
 option('preserve','Préparer des provisions pour l’hiver',3,{habilete:5},'Des bocaux étiquetés rejoignent les provisions rangées dans le garde-manger.',2,{stock:true}),
 option('garden','Récolter au potager familial',0,{habilete:4,liens:3},'Les légumes du jardin garnissent le panier et rejoignent la cuisine.',3,{garden:true}),
 option('feast','Organiser un repas de fête',8,{liens:7,bienetre:6},'On sort la plus belle nappe. Un plat du dimanche et une douceur rassemblent les convives.',4,{peace:true}),
 option('ration','Organiser le ravitaillement',0,{habilete:4,liens:3},'Les coupons et le panier sont préparés avant de partir à la boutique. La famille s’entraide.',5,{ration:true})
];
const lookup=id=>options.find(o=>o.id===id);
export function rationPeriod(y){return y>=1940?'second':y>=1917&&y<=1918?'first':null}
const wartime=y=>y>=1914&&y<=1918||y>=1940;
const installed=(s,id,y)=>houseHistory(s,y).some(e=>e.id===id&&e.year<y)??false;
const person=(s,id)=>s.family.find(p=>p.id===id);
const eligible=(s,o,y)=>!!o&&(!o.garden||installed(s,'garden',y))&&(!o.peace||!wartime(y))&&(!o.ration||!!rationPeriod(y));
const actorAllowed=(s,id,y)=>{const p=person(s,id);return !!p?.stats&&p.birthYear<=y&&(p.id==='p0'||y-p.birthYear>=6)&&(p.deathYear===null||p.deathYear>=y)};
export function foodResidents(s){
 if(s.lineage)return residents(s);
 return s.family.filter(p=>p.deathYear===null&&p.birthYear!==null&&p.birthYear<=s.year&&(p.role==='Conjoint'?!p.unionEnd&&person(s,p.partnerId)?.residence!=='leave':p.residence!=='leave'));
}
export function foodBudget(s,count,houseFood,covered=0){
 const children=Math.max(0,foodResidents(s).filter(p=>s.year-p.birthYear<14).length-covered);
 const childSaving=priceAt(s,Math.min(count,children)*20);
 const base=priceAt(s,count*(!indexed(s)&&s.year>=1940?85:65))-childSaving;
 const gardenSaving=Math.min(base,Math.max(0,priceAt(s,-houseFood)));
 const pantry=s.food?.history.some(e=>e.id==='preserve'&&e.year===s.year-1&&homeAt(s,e.year)===homeKey(s))?Math.min(priceAt(s,10),base-gardenSaving):0;
 return {base,childSaving,gardenSaving,pantrySaving:pantry,total:base-gardenSaving-pantry};
}
const menus=[
 ['Printemps','Soupe aux poireaux, pain et œufs','Radis, fromage et pain'],
 ['Été','Haricots verts, pommes de terre, fruit de saison','Salade, pain et fruit'],
 ['Automne','Potée de chou et pommes de terre','Soupe de légumes, pain'],
 ['Hiver','Soupe de haricots secs, pain et compote','Pommes de terre, légumes de garde']
];
const rationMenus=[
 ['Printemps','Soupe de légumes disponibles et pain selon arrivages','Légumes du marché selon arrivages'],
 ['Été','Légumes du jardin ou du marché, pain','Fruits et légumes quand disponibles'],
 ['Automne','Pommes de terre, chou, céréales selon disponibilité','Soupe du foyer'],
 ['Hiver','Légumes de garde, légumineuses et pain selon arrivages','Soupe, provisions conservées']
];
export function foodCommitment(s){return lookup(s.food?.plan?.id)?.cost??0}
function mealEffects(s,o,id){
 if(s.year-person(s,id).birthYear>=6||!o.delta.habilete)return o.delta;
 const {habilete,...rest}=o.delta;
 return {...rest,liens:rest.liens??2};
}
export function food(s){
 const year=Math.min(s.year,lastYear(s)),h=housing(s);
 const committed=careCommitment(s)+(h.plan?.cost??0)+(s.order?.mode==='reserve'?(market(s).order?.reserve??0):0);
 const reserve=Math.max(0,funds(s)-committed);
 const ration=rationPeriod(year);
 const examples=(ration?rationMenus:menus).map(([season,lunch,dinner])=>({season,
  noon:!ration&&s.wealth==='aise'?lunch+' · plat de viande ou poisson selon les moyens':lunch,
  evening:!ration&&s.region==='village'&&season==='Été'?'Légumes du potager ou du marché, pain et fromage':dinner}));
 return {year,ration,war:wartime(year),examples,breakfast:ration?'Pain selon arrivages, boisson de substitution selon disponibilité':s.region==='village'?'Pain, lait ou café selon les habitudes':'Pain et café ou lait selon les moyens',
  garden:installed(s,'garden',year),hens:installed(s,'hens',year),reserve,committed,
  budget:foodBudget(s,foodResidents(s).length,h.food),count:foodResidents(s).length,
  offers:options.filter(o=>eligible(s,o,year)).map(o=>({...o,delta:mealEffects(s,o,s.actorId),blocked:o.cost>reserve})),
  plan:s.food?.plan?{...lookup(s.food.plan.id),...s.food.plan}:null,
  history:(s.food?.history??[]).map(e=>({...lookup(e.id),...e,name:person(s,e.actorId).name}))
 };
}
export function planFood(s,year,actorId,id){
 if(s.ended||year!==s.year||actorId!==s.actorId||!actorAllowed(s,actorId,year))throw Error('Choix périmé.');
 const m=food(s);
 if(id===null?!m.plan:!m.offers.some(o=>o.id===id&&!o.blocked))throw Error('Préparation indisponible.');
 const n=structuredClone(s);n.food??={plan:null,history:[]};
 n.food.plan=id===null?null:{id,year,actorId};return n;
}
export function settleFood(s,echoes){
 if(!s.food?.plan)return;
 const e=s.food.plan,o=lookup(e.id);s.food.plan=null;
 if(!eligible(s,o,s.year)||!actorAllowed(s,e.actorId,s.year)||funds(s)<o.cost){
  echoes.push('Alimentation · '+o.title+' reporté, aucun débit.');return;
 }
 adjustFunds(s,-(o.cost));
 const p=person(s,e.actorId);
 for(const [k,v] of Object.entries(mealEffects(s,o,e.actorId)))p.stats[k]=statAfter(s,k,p.stats[k],v);
 s.food.history.push({...e,cost:o.cost});
 echoes.push('Alimentation · '+o.title+' · '+(o.cost?'−'+amountText(s,o.cost):'gratuit')+'. '+o.story);
}
export function validateFood(s){
 if(!Object.hasOwn(s,'food'))return true;
 const f=s.food;
 if(!f||!Array.isArray(f.history)||f.history.length>62)return false;
 let last=1883;
 for(const e of f.history){
  const o=lookup(e.id);
  if(!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!eligible(s,o,e.year)||!actorAllowed(s,e.actorId,e.year)||e.cost!==o.cost)return false;
  last=e.year;
 }
 const e=f.plan;
 return e===null||!!(!s.ended&&e?.year===s.year&&eligible(s,lookup(e.id),e.year)&&actorAllowed(s,e.actorId,e.year));
}
