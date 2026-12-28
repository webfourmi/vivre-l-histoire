import {statAfter} from './equilibre.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';

// Occasions are elective fictional scenes; no religious practice is assumed.
export const familySources=[
 ['BnF · Jouets et étrennes des grands magasins','https://gallica.bnf.fr/accueil/fr/html/jouets-et-etrennes-des-grands-magasins'],
 ['BnF · Noël 1915','https://gallica.bnf.fr/accueil/fr/html/noel-1915-offrir-un-jouet-dartiste'],
 ['Archives de Paris · Les lieux du repas','https://archives.paris.fr/les-lieux-du-repas'],
 ['Mucem · Robe de baptême de 1930','https://mucem.org/notice/c/402513/'],
 ['Musée de la Résistance · Rationnement des denrées en 1940','https://www.museedelaresistanceenligne.org/media.php?expo=&media=149'],
 ['Chemins de mémoire · La fin des tickets de rationnement','https://www.cheminsdememoire.gouv.fr/fr/la-fin-des-tickets-de-rationnement-en-france']
];
const who=(s,id)=>s.family.find(p=>p.id===id);
const alive=(p,y)=>!!p&&(p.birthYear===null||p.birthYear<=y)&&(p.deathYear===null||p.deathYear>=y);
const war=y=>y>=1914&&y<=1918||y>=1939&&y<=1945;
const away=(p,y)=>y>=1914&&y<=1918&&p.sex==='m'&&1914-p.birthYear>=20&&1914-p.birthYear<=40;
const spouse=(a,b,y,remember=false)=>b?.role==='Conjoint'&&b.partnerId===a.id&&b.joinedYear<=y&&(remember||b.unionEnd===undefined||b.unionEnd>=y);
const close=(a,b,y,remember=false)=>!!b&&(a.id===b.id||a.parents.includes(b.id)||b.parents.includes(a.id)||a.parents.some(id=>b.parents.includes(id))||spouse(a,b,y,remember));
const once=new Set(['birth','baptism','wedding']);
const label={
 newyear:'Les étrennes du Nouvel An',christmas:'La veillée de Noël',birthday:'Anniversaire',birth:'Accueil du nouveau-né',baptism:'Baptême (au choix du foyer)',wedding:'Souvenir de mariage',anniversary:'Anniversaire de mariage',memory:'En mémoire d’un proche'
};
const descriptions={
 newyear:'On adresse des vœux aux proches et, selon les moyens, quelques étrennes aux enfants.',
 christmas:'Une soirée de décembre, des histoires, des surprises fabriquées à la maison ou un petit cadeau.',
 birthday:'On marque une année de plus avec une attention choisie pour la personne.',
 birth:'On entoure le nouveau-né et sa famille avec des gestes utiles et de tendres mots.',
 baptism:'Si la famille le souhaite, une cérémonie religieuse et un moment partagé avec les proches. Une tenue prêtée ou confectionnée peut être conservée pour d’autres enfants.',
 wedding:'On garde le souvenir de l’union sans modifier le mariage ni les biens du couple.',
 anniversary:'On se rappelle les premières années de vie commune.',
 memory:'On se souvient du proche disparu. Cette attention n’efface ni le deuil ni la succession.'
};
function occasion(s,actorId,kind,targetId,y,history,live=false){
 const a=who(s,actorId),b=who(s,targetId);
 if(!a?.stats||!alive(a,y)||a.id!=='p0'&&y-a.birthYear<6||!Object.hasOwn(label,kind))return null;
 if(live&&a.deathYear!==null)return null;
 if(once.has(kind)&&history.some(e=>e.kind===kind&&e.targetId===targetId))return null;
 if(['newyear','christmas'].includes(kind)){if(targetId!==null)return null;}
 else{
  if(!close(a,b,y,kind==='memory'))return null;
  if(kind==='memory'){if(a.id===b.id||b.deathYear===null||b.deathYear>=y)return null;}
  else if(!alive(b,y)||live&&b.deathYear!==null)return null;
  if(kind==='birthday'&&(b.birthYear===null||b.birthYear>=y||live&&b.role==='Conjoint'&&b.unionEnd!==undefined))return null;
  if(kind==='birth'&&(!b.parents.includes(a.id)||b.birthYear!==y))return null;
  if(kind==='baptism'&&(!b.parents.includes(a.id)||y-b.birthYear<0||y-b.birthYear>1||away(a,y)))return null;
  if(['wedding','anniversary'].includes(kind)){
   if(!spouse(a,b,y)||live&&(b.unionEnd!==undefined||a.partnerId!==b.id))return null;
   const age=y-b.joinedYear;
   if(kind==='wedding'?(age<0||age>1):age<1)return null;
  }
 }
 const title=label[kind]+(b?' · '+b.name:'')+(kind==='birthday'?' · '+(y-b.birthYear)+' ans':kind==='anniversary'?' · '+(y-b.joinedYear)+' an'+(y-b.joinedYear>1?'s':''):'');
 const scarce=war(y),absent=away(a,y),memorial=kind==='memory',rite=kind==='baptism';
 const quiet=absent?'Écrire aux proches':memorial?'Évoquer ses souvenirs':rite?'Cérémonie simple':kind==='birth'?'Préparer le linge et accueillir le bébé':kind==='christmas'?'Fabriquer une petite surprise':kind==='newyear'?'Adresser ses vœux':'Une attention personnelle';
 const small=memorial?'Déposer quelques fleurs':rite?'Cérémonie et collation':kind==='birth'?'Offrir du linge utile':scarce?'Partager une petite collation':'Préparer un repas ou un cadeau';
 const large=kind==='wedding'?'Organiser un repas de noces':kind==='birth'?'Réunir les proches autour du bébé':kind==='christmas'||kind==='newyear'?'Recevoir les proches et offrir des étrennes':'Réunir les proches pour la fête';
 const options=[{id:'quiet',label:quiet,cost:0,delta:{liens:2,bienetre:memorial?0:2},story:absent?'Quelques mots rejoignent les proches.':memorial?'On parle du disparu avec respect.':rite?'La cérémonie reste simple, avec les proches disponibles.':'Les gestes et les mots comptent plus que la dépense.'}];
 if(!absent)options.push({id:'small',label:small,cost:memorial?1:2,delta:{liens:3,bienetre:memorial?0:3},story:scarce?'On fait avec ce que les provisions et les circonstances permettent.':'Une petite attention préparée pour les proches marque cette occasion.'});
 if(!absent&&!scarce&&!memorial)options.push({id:'large',label:large,cost:kind==='wedding'?7:5,delta:{liens:5,bienetre:4},story:'On prépare la table et l’on garde le souvenir de cette réunion.'});
 return {kind,targetId,title,description:descriptions[kind],date:kind==='newyear'?'Janvier':kind==='christmas'?'Décembre':'Au cours de l’année',options};
}
export function familyEventRecord(s,e){
 const base=occasion(s,e.actorId,e.kind,e.targetId,e.year,[]);
 const option=base?.options.find(o=>o.id===e.optionId);
 return base&&option?{...base,...option,title:base.title,actor:who(s,e.actorId).name,year:e.year}:null;
}
export function familyEvents(s){
 const history=s.familyEvents?.history??[],plan=s.familyEvents?.plan??null,offers=[];
 if(!s.ended){
  const add=(kind,id=null)=>{const o=occasion(s,s.actorId,kind,id,s.year,history,true);if(o)offers.push({...o,options:o.options.map(x=>({...x,blocked:funds(s)<x.cost}))})};
  // Give milestones priority over recurring occasions.
  for(const p of s.family)for(const kind of ['birth','wedding','baptism','memory','anniversary','birthday'])add(kind,p.id);
  add('newyear');add('christmas');
 }
 return {year:Math.min(s.year,lastYear(s)),offers,plan:plan?{...plan,...familyEventRecord(s,plan)}:null,history:history.map(e=>({...e,...familyEventRecord(s,e)})),scarce:war(s.year)};
}
export function planFamilyEvent(s,year,actorId,kind,targetId,optionId){
 if(s.ended||s.year!==year||s.actorId!==actorId)throw Error('Choix familial périmé.');
 const m=familyEvents(s);
 if(kind===null?!m.plan:!m.offers.some(o=>o.kind===kind&&o.targetId===targetId&&o.options.some(x=>x.id===optionId&&!x.blocked)))throw Error('Événement familial indisponible.');
 const n=structuredClone(s);n.familyEvents??={plan:null,history:[]};
 n.familyEvents.plan=kind===null?null:{year,actorId,kind,targetId,optionId};
 return n;
}
export function settleFamilyEvent(s,echoes){
 const h=s.familyEvents,e=h?.plan;if(!e)return;
 h.plan=null;
 const base=occasion(s,e.actorId,e.kind,e.targetId,s.year,h.history,true);
 const option=base?.options.find(x=>x.id===e.optionId);
 if(!option||funds(s)<option.cost){echoes.push('Événement familial reporté · conditions ou fonds insuffisants. Aucun débit.');return;}
 adjustFunds(s,-option.cost);
 const a=who(s,e.actorId),b=who(s,e.targetId);
 for(const p of new Set([a,...(b?.stats&&alive(b,s.year)&&e.kind!=='memory'?[b]:[])]))for(const [k,v] of Object.entries(option.delta))p.stats[k]=statAfter(s,k,p.stats[k],v);
 h.history.push({...e,cost:option.cost});
 echoes.push('Famille · '+base.title+' · '+option.label+' · '+(option.cost?'−'+amountText(s,option.cost):'gratuit')+'. '+option.story);
}
export function validateFamilyEvents(s){
 if(!Object.hasOwn(s,'familyEvents'))return true;
 const h=s.familyEvents;if(!h||!Array.isArray(h.history)||h.history.length>62||!Object.hasOwn(h,'plan'))return false;
 let year=1883;const checked=[];
 for(const e of h.history){
  if(!e||!Number.isInteger(e.year)||e.year<=year||e.year>=s.year||e.year>lastYear(s))return false;
  const o=occasion(s,e.actorId,e.kind,e.targetId,e.year,checked)?.options.find(x=>x.id===e.optionId);
  if(!o||e.cost!==o.cost)return false;
  checked.push(e);year=e.year;
 }
 const p=h.plan;
 return p===null||!!(!s.ended&&p&&p.year===s.year&&occasion(s,p.actorId,p.kind,p.targetId,s.year,checked)?.options.some(o=>o.id===p.optionId)&&!Object.hasOwn(p,'cost'));
}
