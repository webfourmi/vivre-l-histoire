import {localObject} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {housing} from './logement.mjs';
import {market} from './commerces.mjs';
import {careCommitment} from './hygiene.mjs';
import {foodCommitment} from './alimentation.mjs';

export const travelSources=[
 ['Paris Musées · Fiacre à Paris','https://www.parismuseescollections.paris.fr/fr/musee-carnavalet/oeuvres/fiacre-taximetre-compagnie-generale-des-voitures-a-paris-place-saint'],
 ['RATP · Première ligne de métro','https://www.ratp.fr/decouvrir/patrimoine/histoire-metro-ligne-1'],
 ['RATP · 120 ans de l’autobus parisien','https://ratpgroup.com/fr/medias-et-publications/actualites/120-ans-bus-paris/'],
 ['Ville de Paris · Les bus parisiens','https://www.paris.fr/pages/les-bus-parisiens-cinq-siecles-d-histoire-16339'],
 ['Débat public · Histoire du tramway parisien','https://cpdp.debatpublic.fr/cpdp-extension-tram-paris/docs/pdf/dossier-mo/section-2.pdf#page=2'],
 ['SNCF · Trafic historique de voyageurs','https://ressources.data.sncf.com/explore/dataset/trafic-de-voyageurs-et-marchandises-depuis-1841/'],
 ['Archives de Maine-et-Loire · Vie sous l’Occupation','https://archives.maine-et-loire.fr/fileadmin/decouvrir_apprendre/offre_pedagogique/fiches_pedagogiques/19-vie_occupation.pdf#page=5'],
 ['Ville de Chamonix · Déplacements sous l’Occupation','https://chamonix-sous-l-occupation.chamonix.fr/index.php/deplacement/locomotion']
];
const option=(id,title,cost,duration,delta,story,art,extra={})=>({id,title,cost,duration,delta,story,art,...extra});
const options=[
 option('walk','À pied',0,45,{energie:-2},'Les rues ou les chemins familiers défilent au rythme des pas.',0),
 option('bike','À bicyclette',1,20,{energie:2},'Les roues franchissent les pavés et les chemins. On laisse le vélo près de l’entrée.',1,{bike:true,minAge:10}),
 option('fiacre','En fiacre',7,25,{bienetre:3,energie:2},'Le cocher guide le cheval au milieu de la circulation. Les sabots résonnent sur les pavés.',2,{region:'paris',until:1913}),
 option('cart','En carriole',2,50,{liens:2,energie:1},'Le voisin fait une place entre les paniers. La carriole cahote jusqu’au bourg.',3,{region:'village'}),
 option('tram','En tramway',2,25,{energie:2},'Le véhicule suit les rails du boulevard. Les voyageurs descendent à proximité des commerces.',4,{region:'paris',until:1936}),
 option('metro','En métro',2,20,{energie:3},'Les marches descendent sous la rue. Le bruit de la rame annonce le prochain arrêt.',5,{region:'paris',since:1900}),
 option('train','En train',7,75,{savoir:3,liens:2},'Le contrôleur vérifie les billets. Derrière la vitre, les paysages changent à mesure que le train s’éloigne.',6,{regional:true}),
 option('bus','En autobus ou autocar',3,30,{energie:2},'On monte à bord et le véhicule poursuit sa tournée d’arrêt en arrêt.',7,{since:1906,ruralSince:1925}),
 option('auto','En automobile avec chauffeur',10,25,{energie:4,bienetre:3},'Le véhicule motorisé attire encore les regards. La famille a organisé un trajet exceptionnel.',8,{since:1910,ruralSince:1925,fuel:true})
];
export const purposes=[
 {id:'daily',label:'Déplacement du quotidien',story:'Le foyer organise le trajet vers les activités ordinaires.',delta:{habilete:1}},
 {id:'market',label:'Aller au marché ou faire des démarches',story:'Le déplacement facilite les achats et les démarches du foyer.',delta:{habilete:2}},
 {id:'visit',label:'Rendre visite à des proches',story:'Ce trajet permet de maintenir les liens avec les proches.',delta:{liens:4}}
];
const milestones=[
 [1900,'Le métro parisien ouvre sa première ligne',1],
 [1906,'Le premier autobus motorisé parisien entre en service',2],
 [1937,'Le tramway disparaît de Paris intra-muros',4],
 [1940,'Réquisitions et pénuries de carburant bouleversent les trajets',6]
];
const lookup=id=>options.find(o=>o.id===id);
const goal=id=>purposes.find(o=>o.id===id);
const person=(s,id)=>s.family.find(p=>p.id===id);
const war=y=>y>=1914&&y<=1918||y>=1940&&y<=1944;
const fuel=y=>y>=1940&&y<=1944;
const bikeOwned=(s,y)=>localObject(s,'bike',y);
const present=(s,id,y)=>{const p=person(s,id);return !!p?.stats&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&(p.id==='p0'||y-p.birthYear>=6)&&(p.deathYear===null||p.deathYear>=y)};
function serves(s,o,y){
 return (!o.region||o.region===s.region)&&y>=(o.since??1884)&&y<=(o.until??1945)
 &&(s.region!=='village'||y>=(o.ruralSince??1884))&&(!o.fuel||!fuel(y))
}
export const streetTraffic=(s,y)=>options.filter(o=>!o.bike&&serves(s,o,y)).map(o=>o.id);
function available(s,o,y,id){
 return !!o&&present(s,id,y)&&serves(s,o,y)&&(!o.bike||bikeOwned(s,y)&&y-person(s,id).birthYear>=o.minAge);
}
function price(s,o,y){return o.cost+(war(y)&&['train','tram','metro','bus','auto'].includes(o.id)?1:0)+(o.id==='auto'&&y===1945?2:0)}
function describe(s,o,y){
 const story=o.id==='tram'&&y<1900?'Le tramway de surface parcourt les rues ; les formes de traction varient encore selon les lignes.':o.id==='bus'&&s.region==='village'?'L’autocar relie le bourg à d’autres communes, selon les dessertes disponibles.':o.story;
 return {...o,story,cost:price(s,o,y),duration:o.duration+(war(y)&&['train','metro','tram','bus'].includes(o.id)?10:0)};
}
const deltaFor=(o,purpose)=>{const d={...o.delta};for(const [k,v] of Object.entries(goal(purpose).delta))d[k]=(d[k]??0)+v;return d};
export function travelCommitment(s){const o=lookup(s.travel?.plan?.id);return o?price(s,o,s.year):0}
export function travel(s){
 const year=Math.min(s.year,lastYear(s)),home=housing(s);
 const committed=careCommitment(s)+foodCommitment(s)+(home.plan?.cost??0)+(s.order?.mode==='reserve'?(market(s).order?.reserve??0):0);
 const reserve=Math.max(0,funds(s)-committed),plan=s.travel?.plan;
 const offers=options.filter(o=>available(s,o,year,s.actorId)).map(o=>({...describe(s,o,year),blocked:price(s,o,year)>reserve}));
 return {year,war:war(year),fuel:fuel(year),bike:bikeOwned(s,year),reserve,committed,offers,
  plan:plan?{...describe(s,lookup(plan.id),year),...plan,purposeLabel:goal(plan.purpose).label,name:person(s,plan.actorId).name}:null,
  history:(s.travel?.history??[]).map(e=>({...describe(s,lookup(e.id),e.year),...e,purposeLabel:goal(e.purpose).label,name:person(s,e.actorId).name})),
  milestones:milestones.filter(m=>m[0]<=year).map(([year,title,i])=>({year,title,source:travelSources[i]}))};
}
export function planTravel(s,year,actorId,id,purpose='daily'){
 if(s.ended||year!==s.year||actorId!==s.actorId||!present(s,actorId,year))throw Error('Choix périmé.');
 const m=travel(s);
 if(id===null?!m.plan:!goal(purpose)||!m.offers.some(o=>o.id===id&&!o.blocked))throw Error('Déplacement indisponible.');
 const n=structuredClone(s);n.travel??={plan:null,history:[]};
 n.travel.plan=id===null?null:{id,year,actorId,purpose};return n;
}
export function settleTravel(s,echoes){
 if(!s.travel?.plan)return;
 const e=s.travel.plan,o=lookup(e.id),cost=price(s,o,s.year);s.travel.plan=null;
 if(!available(s,o,s.year,e.actorId)||funds(s)<cost){
  echoes.push('Transport · '+o.title+' reporté, aucun débit.');return;
 }
 adjustFunds(s,-(cost));
 const p=person(s,e.actorId);
 for(const [k,v] of Object.entries(deltaFor(o,e.purpose)))p.stats[k]=statAfter(s,k,p.stats[k],v);
 s.travel.history.push({...e,cost});
 echoes.push('Transport · '+p.name+' · '+o.title+' · '+goal(e.purpose).label+' · '+(cost?'−'+amountText(s,cost):'gratuit')+'. '+describe(s,o,s.year).story+' '+goal(e.purpose).story);
}
export function validateTravel(s){
 if(!Object.hasOwn(s,'travel'))return true;
 const t=s.travel;if(!t||!Array.isArray(t.history)||t.history.length>62)return false;
 let last=1883;
 for(const e of t.history){
  const o=lookup(e.id);
  if(!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!available(s,o,e.year,e.actorId)||!goal(e.purpose)||e.cost!==price(s,o,e.year))return false;
  last=e.year;
 }
 const e=t.plan;
 return e===null||!!(!s.ended&&e?.year===s.year&&available(s,lookup(e.id),e.year,e.actorId)&&goal(e.purpose));
}
export function travelEffects(o,purpose){return deltaFor(o,purpose)}
