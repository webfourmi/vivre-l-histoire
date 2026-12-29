import {houseHistory} from './lignees.mjs';
import {produitsV0123} from './regles-v0123.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,monetary,monetarySince,priceUnits} from './ressources.mjs';
import {priceAt,indexed} from './economie.mjs';
import {formatMoney} from './monnaie.mjs';
import {careerStatus} from './carrieres.mjs';
import {lastYear} from './calendrier.mjs';
import {housing} from './logement.mjs';

export const shopSources=[
 ['Les catalogues illustrés · Bibliothèque Forney et Gallica','https://gallica.bnf.fr/accueil/fr/html/lillustration-des-catalogues-commerciaux'],
 ['Les étrennes et les jouets · Gallica','https://gallica.bnf.fr/accueil/fr/html/jouets-et-etrennes-des-grands-magasins'],
 ['Une annonce de 1909 · Persée','https://education.persee.fr/doc/magen_1257-5593_1909_num_77_46_48453?pageId=T170_330'],
 ['Des premières émissions à la radio · Gallica','https://gallica.bnf.fr/accueil/fr/html/la-telegraphie-sans-fil'],
 ['Une demande de chaussures · Musée de la Résistance en ligne','https://museedelaresistanceenligne.org/media8283-Fiche-de-demande-pour-une-paire-de-chaussures'],
 ['Musée des Arts et Métiers · Phonographe et machine à écrire','https://www.arts-et-metiers.net/musee/en-avant-un-jour-un-objet'],
 ['Musée des Arts et Métiers · Machine à écrire Remington','https://www.arts-et-metiers.net/musee/machine-ecrire-remington-type-ndeg1-sholes-et-glidden'],
 ['Musée Electropolis · Révolution des objets du quotidien','https://www.musee-electropolis.fr/les-collections/la-revolution-des-objets-du-quotidien'],
 ['CNRS Images · Salon des appareils ménagers (1923–1924)','https://images.cnrs.fr/recherche/mots_clef/37061/mots_clef/39472'],
 ['Centre Pompidou · Aspirateur Electrolux 1930–1932','https://www.centrepompidou.fr/fr/ressources/oeuvre/cAnn6nq'],
 ['Inventaire du patrimoine · Usine Rosengart et Dynapoche','https://pop.culture.gouv.fr/notice/merimee/IA22005319'],
 ['Musée de la Résistance de Limoges · Galoches de pénurie','https://resistance.limoges.fr/galleries/reserves'],
 ['INHA · La mode en temps de pénurie','https://devisu.inha.fr/modespratiques/332?lang=fr'],
 ['Musée de la musique · Accordéon diatonique','https://mediatheque.philharmoniedeparis.fr/mediatheque/doc/ALOES/1072378/l-accordeon-diatonique-des-salons-mondains-aux-bals-populaires-1829-2014-patrick-lavaud?_lg=fr-FR']
];
// Les prix sont en centi-unités de jeu. L’ordre correspond aux vignettes du catalogue.
const goods=[
 ['basket','Panier en osier',8,'energie',2,'La poignée tient au creux du coude. Au retour du marché, les œufs voyagent sur un lit de feuilles.'],
 ['iron','Fer à repasser en fonte',15,'habilete',3,'Un peu de chaleur sur la fonte, un essai sur une chute de tissu. Les plis du col se défroissent.'],
 ['mill','Moulin à café',24,'bienetre',3,'Il faut coincer la boîte entre les genoux. Une odeur de café se répand à chaque tour de manivelle.'],
 ['sewing','Machine à coudre',165,'habilete',8,'Une voisine apporte une blouse à reprendre. Le bruit régulier de la machine couvre les conversations.'],
 ['boots','Bottines en cuir',36,'energie',4,'Les lacets sont raides, le cuir aussi. Les premières flaques se traversent enfin les pieds au sec.'],
 ['scarf','Écharpe de laine',12,'bienetre',3,'On fait deux fois le tour du cou, puis on rentre les bouts sous le col pour couper le vent.'],
 ['coat','Manteau de drap',74,'bienetre',6,'Les manches sont un peu longues. Un ourlet discret permettra de les ajuster.'],
 ['hat','Canotier',18,'liens',3,'Le ruban est assorti à la tenue du dimanche. On essaie le chapeau devant la glace de la boutique.'],
 ['slate','Ardoise et craie',4,'savoir',2,'Une opération, un coup de chiffon humide, puis une autre. Il reste toujours un peu de craie sur les doigts.'],
 ['book','Livre illustré',14,'savoir',4,'À la veillée, chacun se rapproche de la table pour suivre l’histoire et regarder les gravures.'],
 ['top','Toupie de bois',5,'habilete',2,'La ficelle se déroule d’un coup sec. La toupie danse sur une dalle et finit sa course sous un banc.'],
 ['doll','Poupée de porcelaine',40,'liens',5,'Les chutes de tissu ressortent du panier à couture. Il manque encore deux boutons à la petite robe.'],
 ['bike','Bicyclette',155,'energie',7,'Le chemin du marché paraît plus court. Pour la première sortie, chacun veut tenir le guidon.',1895],
 ['watch','Montre à gousset',64,'habilete',4,'Le soir, on remonte la montre. Son tic-tac se fait entendre dès que la maison se tait.'],
 ['camera','Appareil à soufflet',130,'liens',7,'Toute la famille prend la pose dans la lumière du matin. Il faudra patienter avant de découvrir le cliché.',1900],
 ['radio','Poste de TSF à piles',148,'savoir',7,'Un grésillement, puis une voix lointaine. Les chaises se rapprochent du poste pour les nouvelles du soir.',1930],
 // New entries are appended, not reordered: their image indices are stable.
 ['basin','Broc et bassine émaillés',18,'bienetre',4,'Le broc et la bassine forment un petit nécessaire de toilette.',1884,0],
 ['scale','Balance de cuisine',26,'habilete',4,'On pèse farine, sucre et légumes grâce aux poids placés sur le second plateau.',1884,0],
 ['trunk','Malle de voyage',45,'bienetre',5,'Les vêtements et les papiers sont rangés dans une malle que l’on emporte lors des déménagements.',1884,1],
 ['umbrella','Parapluie à manche de bois',20,'energie',3,'Les jours de pluie, on déploie la toile sombre avant de sortir.',1884,1],
 ['satchel','Cartable de cuir',16,'savoir',3,'Les cahiers et la trousse se rangent dans le cartable avant de partir pour l’école.',1884,2],
 ['accordion','Accordéon diatonique',85,'liens',6,'Au soir des fêtes, le soufflet rythme un moment de musique partagé.',1884,4],
 ['phonograph','Phonographe à cylindres',200,'bienetre',7,'Le pavillon restitue une voix enregistrée. Écouter de la musique chez soi devient une expérience nouvelle.',1900,4,{ruralSince:1905,scarce:true}],
 ['typewriter','Machine à écrire mécanique',240,'savoir',6,'Les touches frappent le papier. La machine sert aux lettres et au travail de bureau.',1905,3,{ruralSince:1912,scarce:true}],
 ['dynamo','Lampe de poche à dynamo',28,'energie',4,'Un ingénieux mécanisme permet d’emporter sa petite source de lumière.',1920,3,{ruralSince:1924}],
 ['bottlewarmer','Chauffe-biberon électrique',50,'bienetre',3,'Les catalogues vantent de nouveaux appareils domestiques destinés aux familles.',1922,5,{ruralSince:1928,power:true,scarce:true}],
 ['washer','Machine à laver électrique',360,'energie',8,'Les salons ménagers présentent des machines qui allègent une partie du travail de lessive.',1924,5,{ruralSince:1933,power:true,scarce:true}],
 ['gramophone','Gramophone portatif',150,'bienetre',6,'La valise contient un plateau et une manivelle. Quelques disques accompagnent les réunions familiales.',1925,4,{ruralSince:1929,scarce:true}],
 ['vacuum','Aspirateur électrique',290,'energie',7,'Le tuyau et les brosses permettent de nettoyer la poussière des tapis. Un appareil encore coûteux.',1932,5,{ruralSince:1937,power:true,scarce:true}],
 ['fridge','Réfrigérateur électrique',620,'bienetre',8,'Dans quelques foyers équipés, la conservation au froid devient possible sans glace livrée. C’est encore un luxe.',1935,5,{ruralSince:1940,power:true,scarce:true}],
 ['woodshoes','Souliers à semelles de bois',24,'energie',4,'Le cuir manque. La semelle en bois et la tige en tissu permettent de fabriquer des chaussures de remplacement.',1940,6],
 ['patchbag','Sac en tissu récupéré',10,'habilete',3,'Les chutes de tissu sont assemblées pour réaliser un sac sans acheter de cuir neuf.',1941,6]
];
export const maxPurchases=goods.length;
const groups=['Maison','Vêtements et bagages','Enfance','Nouveautés techniques','Musique et loisirs','Appareils électriques','Articles de pénurie'];
const city=['Quincaillerie du quartier','Grand magasin','Librairie et jouets','Galerie des inventions','Marchand de musique','Salon des appareils ménagers','Articles de récupération'];
const rural=['Marché du bourg','Marchand de tissus','Échoppe du village','Vente par correspondance','Marchand de musique du bourg','Catalogue d’appareils électriques','Atelier de récupération'];
export function shopPeriod(y){
 if(y>=1940)return 'Les arrivages sont irréguliers. Certains articles manquent en rayon.';
 if(y>=1930&&y<1936)return 'Les fins de mois sont difficiles. On compare les prix avant de se décider.';
 if(y>=1914&&y<=1918)return 'Les livraisons se font attendre. On répare ce qui peut encore servir.';
 if(y>=1919)return 'Le catalogue circule de main en main. Chacun a marqué une page à son goût.';
 return 'La boutique présente ses marchandises en vitrine. On s’arrête pour en détailler les prix.';
}
function offer(s,year,index,table=goods){
 const region=s.region;
 const [id,label,base,stat,gain,story,first=1884,category,extra={}]=table[index],group=category??Math.floor(index/4);
 const since=region==='village'?Math.max(first,extra.ruralSince??first):first;
 const war=year>=1914&&year<=1918;
 const factor=year>=1940?170:year>=1930&&year<1936?115:war?140:100;
 const freight=region==='village'&&(group>=3&&group!==6||id==='sewing')?110:100;
 const series=id==='bike'?(year<1905?155:year>=1920?70:100):id==='radio'&&year>=1935?80:100;
 const legacy=Math.round(base*factor*freight*series/1000000);
 const price=indexed(s,year)?priceAt(s,base*freight*series/10000,year):legacy;
 const reserve=monetary(s)&&year>=monetarySince(s)?price/priceUnits(s,1,year):Math.max(1,Math.ceil(legacy/5));
 const shortage=(year>=1941&&['boots','coat','scarf','hat','camera','radio','bike'].includes(id))||(war&&['bike','camera'].includes(id))||(extra.scarce&&(war||year>=1940&&year<=1945));
 const noPower=!!extra.power&&!houseHistory(s,year).some(e=>e.id==='power'&&e.year<year);
 const reason=shortage?'En rupture cette année':noPower?'Logement non raccordé à l’électricité':null;
 return {id,label,index,category:groups[group],shop:(region==='paris'?city:rural)[group],price,reserve,stat,gain,story,since,missing:!!reason,reason,requiresPower:!!extra.power,newArrival:year===since};
}
const get=(s,id)=>s.family.find(p=>p.id===id);
export function market(s){
 const year=Math.min(s.year,lastYear(s)),actor=get(s,s.actorId);
 const career=s.ended?null:careerStatus(s);
 const salary=career&&!career.paused?career.pay:0;
 const prior=housing(s).plan?.cost??0;
 const stock=goods.map((_,i)=>offer(s,year,i)).filter(x=>year>=x.since).map(x=>{
  const owned=s.objects.find(o=>o.purchase?.id===x.id);
  const previous=year>x.since&&year!==s.economyFrom?offer(s,year-1,x.index):null;
  const change=previous&&!previous.missing?x.price-previous.price:null;
  return {...x,change,owner:owned?get(s,owned.ownerId).name:null,weeks:salary?x.price*52/salary:null};
 });
 const plan=s.order,product=plan&&stock.find(x=>x.id===plan.id);
 return {stock,year,salary,prior,cash:actor.cash,available:Math.max(0,funds(s)-prior),
  order:product?{...product,payer:get(s,plan.actorId).name,mode:plan.mode,actorId:plan.actorId}:null};
}
export function planOrder(s,year,actorId,id,mode){
 if(s.ended||s.year!==year||actorId!==s.actorId)throw Error('Cette commande a expiré.');
 const m=market(s),x=m.stock.find(x=>x.id===id);
 if(id===null){
  if(!s.order)throw Error('Aucune commande prévue.');
 }else if(!x||x.owner||x.missing||!(mode==='cash'?m.cash>=x.price:mode==='reserve'&&m.available>=x.reserve))throw Error('Cet achat est indisponible.');
 const n=structuredClone(s);
 if(id===null)delete n.order;else n.order={year,actorId,id,mode};
 return n;
}
export function settleOrder(s,echoes){
 if(!s.order)return;
 const {actorId,id,mode}=s.order,actor=get(s,actorId);
 const item=offer(s,s.year,goods.findIndex(x=>x[0]===id));
 delete s.order;
 const personal=mode==='cash';
 if(item.missing){echoes.push('Commande annulée · '+item.label+' · '+item.reason+'. Aucun débit.');return;}
 if(personal?actor.cash<item.price:funds(s)<item.reserve){
  echoes.push('Commande annulée · '+item.label+' · fonds insuffisants après les dépenses. Aucun débit.');return;
 }
 if(personal)actor.cash-=item.price;else adjustFunds(s,-item.reserve);
 actor.stats[item.stat]=statAfter(s,item.stat,actor.stats[item.stat],item.gain);
 const cost=personal||monetary(s)?item.price:item.reserve;
 s.objects.push({id:'achat-'+s.year,year:s.year,label:item.label,originId:actorId,ownerId:actorId,transfers:[],purchase:{id,mode,cost}});
 echoes.push(actor.name+' · '+item.label+' · '+(personal||monetary(s)?formatMoney(cost):cost+' points de réserves')+'. '+item.story);
}
export function validateMarket(s){
 const seen=new Set();
 function check(e,year,actorId,table=goods){
  const p=get(s,actorId),i=table.findIndex(x=>x[0]===e?.id);
  if(!p?.stats||p.birthYear>year||p.id!=='p0'&&year-p.birthYear<6||p.deathYear!==null&&p.deathYear<year||i<0||!['cash','reserve'].includes(e.mode)||seen.has(e.id))return null;
  const x=offer(s,year,i,table);if(year<x.since||x.missing)return null;
  seen.add(e.id);return x;
 }
 for(const o of s.objects){
  if(!Object.hasOwn(o,'purchase')){if(o.id.startsWith('achat-'))return false;continue}
  const x=check(o.purchase,o.year,o.originId,produitsV0123);
  if(!x||o.id!=='achat-'+o.year||o.label!==x.label||o.purchase.cost!==(o.purchase.mode==='cash'||monetary(s)&&o.year>=monetarySince(s)?x.price:x.reserve))return false;
 }
 if(s.objects.length-seen.size>63+(s.circle?2:0))return false;
 return !Object.hasOwn(s,'order')||!!(!s.ended&&s.order?.year===s.year&&check(s.order,s.year,s.order.actorId));
}
