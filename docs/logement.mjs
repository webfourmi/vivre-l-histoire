import {homeAt,homeKey,houseHistory,homeView} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
// Le logement familial est dérivé des projets réalisés, y compris après un changement de personnage.
import {lastYear} from './calendrier.mjs';

export const sourcesMaison=[
 ['Eau de Paris · Les réseaux de la capitale','https://www.eaudeparis.fr/lhistoire-de-leau-paris'],
 ['Archives du Doubs · L’eau au village','https://archives.doubs.fr/retour-aux-sources/eau.siteweb-factory.fr/page19.html'],
 ['Ville de Paris · L’éclairage','https://patpro.paris.fr/in/rest/public/Attachment/attach_cmsUpload_616acb91-bc24-4c49-bddd-34cfd2fce57c#page=9'],
 ['Énergie SDED · Les villages de la Drôme','https://www.sded.org/application/files/7215/9827/3641/SDED_21X21_LIVRE_2020_WEB_1.pdf#page=5']
];
const work=(id,label,cost,story,stat,gain,extra={})=>({id,label,cost,story,stat,gain,...extra});
export const connectionYears=region=>region==='paris'?{power:1908,water:1895}:{power:1928,water:1935};
function catalog(s){
 const city=s.region==='paris';
 return [
  work('bed','Installer un second lit',6,'On peut enfin laisser les couvertures en place au lieu de refaire une couche chaque soir.','energie',4),
  work('stove','Installer un poêle en fonte',10,'Les chaises se rapprochent du poêle. La soupe reste chaude le temps de rentrer du travail.','bienetre',5),
  work('desk','Aménager un coin pour écrire',5,'Le cahier et la plume restent sur le petit bureau. Plus besoin de débarrasser la table pour écrire.','savoir',4),
  work('water','Faire venir l’eau dans la cuisine',14,'On remplit la marmite au robinet. Il reste encore à chauffer l’eau de la toilette.','energie',6,{since:connectionYears(s.region).water}),
  work('power','Installer la lumière électrique',16,'Un tour de bouton et la pièce s’éclaire. On garde une lampe à pétrole pour les coupures.','bienetre',6,{since:connectionYears(s.region).power}),
  work('move',city?'Louer un appartement plus grand':'Louer une maison plus grande',12,'Les draps roulés et les caisses franchissent la porte. Une pièce de plus permet de dormir à l’écart de la table familiale.','bienetre',6,{bill:20}),
  work('own','Acheter le logement familial',40,'La famille conserve soigneusement son acte de vente. Il faudra désormais assurer les réparations.','bienetre',8,{bill:-35}),
  work('kitchen','Aménager la cuisine',18,'Un plan de travail et des étagères permettent de préparer le repas sans occuper la table familiale.','habilete',4,{requires:['stove'],food:-4}),
  work('pantry','Aménager un garde-manger',12,'Les bocaux et les provisions sont rangés à l’abri de la chaleur.','bienetre',3,{food:-6}),
  work('washroom','Aménager un coin de toilette avec eau courante',25,'Une cuvette, un miroir et un rideau séparent la toilette des travaux de cuisine.','bienetre',5,{requires:['water']}),
  work('draught','Réparer les fenêtres et calfeutrer les portes',18,'Le vent passe moins sous les portes. On brûle moins de combustible.','energie',4,{bill:-8}),
  work('salon','Meubler un petit salon',20,'Une table basse et quelques fauteuils permettent de recevoir les proches.','liens',4,{minRooms:3}),
  work('extension',city?'Aménager une pièce supplémentaire attenante':'Faire construire une pièce supplémentaire',60,'Les travaux donnent une pièce de plus au foyer. Son entretien se rajoute aux charges.','bienetre',6,{requires:['own'],roomsAdded:1,bill:12}),
  work('extension2',city?'Aménager une deuxième pièce attenante':'Agrandir de nouveau la maison',80,'Une deuxième extension offre davantage d’intimité à une famille nombreuse.','bienetre',6,{requires:['extension'],roomsAdded:1,bill:12}),
  ...city?[]:[
   work('garden','Cultiver un potager',5,'Les poireaux passent l’hiver en terre. Une partie de la récolte rejoint la soupe familiale.','habilete',3,{food:-10}),
   work('hens','Aménager un poulailler',7,'Chaque matin, on remplit l’abreuvoir et on cherche les œufs dans la paille.','habilete',3,{food:-5})
  ]
 ];
}
// Cost and room offsets are relative to the original lease. Replaying a move
// replaces the previous offsets rather than stacking them on every return.
function addresses(city){
 return [
  {id:'economy',address:city?'Cour des Ateliers':'Chemin des Prés',cost:5,offset:city?-30:-15,space:-1,
   story:city?'Le loyer baisse derrière les ateliers. Le matin, le bruit des outils traverse la cour.':'Le chemin est long pour revenir du marché. On laisse les sabots crottés près de la porte.'},
  {id:'origin',address:city?'Rue du Faubourg':'Rue de la Fontaine',cost:9,offset:0,space:0,
   story:city?'La famille retrouve les devantures du faubourg et le marchand de journaux du coin.':'À deux pas de la fontaine, les conversations de la place entrent par la fenêtre.'},
  {id:'comfort',address:city?'Avenue des Tilleuls':'Place de la Mairie',cost:24,offset:city?65:40,space:1,
   story:city?'Les fenêtres donnent sur les arbres de l’avenue. On peut recevoir sans avoir à replier le lit.':'La nouvelle maison donne sur la place. Une pièce claire sert à la fois de salon et de salle d’étude.'}
 ];
}
export function sectorAt(s,year){
 const move=houseHistory(s,year).findLast(e=>e.year<year&&['economy','origin','comfort'].includes(e.id));
 return move?.id??'origin';
}
function destination(h,o){
 const rooms=Math.max(1,h.baseRooms+o.space)+Number(h.items.has('move'));
 return {...o,relocation:true,label:'Emménager · '+o.address,rooms,bill:o.offset-h.sector.offset};
}
function optionsAt(h,list){
 const choices=list.filter(o=>!h.items.has(o.id)&&!(o.id==='move'&&h.items.has('own')));
 if(!h.items.has('own'))for(const o of addresses(h.city))if(o.id!==h.sector.id)choices.push(destination(h,o));
 return choices;
}
function initial(s){
 const city=s.region==='paris',rich=homeKey(s)==='p0'&&s.wealth==='aise';
 const baseRooms=(city?1:2)+(rich?2:0);
 return {city,rich,baseRooms,rooms:baseRooms,sector:addresses(city)[1],items:new Set(rich?['stove','bed','desk']:[]),bill:0,food:0};
}
function lockReason(h,o,y){
 if(h.items.has(o.id)||o.id==='move'&&h.items.has('own'))return 'Projet déjà réalisé ou indisponible.';
 if(o.since&&y<o.since)return 'Réseau prévu en '+o.since;
 if(o.requires?.some(k=>!h.items.has(k)))return 'Préalable : '+o.requires.filter(k=>!h.items.has(k)).map(k=>({stove:'poêle en fonte',water:'eau courante',own:'devenir propriétaire',extension:'premier agrandissement'}[k])).join(', ');
 if(o.minRooms&&h.rooms<o.minRooms)return 'Il faut au moins '+o.minRooms+' pièces.';
 return null;
}
function allowed(h,o,y){return !lockReason(h,o,y)}
function equip(h,o){
 if(o.relocation){h.rooms=o.rooms;h.sector=o}
 else{
  h.items.add(o.id);
  if(o.id==='move')h.rooms++;
  h.rooms+=o.roomsAdded??0;
 }
 h.bill+=o.bill??0;h.food+=o.food??0;
}
function replay(s){
 const h=initial(s),list=catalog(s),history=[];
 let last=1883;
 for(const entry of houseHistory(s)){
  const o=optionsAt(h,list).find(x=>x.id===entry.id);
  if(!o||!Number.isInteger(entry.year)||entry.year<=last||entry.year>=s.year||!allowed(h,o,entry.year))throw Error('Historique du logement incohérent.');
  equip(h,o);history.push({...o,year:entry.year});last=entry.year;
 }
 return {...h,history,list,options:optionsAt(h,list)};
}
export function validateHousing(s){
 if(!Object.hasOwn(s,'dwelling'))return true;
 const d=s.dwelling;
 if(!d||!Array.isArray(d.history)||d.history.length>62)return false;
 try{
  if(d.history.some((e,i)=>(e.foyer??'p0')!==homeAt(s,e.year)||i&&d.history[i-1].year>=e.year))return false;
  if(s.lineage)for(const a of s.lineage.others)replay(homeView(s,a));
  const h=replay(s);
  if(d.plan===null)return true;
  const o=h.options.find(x=>x.id===d.plan?.id);
  return !!o&&!s.ended&&d.plan.year===s.year&&allowed(h,o,s.year);
 }catch{return false}
}
export function housing(s){
 const h=replay(s),has=k=>h.items.has(k),year=Math.min(s.year,lastYear(s));
 const name=(h.city?'Appartement':'Maison au village')+' · '+h.rooms+(h.rooms===1?' pièce':' pièces');
 const features=[
  ['Statut',has('own')?'Propriété familiale':'Location'],
  ['Eau',has('water')?'Robinet dans la cuisine':h.city?'Point d’eau dans la cour':'Fontaine du village'],
  ['Éclairage',has('power')?'Lumière électrique':'Lampe à pétrole'],
  ['Chauffage',has('stove')?'Poêle en fonte':'Cheminée'],
  ['Mobilier',[has('bed')?'Deux lits':'Un lit et une paillasse',has('desk')?'bureau':'table commune'].join(' · ')]
 ];
 if(!h.city)features.push(['Cour',[has('garden')?'Potager':'',has('hens')?'Poulailler':''].filter(Boolean).join(' et ')||'Terre battue']);
 const scenes=[
  has('water')?'Le matin, le robinet de la cuisine remplit la bassine. Pour une toilette chaude, on pose une casserole sur le feu.':h.city?'Le seau cogne contre les marches. Il faut remonter l’eau de la cour pour la toilette, la vaisselle et la soupe.':'À la fontaine, on échange les nouvelles en attendant son tour. Les deux seaux pèsent lourd sur le chemin du retour.',
  has('power')?'La lumière du plafond atteint les deux bouts de la table. On peut repriser une manche pendant que quelqu’un écrit.':'À la veillée, on taille la mèche et on essuie le verre de la lampe. Les mains se rapprochent de la lumière pour enfiler une aiguille.',
  has('stove')?'Au réveil, on vide le cendrier du poêle. Les chaussures encore humides de la veille attendent tout près.':'Les bûches crépitent dans la cheminée. Les sièges sont disposés en demi-cercle, le dos tourné à la partie froide de la pièce.',
  has('desk')?'Sur le bureau, un buvard protège une lettre à peine commencée. On pourra la reprendre après le repas.':'Il faut rassembler le fil, les boutons et les papiers. La même table sert à écrire, à coudre et à souper.'
 ];
 if(has('garden'))scenes.push('Le panier de légumes rentre de la cour. On met de côté les plus beaux haricots pour les semis.');
 if(has('hens'))scenes.push('Un œuf est encore tiède dans le nid. On le glisse dans un bol pour le rapporter à la cuisine.');
 if(has('kitchen')||has('pantry'))features.push(['Cuisine',[has('kitchen')?'Plan de travail et étagères':'',has('pantry')?'Garde-manger':''].filter(Boolean).join(' · ')]);
 if(has('washroom'))features.push(['Toilette','Coin de toilette aménagé avec eau courante']);
 if(has('draught'))features.push(['Protection du froid','Portes et fenêtres calfeutrées']);
 if(has('salon'))features.push(['Accueil','Mobilier de salon']);
 if(has('kitchen'))scenes.push('Les bols restent sur les étagères. Le repas se prépare sur son propre plan de travail.');
 if(has('pantry'))scenes.push('On descend au garde-manger chercher un bocal de légumes.');
 if(has('washroom'))scenes.push('Derrière le rideau, chacun peut faire sa toilette à l’abri des regards.');
 if(has('draught'))scenes.push('Le vent souffle dehors. Les fenêtres réparées laissent passer moins de froid.');
 if(has('extension'))scenes.push('La nouvelle pièce permet de séparer une partie des couchages de la vie commune.');
 const projects=h.options.map(o=>({...o,reason:lockReason(h,o,year),locked:!allowed(h,o,year)}));
 if(h.history.some(e=>e.relocation))scenes.unshift(h.sector.story);
 const plan=projects.find(o=>o.id===s.dwelling?.plan?.id);
 return {...h,name,features,scenes,story:scenes[(year-1884)%scenes.length],projects,plan};
}
export function planHousing(s,year,id){
 if(s.ended||s.year!==year||!validateHousing(s))throw Error('Le calendrier a changé.');
 const h=housing(s),o=h.projects.find(x=>x.id===id);
 if(id===null?!h.plan:!o||o.locked||funds(s)<o.cost)throw Error('Projet indisponible.');
 const n=structuredClone(s);
 n.dwelling??={history:[],plan:null};
 n.dwelling.plan=id===null?null:{id,year};
 return n;
}
export function settleHousing(s,echoes){
 if(!s.dwelling?.plan)return;
 const o=housing(s).plan;
 if(!o||o.locked||s.dwelling.plan.year!==s.year)throw Error('Projet de logement invalide.');
 s.dwelling.plan=null;
 if(funds(s)<o.cost){echoes.push('Logement · '+o.label+' reporté, réserves insuffisantes. Aucun débit. À reprogrammer.');return}
 adjustFunds(s,-(o.cost));
 if(o.relocation){
  s.dwelling.history.push({id:o.id,year:s.year,...(s.lineage?{foyer:homeKey(s)}:{})});
  echoes.push('Déménagement · '+o.address+' · '+o.rooms+(o.rooms===1?' pièce':' pièces')+' · −'+amountText(s,o.cost)+'. '+o.story);
  return;
 }
 const actor=s.family.find(p=>p.id===s.actorId);
 actor.stats[o.stat]=statAfter(s,o.stat,actor.stats[o.stat],o.gain);
 s.dwelling.history.push({id:o.id,year:s.year,...(s.lineage?{foyer:homeKey(s)}:{})});
 echoes.push('Logement · '+o.label+' (−'+amountText(s,o.cost)+'). '+o.story);
}

// Distribution indicative des usages des pièces, et non plan architectural.
// Les meubles restent portables lorsque le foyer change de quartier.
export function roomLayout(h){
 const has=id=>h.items.has(id),rooms=[];
 rooms.push({id:'living',title:h.rooms===1?'Pièce commune · tous les usages':'Cuisine et pièce commune',items:[has('stove')?'Poêle en fonte':'Cheminée',has('water')?'Robinet':'Seaux et bassine',has('kitchen')?'Plan de travail':'Table commune',has('pantry')?'Garde-manger':'',has('power')?'Éclairage électrique':'Lampe à pétrole',h.rooms===1?(has('bed')?'Deux lits':'Lit et paillasse'):'',h.rooms===1&&has('desk')?'Petit bureau':'',has('washroom')?'Coin toilette séparé':'',has('salon')&&h.rooms<3?'Fauteuils et table de réception':''].filter(Boolean)});
 let remain=h.rooms-1;
 if(remain>0){rooms.push({id:'sleep',title:'Chambre familiale',items:[has('bed')?'Deux lits':'Lit et paillasse',has('desk')?'Petit bureau':'',has('draught')?'Fenêtres réparées':''].filter(Boolean)});remain--;}
 if(remain>0&&has('salon')){rooms.push({id:'salon',title:'Salon',items:['Fauteuils','Table de réception']});remain--;}
 for(let i=0;i<remain;i++)rooms.push({id:'spare'+i,title:'Pièce supplémentaire '+(i+1),items:['Couchage ou espace de travail']});
 return rooms;
}
