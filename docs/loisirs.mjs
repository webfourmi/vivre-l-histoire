import {funds,adjustFunds,amountText} from './ressources.mjs';
import {festivities,localDates} from './fetes.mjs';
import {infoCommitment} from './information.mjs';
import {travelCommitment} from './transports.mjs';
import {careCommitment} from './hygiene.mjs';
import {foodCommitment} from './alimentation.mjs';
import {lastYear} from './calendrier.mjs';
import {careerStatus} from './carrieres.mjs';
import {housing,sectorAt} from './logement.mjs';

export const leisureSources=[
 ['Les réformes du Front populaire','https://vie-publique.fr/podcast/le-front-populaire'],
 ['Les stations balnéaires · Gallica','https://gallica.bnf.fr/accueil/fr/html/boulogne-sur-mer-station-balneaire-a-la-mode'],
 ['Les loisirs à Nice · Gallica','https://gallica.bnf.fr/accueil/fr/html/la-jetee-promenade-symbole-du-tourisme-a-nice-22'],
 ['Les images et les lectures en famille · Gallica','https://gallica.bnf.fr/selections/fr/html/lillustre-national']
];
const option=(id,title,season,cost,delta,story,art,extra={})=>({id,title,season,cost,delta,story,art,...extra});
const usual=[
 option('sharedTools','La veillée des réparations','Hiver',0,{liens:4,habilete:4},'On se rassemble chez un voisin. Une aiguille passe de main en main, une chaise retrouve son quatrième pied et chacun rapporte son ouvrage.',null,{sector:'economy'}),
 option('salon','Recevoir les voisins au salon','Automne',3,{liens:5,reputation:3},'Les chaises forment un cercle. Une voisine raconte son apprentissage, puis chacun présente quelqu’un du quartier à la famille.',null,{sector:'comfort'}),
 option('walk','Promenade du dimanche','Printemps',0,{energie:4,bienetre:3},'Les chaussures prennent la poussière des chemins. On s’arrête à l’ombre pour contempler le paysage.',3),
 option('picnic','Pique-nique en famille','Été',3,{liens:5,bienetre:4},'On déballe le pain et le repas sur une nappe. Les enfants inventent un jeu dans l’herbe.',3),
 option('reading','Une soirée de lecture','Hiver',0,{savoir:4,bienetre:2},'Chacun écoute quelques pages lues à haute voix autour de la table.',null),
 option('feast','Fête du village','Été',4,{liens:6,bienetre:5},'Des guirlandes traversent la place. Les conversations se mêlent au rythme des danses.',0,{region:'village',peace:true}),
 option('guinguette','Une sortie à la guinguette','Été',5,{liens:6,bienetre:5},'Les chaises sont installées dehors près de l’eau. Les couples dansent sous les arbres.',1,{region:'paris',peace:true}),
 option('fair','Aller à la fête foraine','Automne',5,{liens:5,bienetre:6},'On écoute les bonimenteurs et on regarde les enfants monter sur les chevaux de bois.',5,{peace:true}),
 option('cinema','Une séance de cinéma','Automne',4,{savoir:3,bienetre:5},'Les spectateurs se pressent vers la salle. L’histoire du film anime la conversation du retour.',2,{since:1905,ruralSince:1925,peace:true}),
 option('bike','Excursion à bicyclette','Printemps',1,{energie:4,bienetre:6},'On suit les routes de campagne, avec une halte pour reprendre son souffle.',3,{object:'bike',minAge:10,peace:true}),
 option('radio','Écouter les nouvelles à la TSF','Hiver',0,{savoir:5,liens:2},'La famille fait silence autour du poste puis commente ce qu’elle vient d’entendre.',null,{object:'radio'}),
 option('holiday','Séjour au bord de la mer','Été',24,{energie:9,bienetre:10,liens:5},'Les valises sont pleines de linge et de chapeaux. Enfin, la mer apparaît derrière les dunes.',4,{peace:true}),
 option('leave','Partir grâce aux congés payés','Été',10,{energie:9,bienetre:10,liens:5},'Les jours libérés permettent de voyager en famille. On garde le souvenir des premières vacances.',4,{since:1936,paid:true,peace:true}),
 option('season-knit','Veillée de tricot et de raccommodage','Hiver',1,{habilete:4,liens:3},'Les pelotes et les chaussettes à reprendre circulent près du feu. On partage les restes de laine.',null),
 option('season-sow','Semer avec les jardiniers','Printemps',0,{habilete:4,liens:3},'Le voisin montre comment préparer les sillons. Les petits apportent les étiquettes des semis.',null,{region:'village'}),
 option('season-window','Entretenir les jardinières','Printemps',1,{habilete:3,bienetre:3},'On remplit des pots de terre et l’on échange quelques plants dans la cour.',null,{region:'paris'}),
 option('season-river','Une après-midi au bord de l’eau','Été',1,{liens:3,bienetre:4},'On se retrouve à l’ombre au bord de l’eau, avec un livre ou un jeu de cartes.',3,{peace:true}),
 option('season-harvest','Aider au tri de la récolte','Automne',0,{habilete:4,liens:3},'Au retour des champs, les paniers sont triés et on met de côté les légumes de garde.',null,{region:'village'}),
 option('season-swap','Échanger les habits avant le froid','Automne',0,{habilete:3,liens:4},'Dans la cour, les familles comparent les vêtements devenus trop petits et proposent des échanges.',null,{region:'paris'}),
 option('winter','Veillée et jeux en famille','Hiver',0,{liens:5,bienetre:3},'On ressort les jeux de table et les histoires transmises par les anciens.',null)
];
const options=[...usual.map(o=>({...o,...localDates[o.id]})),...festivities];
const get=(s,id)=>s.family.find(p=>p.id===id);
const war=y=>y>=1914&&y<=1918||y>=1940&&y<=1944;
const ageAt=(p,y)=>y-p.birthYear;
const lookup=id=>options.find(o=>o.id===id);
function available(s,o,y,actor){
 if(!actor?.stats||actor.birthYear>y||actor.deathYear!==null&&actor.deathYear<y||actor.id!=='p0'&&ageAt(actor,y)<6)return false;
 if(o.sector&&sectorAt(s,y)!==o.sector)return false;
 if(o.when&&!o.when(y,s.region))return false;
 if(o.when&&y>=1914&&y<=1918&&actor.sex==='m'&&1914-actor.birthYear>=20&&1914-actor.birthYear<=40)return false;
 if(o.region&&o.region!==s.region||y<(o.since??1884)||s.region==='village'&&y<(o.ruralSince??1884)||o.peace&&war(y)||ageAt(actor,y)<(o.minAge??0))return false;
 if(o.object&&!s.objects.some(x=>x.purchase?.id===o.object&&x.year<y))return false;
 if(o.paid){
  // The game has no detailed employment contracts. Qualified wage earners
  // with a recorded salary in this year are the eligibility proxy.
  if(y!==s.year)return !!s.professional?.entries.some(e=>e.actorId===actor.id&&e.year===y&&e.amount>0);
  const c=careerStatus(s,actor.id);if(!c||c.paused||!c.pay)return false;
 }
 return true;
}
export function leisure(s){
 const y=Math.min(s.year,lastYear(s)),actor=get(s,s.actorId);
 const committed=infoCommitment(s)+travelCommitment(s)+careCommitment(s)+foodCommitment(s)+(housing(s).plan?.cost??0)+(s.order?.mode==='reserve'?(getPrice(s,s.order.id)??0):0);
 const reserve=Math.max(0,funds(s)-committed);
 const history=(s.leisure?.history??[]).map(e=>({...lookup(e.id),...e,name:get(s,e.actorId).name}));
 const planned=s.leisure?.plan;
 const plan=planned?{...lookup(planned.id),...planned,name:get(s,planned.actorId).name}:null;
 const offers=options.filter(o=>available(s,o,y,actor)).map(o=>({...o,blocked:reserve<o.cost}));
 const calendar=offers.filter(o=>o.date).sort((a,b)=>a.month-b.month);
 return {year:y,reserve,committed,offers,calendar,history,plan,war:war(y)};
}
// Cost of a reserved order is read from the same catalogue used by the shop.
import {market} from './commerces.mjs';
function getPrice(s,id){return market(s).stock.find(o=>o.id===id)?.reserve}
export function planLeisure(s,year,actorId,id){
 if(s.ended||s.year!==year||actorId!==s.actorId)throw Error('Choix périmé.');
 const m=leisure(s);
 if(id===null?!m.plan:!m.offers.some(o=>o.id===id&&!o.blocked))throw Error('Loisir indisponible.');
 const n=structuredClone(s);n.leisure??={plan:null,history:[]};
 n.leisure.plan=id===null?null:{id,actorId,year};
 return n;
}
export function settleLeisure(s,echoes){
 if(!s.leisure?.plan)return;
 const e=s.leisure.plan,o=lookup(e.id),p=get(s,e.actorId);
 s.leisure.plan=null;
 if(!available(s,o,s.year,p)||funds(s)<o.cost){
  echoes.push('Loisirs · '+o.title+' reporté, fonds ou conditions insuffisants. Aucun débit.');return;
 }
 adjustFunds(s,-(o.cost));
 for(const [k,v]of Object.entries(o.delta))p.stats[k]=Math.min(100,p.stats[k]+v);
 s.leisure.history.push({...e,cost:o.cost});
 echoes.push(p.name+' · '+(o.date?o.date+' · ':'')+o.title+' · '+(o.cost?'−'+amountText(s,o.cost):'gratuit')+'. '+o.story);
}
export function validateLeisure(s){
 if(!Object.hasOwn(s,'leisure'))return true;
 const h=s.leisure;
 if(!h||!Array.isArray(h.history)||h.history.length>62)return false;
 let last=1883;
 for(const e of h.history){
  const o=lookup(e.id);
  if(!o||!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||e.cost!==o.cost||!available(s,o,e.year,get(s,e.actorId)))return false;
  last=e.year;
 }
 const e=h.plan;
 return e===null||!!(!s.ended&&e?.year===s.year&&lookup(e.id)&&available(s,lookup(e.id),s.year,get(s,e.actorId)));
}
