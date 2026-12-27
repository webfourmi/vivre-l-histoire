import {lastYear} from './calendrier.mjs';
import {housing,sourcesMaison} from './logement.mjs';
import {streetTraffic,travelSources} from './transports.mjs';
import {neighbourhoodMedia} from './information.mjs';

const cityDates=[
 [1884,'Le boulevard au pas des chevaux','Les cochers arrêtent leurs voitures au bord du trottoir. Un garçon de café arrose la poussière devant sa terrasse.'],
 [1895,'Les conduites passent sous la rue','La tranchée coupe le trottoir en deux. Les voisins discutent du prix à payer pour avoir un robinet à leur étage.'],
 [1900,'Une station de métro','Une bouche de métro ouvre près du marché. Des voyageurs descendent sous terre au lieu d’attendre le tramway.'],
 [1906,'Le premier autobus','Le moteur couvre les appels du marchand de journaux. Les passants se retournent sur le marchepied du nouvel autobus.'],
 [1908,'Le courant arrive dans la rue','Le soir, la vitrine de l’épicier reste allumée. À l’étage, certaines familles nettoient encore le verre de leur lampe à pétrole.'],
 [1910,'Une automobile devant la gare','Un chauffeur attend près du trottoir. On contourne la voiture pour ne pas salir son manteau.'],
 [1922,'Une voix derrière la fenêtre','À l’heure de l’émission, les voisins se rapprochent du poste de TSF.'],
 [1937,'La rue sans tramway','Des autobus s’arrêtent le long du trottoir. On se donne encore rendez-vous à « l’ancien arrêt du tram ».']
];
const ruralDates=[
 [1884,'La fontaine et le chemin creux','Une carriole ramène les paniers du bourg. On pose les seaux sur la margelle avant la montée vers la maison.'],
 [1920,'Le téléphone à la poste','Au bureau de poste, on attend son tour près de la cabine. On a préparé sur un papier les quelques mots à dire.'],
 [1925,'Le car dessert la place','À l’arrêt, le conducteur cale un panier sous la banquette. Une automobile dépasse la carriole à la sortie du village.'],
 [1928,'Des fils au-dessus de la place','Les poteaux sont plantés. Une ampoule éclaire la place, mais il faut encore payer pour raccorder chaque maison.'],
 [1930,'Les voisins se retrouvent autour du poste','Une fenêtre ouverte laisse entendre une voix lointaine. La TSF rassemble les voisins le temps des nouvelles.'],
 [1935,'Un réseau d’eau au bourg','Des tuyaux longent le chemin. Même les familles qui ont installé un robinet se croisent encore à la fontaine.']
];
const shared=[
 [1914,'Les départs','Un chargement de sacs attend sur le bord de la route. Chacun s’arrête quand le facteur passe.'],
 [1919,'Les retrouvailles','Les lettres de ceux qui rentrent circulent de main en main. On remet en état les devantures fermées pendant la guerre.'],
 [1939,'La mobilisation','Des familles relisent l’affiche de mobilisation. Le bruit des conversations couvre les coups de l’horloge.'],
 [1940,'Le carburant se fait rare','On ressort les bicyclettes et on regroupe les courses. Dans le jeu, les trajets en automobile avec chauffeur sont suspendus.'],
 [1945,'Les voitures reviennent','Une automobile passe devant une vitrine encore rafistolée. Le carburant reste précieux et la route porte les traces de la guerre.']
];
export function streetYears(s){
 return [...(s.region==='paris'?cityDates:ruralDates),...shared].sort(([a],[b])=>a-b).filter(([y])=>y<=Math.min(s.year,lastYear(s)));
}
export function streetView(s,year=Math.min(s.year,lastYear(s))){
 const end=Math.min(s.year,lastYear(s));
 if(!Number.isInteger(year)||year<1884||year>end)throw Error('Année hors du récit.');
 const city=s.region==='paris',h=housing(s),traffic=streetTraffic(s,year);
 const networks=['power','water'].map(id=>{
  const item=h.list.find(o=>o.id===id),installed=h.history.find(o=>o.id===id&&o.year<year);
  return {...item,ready:year>=item.since,installed:installed?.year,planned:year===s.year&&h.plan?.id===id};
 });
 const [since,title,story]=streetYears(s).findLast(([y])=>y<=year);
 const media=neighbourhoodMedia(s,year);
 return {city,year,end,since,title,story,networks,media,traffic,power:networks[0].ready,
  auto:traffic.includes('auto'),bus:traffic.includes('bus'),metro:traffic.includes('metro'),tram:traffic.includes('tram'),
  occupied:year>=1940&&year<=1944};
}
export function streetReferences(v){
 const refs=[];
 if(v.city){
  refs.push(['L’eau à Paris · Eau de Paris',sourcesMaison[0][1]]);
  if(v.year>=1900)refs.push(['1900 · Ouverture du métro parisien','https://www.ratp.fr/decouvrir/patrimoine/histoire-metro-parisien']);
  if(v.year>=1906)refs.push(travelSources[2]);
  if(v.year>=1937)refs.push(['1937 · Fin du tramway parisien · RATP','https://www.ratp.fr/decouvrir/patrimoine/des-lignes-d-histoires']);
 }else{
  refs.push(sourcesMaison[1]);
  if(v.year>=1923)refs.push(sourcesMaison[3]);
  if(v.year>=1936)refs.push(['1936 · Financement de l’électrification rurale · Sénat','https://www.senat.fr/rap/r12-623/r12-623_mono.html']);
 }
 if(v.year>=1940)refs.push(travelSources[6]);
 return refs;
}
