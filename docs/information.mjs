import {localObject} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {housing} from './logement.mjs';
import {market} from './commerces.mjs';
import {careCommitment} from './hygiene.mjs';
import {foodCommitment} from './alimentation.mjs';
import {travelCommitment} from './transports.mjs';

export const infoSources=[
 ['BnF · Les principaux quotidiens','https://gallica.bnf.fr/selections/fr/html/les-principaux-quotidiens'],
 ['Musée de La Poste · Chronologie des communications','https://centrederessources.museedelaposte.fr/fr/notice/13266-postes-telegraphes-telephones-en-france-une-chronologie-illustree-du-xixeme-siecle-3841cc8b-1b96-47cb-9c2a-976f762f2c1a'],
 ['Musée de La Poste · Correspondance illustrée','https://collections.museedelaposte.fr/fr/notice/po-es-994-32-collection-d-enveloppes-et-cartes-postales-illustrees-par-un-facteur-de-paris-33-adressees-a-son-ami-alphonse-perrault-a-sceaux-debut-du-siecle-89adb114-02ff-4ea4-871f-20fa04d90cfc'],
 ['Musée de La Poste · Carte-télégramme de 1883','https://collections.museedelaposte.fr/fr/notice/2014-0-259-carte-pneumatique-paris-1883-b0ab6239-af35-402b-b718-4c685bf65216'],
 ['Musée de La Poste · Cabine téléphonique','https://collections.museedelaposte.fr/fr/notice/2006-0-52-cabine-telephonique-d04698c7-c6a8-4da6-827c-e82a86e5bb66'],
 ['Musée de la Libération de Paris · Les médias dans les années 1930 et 1940','https://www.museeliberation-leclerc-moulin.paris.fr/ressources/ressource-pour-les-scolaires/les-medias-dans-les-annees-1930-et-1940-article'],
 ['Archives du Pas-de-Calais · Censure et censure !','https://www.archivespasdecalais.fr/layout/set/print/Decouvrir/Chroniques-de-la-Grande-Guerre/A-l-ecoute-des-temoins/A-l-ecoute-des-temoins/1915/Censure-et-censure'],
 ['Musée de la Résistance en ligne · Écoute des radios','https://www.museedelaresistanceenligne.org/expo.php?expo=64&sstheme=117&stheme=33&theme=7'],
 ['Musée de la Libération de Paris · Une du 25 août 1944','https://www.museeliberation-leclerc-moulin.paris.fr/ressources/ressource-pour-les-scolaires/eclairage-sur-une-oeuvre-la-liberation-de-paris']
];
const option=(id,title,cost,delta,story,art,extra={})=>({id,title,cost,delta,story,art,...extra});
const options=[
 option('press','Lire le journal',1,{savoir:4},'On se rassemble autour des feuilles imprimées, des nouvelles locales aux annonces du quotidien.',0),
 option('letter','Écrire une lettre',1,{liens:4,habilete:2},'On prend le temps de remplir plusieurs pages avant de cacheter l’enveloppe.',1,{message:true,ordinary:true}),
 option('postcard','Envoyer une carte postale',1,{liens:3,bienetre:2},'On choisit une vue et quelques mots. Le timbre trouve sa place au coin de la carte.',2,{message:true,ordinary:true}),
 option('telegram','Envoyer un télégramme',4,{liens:3,habilete:1},'Au bureau des postes et télégraphes, chaque mot compte. Le foyer choisit une formulation concise.',3,{message:true,restricted:true}),
 option('phone','Téléphoner depuis le bureau de poste',4,{liens:4,bienetre:2},'Il faut attendre que la communication soit établie avant d’entendre une voix à distance.',4,{message:true,since:1900,ruralSince:1920,restricted:true}),
 option('guestRadio','Écouter la TSF chez un voisin',0,{savoir:4,liens:2},'Le poste du voisin attire quelques auditeurs. Chacun écoute puis commente ce qu’il a compris.',5,{since:1922,ruralSince:1930,withoutRadio:true}),
 option('compare','S’interroger sur les nouvelles',0,{savoir:4},'Les nouvelles imprimées, les témoignages et les conversations ne concordent pas toujours. La famille mesure combien les informations peuvent être incomplètes.',0,{war:true})
];
export const topics=[
 {id:'give',label:'Donner de ses nouvelles',text:'Nous pensons à vous. La famille vous envoie de ses nouvelles.'},
 {id:'ask',label:'Prendre des nouvelles',text:'Comment allez-vous ? Nous espérons recevoir de vos nouvelles.'},
 {id:'practical',label:'Affaire pratique',text:'Merci de nous confirmer quand nous pourrons nous rencontrer.'}
];
const milestones=[
 [1900,'Les cartes illustrées circulent de plus en plus',2],
 [1914,'La censure de la presse en temps de guerre',6],
 [1921,'Premières émissions régulières de radio',5],
 [1922,'Radiola : naissance d’une station privée',5],
 [1940,'L’information officielle sous contrôle',7],
 [1944,'La Libération transforme la presse',8]
];
const lookup=id=>options.find(o=>o.id===id);
const topic=id=>topics.find(o=>o.id===id);
const person=(s,id)=>s.family.find(p=>p.id===id);
const occupied=y=>y>=1940&&y<=1944;
const war=y=>y>=1914&&y<=1918||occupied(y);
const radioOwned=(s,y)=>localObject(s,'radio',y);
const present=(s,id,y)=>{const p=person(s,id);return !!p?.stats&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&(p.id==='p0'||y-p.birthYear>=6)&&(p.deathYear===null||p.deathYear>=y)};
function coverage(s,o,y){
 return y>=(o.since??1884)&&(s.region!=='village'||y>=(o.ruralSince??1884))
 &&(!o.ordinary||y<1940)&&(!o.restricted||!occupied(y))&&(!o.withoutRadio||!radioOwned(s,y))&&(!o.war||war(y));
}
export function neighbourhoodMedia(s,y){
 return {phone:coverage(s,lookup('phone'),y),radio:radioOwned(s,y)?'home':coverage(s,lookup('guestRadio'),y)?'neighbour':null};
}
function allowed(s,o,y,id){
 return !!o&&present(s,id,y)&&coverage(s,o,y);
}
function price(s,o,y){return o.cost+(o.cost>0&&war(y)?1:0)}
function describe(s,o,y,id=s.actorId){
 const age=y-person(s,id).birthYear;
 if(age<6)return {...o,delta:{liens:o.delta.liens??2},story:'Les adultes du foyer s’en chargent. '+o.story,cost:price(s,o,y)};
 if(age<10)return {...o,story:'Un adulte accompagne tes premiers essais. '+o.story,cost:price(s,o,y)};
 const story=o.id==='press'&&war(y)?'Les nouvelles imprimées sont contrôlées et parfois lacunaires. Les lecteurs ne disposent pas de toute l’information.':o.story;
 return {...o,story,cost:price(s,o,y)};
}
function messageFor(o,t){
 if(!o.message||!topic(t))return null;
 const short={give:'Famille va bien. Pensons à vous.',ask:'Donnez nouvelles dès que possible.',practical:'Confirmez date de rencontre.'};
 const spoken={give:'Allô ? Nous allons bien, et vous ?',ask:'Allô ? Comment allez-vous depuis notre dernière lettre ?',practical:'Allô ? Pourriez-vous confirmer le jour de notre rencontre ?'};
 return o.id==='telegram'?short[t]:o.id==='phone'?spoken[t]:topic(t).text;
}
export function infoMessage(o,t){return messageFor(o,t)}

function record(s,e){const o=lookup(e.id);return {...describe(s,o,e.year,e.actorId),...e,topicLabel:topic(e.topic)?.label??null,example:messageFor(o,e.topic),name:e.year-person(s,e.actorId).birthYear<6?'Famille de '+person(s,e.actorId).name:person(s,e.actorId).name}}
export function infoCommitment(s){const o=lookup(s.info?.plan?.id);return o?price(s,o,s.year):0}
export function information(s){
 const year=Math.min(s.year,lastYear(s)),home=housing(s);
 const committed=careCommitment(s)+foodCommitment(s)+travelCommitment(s)+(home.plan?.cost??0)+(s.order?.mode==='reserve'?(market(s).order?.reserve??0):0);
 const reserve=Math.max(0,funds(s)-committed);
 return {year,war:war(year),occupied:occupied(year),radio:radioOwned(s,year),warMail:year>=1940,
  reserve,committed,offers:options.filter(o=>allowed(s,o,year,s.actorId)).map(o=>({...describe(s,o,year),blocked:price(s,o,year)>reserve})),
  plan:s.info?.plan?record(s,s.info.plan):null,history:(s.info?.history??[]).map(e=>record(s,e)),
  milestones:milestones.filter(m=>m[0]<=year).map(([year,title,i])=>({year,title,source:infoSources[i]}))};
}
export function planInfo(s,year,actorId,id,subject='give'){
 if(s.ended||year!==s.year||actorId!==s.actorId||!present(s,actorId,year))throw Error('Choix périmé.');
 const m=information(s),o=lookup(id);
 if(id===null?!m.plan:!m.offers.some(x=>x.id===id&&!x.blocked)||o.message&&!topic(subject))throw Error('Communication indisponible.');
 const n=structuredClone(s);n.info??={plan:null,history:[]};
 n.info.plan=id===null?null:{id,year,actorId,topic:o.message?subject:null};return n;
}
export function settleInfo(s,echoes){
 if(!s.info?.plan)return;
 const e=s.info.plan,o=lookup(e.id),cost=price(s,o,s.year);s.info.plan=null;
 if(!allowed(s,o,s.year,e.actorId)||funds(s)<cost){
  echoes.push('Information · '+o.title+' reporté, aucun débit.');return;
 }
 adjustFunds(s,-(cost));
 const p=person(s,e.actorId);
 const action=record(s,e);
 for(const [k,v] of Object.entries(action.delta))p.stats[k]=statAfter(s,k,p.stats[k],v);
 s.info.history.push({...e,cost});
 echoes.push('Information · '+action.name+' · '+o.title+(e.topic?' · '+topic(e.topic).label:'')+' · '+(cost?'−'+amountText(s,cost):'gratuit')+'. '+action.story);
}
function validSubject(o,e){return o.message?!!topic(e.topic):e.topic===null}
export function validateInfo(s){
 if(!Object.hasOwn(s,'info'))return true;
 const t=s.info;if(!t||!Array.isArray(t.history)||t.history.length>62)return false;
 let last=1883;
 for(const e of t.history){
  const o=lookup(e.id);
  if(!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!allowed(s,o,e.year,e.actorId)||!validSubject(o,e)||e.cost!==price(s,o,e.year))return false;
  last=e.year;
 }
 const e=t.plan,o=lookup(e?.id);
 return e===null||!!(!s.ended&&e?.year===s.year&&allowed(s,o,e.year,e.actorId)&&validSubject(o,e));
}
