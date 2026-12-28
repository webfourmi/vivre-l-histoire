import {statAfter} from './equilibre.mjs';
import {connectionYears} from './logement.mjs';
import {streetTraffic} from './transports.mjs';
import {residentAt} from './habitants.mjs';
import {lastYear} from './calendrier.mjs';

// Each stop offers a quiet observation or a more tiring exchange.
const stop=(id,title,scene,observe,skill,help,benefit='liens')=>({id,title,scene,actions:[
 {title:observe,delta:{[skill]:2}},
 {title:help,delta:{[benefit]:4,energie:-2}}
]});
export const districtName=s=>s.region==='paris'?'Mon quartier':'Mon village';
function stops(region,y){
 const city=region==='paris',war=y>=1914&&y<=1918,short=y>=1940;
 const water=stop('water',city?(y<1924?'Lavoir du quartier':'Lavoir et bains publics'):'Fontaine et lavoir','Au bord du bassin, une blanchisseuse retourne un drap. « Attrape donc un coin, sinon on y passe la journée ! »','Regarder comment on rince le linge','habilete','Aider à tordre les draps');
 const school=stop('school','École et mairie',war?'Un instituteur rassemble des lettres pour les soldats.':'La classe est sortie. Sur le seuil, le maître déplie une grande carte du département.',war?'Écouter les lettres des familles':'Lire les noms des communes','savoir',war?'Trier le courrier avec la classe':'Aider à accrocher la carte','reputation');
 const market=stop('market',city?'Marché couvert':'Place du marché',short?'Le cageot est presque vide. Une voisine propose de partager les derniers poireaux.':'La maraîchère soulève un poids en fonte. « Vous me dites quand les plateaux sont à la même hauteur ? »','Comparer les portions','habilete',short?'Porter la part de la voisine':'Tenir la balance pour la maraîchère');
 const counter=stop('cafe',city?'Café du coin':'Auberge',war?'Une lettre du front circule entre les tables. La patronne cherche quelqu’un pour la lire.':y<1925?'Un habitué lit le journal à voix haute. Le garçon de salle pose sa pile de soucoupes pour écouter.':'Un grésillement sort du poste de radio. La patronne cherche la bonne fréquence.',war?'Écouter les nouvelles du front':y<1925?'Suivre la lecture du journal':'Écouter la TSF','savoir',war?'Lire la lettre aux voisins':y<1925?'Faire circuler les nouvelles':'Aider à régler le poste');
 const networks=connectionYears(region);
 if(y>=networks.power)school.actions.push({title:'Étudier le circuit de la lampe en classe',delta:{savoir:3,habilete:1,energie:-1},story:'Le maître relie une pile à une petite ampoule. Le fil touche la borne et le filament rougit.'});
 if(y>=networks.water)water.actions.push({title:'Suivre le trajet de l’eau jusqu’au robinet',delta:{savoir:2,habilete:2,energie:-1},story:'La blanchisseuse montre la tranchée rebouchée et la vanne qui commande toute la rue.'});
 if(streetTraffic({region},y).includes('auto'))market.actions.push({title:'Organiser une livraison en automobile',delta:{habilete:3,liens:1,energie:-1},story:'À la demande de la maraîchère, on classe les adresses pour ne pas refaire deux fois le même chemin.'});
 const church=stop('church','Église et presbytère','Une voisine a posé un panier sous le porche. Elle fait la tournée des maisons où quelqu’un est malade.','Écouter les cloches sous le porche','bienetre','Accompagner la tournée','reputation');
 if(!city)return [market,
  stop('farm','Ferme',short?'La fermière met de côté les semences de l’an prochain.':'La fermière ouvre le poulailler. Un poussin manque à l’appel et le chat rôde près de la remise.','Observer le travail de la ferme','savoir',short?'Trier les graines à la main':'Chercher le poussin dans le foin','habilete'),
  church,counter,water,school,
  stop('forge','Forge',y<1925?'Le maréchal-ferrant examine le sabot d’une jument.':'Un cycliste pousse sa bicyclette jusqu’à la forge. Le forgeron lui montre la tringle tordue.','Observer les gestes du forgeron','habilete','Actionner le soufflet sous sa direction','habilete'),
  stop('mill','Moulin','Le meunier ouvre une trappe dans le plancher. Un grondement monte de la roue. La farine poudre les marches.','Suivre le trajet du grain','savoir','Ranger les sacs vides'),
  ...(!war&&y<1939?[stop('fair','Foire aux bestiaux','Deux éleveurs discutent du prix d’une génisse. On se serre la main, puis on cherche une corde pour la conduire.','Écouter le marchandage','savoir','Aider à dégager un passage','reputation')]:[])];
 return [
  stop('bread','Boulangerie',short?'Dans la file, une voisine recompte ses tickets. Derrière la vitre, le boulanger pèse une miche.':'La boulangère tire un trait sur une ardoise. La famille du dernier client paiera samedi.','Observer la pesée du pain','habilete','Garder la place d’une voisine'),
  stop('shop','Épicerie',short?'Les boîtes vides garnissent la vitrine. L’épicier déplie du papier pour les rares arrivages.':'Le commis rabat les coins d’un carré de papier. En trois plis, il en fait un cornet.','Apprendre à plier un cornet','habilete','Préparer des sachets pour le comptoir','habilete'),
  counter,water,school,market,
  stop('store','Grand magasin','Une vendeuse épingle une étoffe sur un mannequin. Dans la glace, les plis semblent parfaitement symétriques.','Étudier la vitrine','bienetre','Tenir le tissu pendant le drapé','habilete'),
  stop('station','Gare',war||y===1940?'Une famille se serre autour de ses valises. Un employé appelle les voyageurs sur le quai.':'Un porteur immobilise sa charrette et indique du menton le tableau des départs.','Déchiffrer les horaires','savoir','Guider une famille jusqu’au quai'),
  ...(y>=1900?[stop('metro','Métropolitain',y===1900?'La première ligne vient d’ouvrir. Un voyageur hésite entre Vincennes et la porte Maillot.':'Un voyageur retourne son plan dans tous les sens. Derrière lui, un courant d’air annonce la rame.','Étudier le plan de la ligne','savoir','Indiquer la bonne direction')]:[]),
  stop('garden','Jardin public','Le gardien referme un massif avec de la ficelle. Un enfant cherche son cerceau entre les chaises.','Se reposer sous les arbres','energie','Retrouver le cerceau'),
  stop('stage','Théâtre','Devant la porte des artistes, un peintre laisse sécher un décor de forêt. De près, le feuillage n’est fait que de taches.','Observer le trompe-l’œil','savoir','Donner un coup de main au décorateur','habilete')];
}
function street(city,y){
 if(y===1945)return city?'Une vitre neuve brille entre deux devantures encore murées. Les clients attendent devant la boulangerie.':'Devant la grange, on trie les tuiles récupérées pour réparer un toit avant la pluie.';
 if(y>=1940)return city?'On se passe à voix basse les adresses des boutiques qui ont reçu du savon.':'À la ferme, on échange des nouvelles et quelques graines à semer derrière la maison.';
 if(y===1939)return 'Devant la mairie, des familles relisent l’affiche de mobilisation. Le bruit des conversations couvre les coups de l’horloge.';
 if(y>=1925)return city?'Un klaxon couvre les cris du marchand de journaux. Un livreur à vélo se faufile entre les voitures.':'Une camionnette longe la place. À l’auberge, le poste de radio attire les curieux.';
 if(y>=1919)return city?'La devanture du tailleur vient de rouvrir. Une manche vide épinglée à sa veste, il accueille les habitués.':'À la sortie de la mairie, deux familles relisent la liste des noms pour le monument aux morts.';
 if(y>=1914)return 'À chaque passage du facteur, les conversations s’arrêtent. Plusieurs familles attendent une lettre du front.';
 if(y>=1900)return city?'Des ampoules éclairent la vitrine du grand magasin. Sous le pavé, une rame fait trembler les grilles.':'Une bicyclette est appuyée contre la fontaine. Son propriétaire a fait le trajet du bourg en vingt minutes.';
 return city?'Les sabots des chevaux frappent les pavés. Un marchand de journaux crie les gros titres derrière l’omnibus.':'Une charrette laisse deux ornières dans la terre humide. Le marteau du forgeron résonne sur la place.';
}
function describe(s,e){
 const person=s.family.find(p=>p.id===e.actorId),place=stops(s.region,e.year).find(o=>o.id===e.id);
 if(!place||!person?.stats||!Number.isInteger(e.action)||!place.actions[e.action]||person.birthYear>e.year||
  person.deathYear!==null&&person.deathYear<e.year||person.id!=='p0'&&e.year-person.birthYear<6||
  e.year>=1914&&e.year<=1918&&person.sex==='m'&&1914-person.birthYear>=20&&1914-person.birthYear<=40)return null;
 return {...e,...place.actions[e.action],scene:place.actions[e.action].story??place.scene,place:place.title,name:person.name,accompanied:e.year-person.birthYear<12};
}
export function district(s){
 const year=Math.min(s.year,lastYear(s)),v=s.visits;
 const places=stops(s.region,year);
 return {year,places,street:street(s.region==='paris',year),away:s.family.find(p=>p.id===s.actorId)?.war==='mobilise',plan:v?.plan?describe(s,v.plan):null,history:(v?.history??[]).map(e=>describe(s,e))};
}
export function planVisit(s,year,actorId,id,action){
 if(s.ended||year!==s.year||s.actorId!==actorId)throw Error('Cette visite a expiré.');
 const plan=id===null?null:{year,actorId,id,action};
 if(plan?!describe(s,plan):!s.visits?.plan)throw Error('Visite indisponible.');
 return {...s,visits:{history:[...(s.visits?.history??[])],plan}};
}
export function settleVisit(s,echoes){
 const e=s.visits?.plan;if(!e)return;
 const v=describe(s,e),p=s.family.find(x=>x.id===e.actorId);
 s.visits.plan=null;
 if(!v||p.stats.energie<-(v.delta.energie??0)){echoes.push('Visite annulée par manque d’énergie.');return}
 for(const [k,d] of Object.entries(v.delta))p.stats[k]=statAfter(s,k,p.stats[k],d);
 s.visits.history.push(e);
 echoes.push(v.place+' · '+residentAt(s,e.id,e.year).name+' accueille '+v.name+(v.accompanied?' en famille':'')+' · '+v.title+'.'+(v.story?' '+v.story:''));
}
export function validateVisits(s){
 if(!Object.hasOwn(s,'visits'))return true;
 const v=s.visits;
 if(!v||!Array.isArray(v.history)||v.history.length>62)return false;
 const valid=e=>e&&Object.keys(e).length===4&&Number.isInteger(e.year)&&!!describe(s,e);
 let last=1883;
 for(const e of v.history){
  if(!valid(e)||e.year<=last||e.year>=s.year)return false;
  last=e.year;
 }
 return v.plan===null||!s.ended&&valid(v.plan)&&v.plan.year===s.year;
}
