import {occupation} from './metiers.mjs';
import {workMode} from './etapes-vie.mjs';
import {businessAt,canBeIndependent,eventAt} from './evenements-metiers.mjs';
import {lastYear} from './calendrier.mjs';

// Situations fictives. Les choix ne modifient ni les tirages ni les anciennes fiches de paie.
const commissions={
 menuisier:'Des bancs manquent à l’école.',forge:'Une charrette attend un nouvel essieu.',couture:'Une mariée demande de reprendre sa robe avant dimanche.',horloger:'L’horloge de la mairie retarde.',cordonnier:'Un marcheur a usé ses deux semelles.',
 culture:'Un voisin cherche des bras pour rentrer le blé avant la pluie.',vigne:'Une parcelle entière reste à vendanger.',berger:'Un troupeau voisin doit rejoindre les pâtures.',maraicher:'La cantine cherche des paniers de légumes.',laiterie:'Une auberge demande du beurre frais.',
 epicerie:'La pension de famille commande des provisions pour quinze jours.',librairie:'L’école attend ses livres de lecture.',ambulant:'Une foire s’ouvre au bourg voisin.',vente:'La boutique prépare sa grande vente de printemps.',comptabilite:'Une maison de commerce doit clôturer ses comptes.',
 mine:'Une équipe manque pour le tri du charbon.',mecanique:'Une machine à battre est en panne.',textile:'Une pièce de drap doit partir demain.',imprimerie:'Le théâtre attend ses affiches.',broderie:'Une famille commande du linge à ses initiales.',
 medecine:'Un confrère absent cherche quelqu’un pour sa tournée de campagne.',dentiste:'Un cabinet voisin propose une matinée de consultations.',sage:'Une collègue demande un relais pour ses visites aux jeunes mères.',infirmerie:'Une garde reste à prendre au dispensaire.',pharmacie:'Une officine demande un remplacement le jour du marché.',
 instituteur:'Des parents demandent des leçons pour préparer le certificat d’études.',professeur:'Des candidats souhaitent réviser avant les examens.',precepteur:'Une fratrie cherche des leçons de calcul.',piano:'Une chanteuse cherche un accompagnement pour sa répétition.',dessin:'Des apprentis souhaitent apprendre la perspective.',
 poste:'Les colis s’accumulent à la veille des fêtes.',gendarme:'La foire réclame une patrouille de renfort.',mairie:'Les registres communaux doivent être recopiés.',telegraphe:'Les dépêches s’accumulent au bureau.',facteur:'Une tournée rurale reste à couvrir.',
 photo:'Une noce souhaite un portrait de groupe.',peinture:'Un aubergiste veut une nouvelle enseigne.',musique:'Il manque un musicien au bal du village.',danse:'Une troupe prépare un nouveau ballet et recherche un interprète.',theatre:'Une troupe de théâtre cherche quelqu’un pour reprendre un rôle.',chant:'Un comité de concert cherche une voix pour son programme.',cinema:'Un studio prépare une scène et cherche un interprète.',ecriture:'Un éditeur demande une nouvelle pour son almanach.',journal:'La rédaction cherche une chronique du marché.',
 peche:'Une auberge commande la prise du matin.',marin:'Un équipage cherche du renfort pour une traversée.',charpente:'Un bateau a besoin de nouvelles membrures.',voiles:'Un patron de barque apporte sa voile déchirée.',filets:'Des mailles ont cédé au retour de pêche.',
 domestique:'Une maison reçoit pour les fêtes.',cuisine:'Un banquet se prépare à la salle des fêtes.',cocher:'Des voyageurs attendent une voiture à la gare.',linge:'Un hôtel envoie une pile de draps.',coiffure:'Une future mariée demande un essai de coiffure.'
};
const mentoring={
 Artisanat:'Montrer le geste à un apprenti',Agriculture:'Organiser une entraide entre voisins',Commerce:'Fidéliser la clientèle',Industrie:'Former une nouvelle recrue',Santé:'Assurer un suivi bénévole',Enseignement:'Accompagner un élève en difficulté',Administration:'Aider les habitants dans leurs démarches','Arts et presse':'Partager mon savoir-faire',Marine:'Former les jeunes du port',Services:'Recommander et former un collègue'
};
const opportunities={
 Artisanat:'Une commande doit être livrée avant la foire.',Agriculture:'La ferme voisine manque de bras pour la saison.',Commerce:'Le marché attire une foule inhabituelle.',Industrie:'Un atelier voisin cherche du renfort.',Santé:'Le service du dimanche reste à assurer.',Enseignement:'Des familles demandent des leçons pendant les vacances.',Administration:'Un collègue absent laisse du travail en attente.','Arts et presse':'Un comité prépare une fête de bienfaisance.',Marine:'Le port s’anime au retour des bateaux.',Services:'Une famille prépare une réception.'
};
const artistServices={danse:'Accompagner un jeune danseur en répétition',theatre:'Faire répéter un partenaire de scène',chant:'Aider un élève à travailler son répertoire',cinema:'Aider une recrue à préparer une scène'};
export const taskFor=job=>({scene:commissions[job.id],service:artistServices[job.id]??mentoring[job.sector]});
export function artContext(id,year){
 if(id==='cinema')return year<1907?'Les films courts circulent notamment dans les foires et les projections itinérantes.':year<1929?'Les studios et les salles se développent : le jeu repose sur le geste et le regard.':'Le cinéma parlant se développe : voix, diction et prise de son transforment le travail.';
 if(id==='chant')return year<1920?'Cafés-concerts, salles lyriques et concerts constituent des débouchés possibles.':'Concerts et music-halls restent présents ; la radiodiffusion ouvre progressivement de nouveaux débouchés.';
 if(id==='danse')return year<1914?'Les ballets, les théâtres et les compagnies offrent des engagements.':'Troupes, ballets et spectacles de scène offrent des engagements irréguliers.';
 if(id==='theatre')return 'Les troupes, les théâtres et les tournées permettent de jouer des rôles variés.';
 return null;
}
export function artistExperience(id,experience){
 const stages={danse:['Danse en corps de ballet','Interprète confirmé','Interprète expérimenté'],theatre:['Petits rôles','Rôles réguliers','Interprète expérimenté'],chant:['Premiers récitals','Engagements réguliers','Artiste expérimenté'],cinema:['Figuration et petits rôles','Rôles réguliers','Interprète expérimenté']};
 return stages[id]?.[experience>=8?2:experience>=3?1:0]??null;
}
const same=(e,id,work)=>e.actorId===id&&e.startYear===work.year&&e.jobId===work.jobId;
export const tradeLabels={extra:'Mission rémunérée',service:'Service rendu',raise:'Augmentation négociée',independent:'Installation à mon compte',search:'Remplacement trouvé'};
export function tradeFactors(s,id,work,year){
 let raised=false,current;
 for(const t of s.trade??[])if(same(t,id,work)){
  if(t.year<year&&t.action==='raise')raised=true;
  if(t.year===year)current=t.action;
 }
 return {raised,current};
}
function at(s,id,year){
 const person=s.family.find(p=>p.id===id);
 if(!person?.stats||year>(person.deathYear??Infinity)||workMode(s,id,year)==='retired'||(person.war!==null&&year>=1914&&year<=1918))return null;
 const {work}=occupation({...s,year},id);
 if(!work)return null;
 const previous=e=>same(e,id,work)&&e.year<year;
 const paid=(s.professional?.entries??[]).filter(e=>previous(e)&&e.amount>0).length;
 const history=(s.trade??[]).filter(previous);
 const score=Math.min(100,25+3*paid+6*history.filter(t=>t.action==='service').length);
 const owner=businessAt(s,id,work,year),{raised,current}=tradeFactors(s,id,work,year);
 const offer=eventAt(s,id,year)?.id,decision=s.careerEvents?.entries.find(e=>e.year===year&&e.actorId===id);
 const waiting=offer==='chomage'&&!decision,unemployed=decision?.eventId==='chomage'&&decision.choice===0;
 const options=[],task=taskFor(work.job);
 if(unemployed)options.push({id:'search',label:'Chercher un remplacement',effect:'50 % de la rémunération habituelle cette année'});
 else if(!waiting){
  options.push({id:'extra',label:'Accepter la mission',effect:'+8 % sur le revenu du métier cette année'},
   {id:'service',label:task.service,effect:'+6 de réputation professionnelle l’an prochain'});
  if(!owner&&year!==1939&&year<1945&&offer!=='entreprise'){
   const reason=paid<3?'Il faut trois années rémunérées.':score<40?'Il faut 40 de réputation.':'';
   if(!raised)options.push({id:'raise',label:'Négocier une augmentation',effect:'+10 % dès l’an prochain pour cet emploi salarié',reason});
   if(canBeIndependent(work.jobId))options.push({id:'independent',label:'M’installer à mon compte',effect:'+25 % dès l’an prochain, en remplacement de la hausse salariale',cost:1500,reason:reason||(year-person.birthYear<21?'Accessible à 21 ans.':'')});
  }
 }
 return {work,score,owner,raised,current,history,waiting,unemployed,scene:(year-work.finish)%2&&!artistServices[work.jobId]?opportunities[work.job.sector]:task.scene,options};
}
export function tradeView(s){
 if(s.ended)return null;
 const v=at(s,s.actorId,s.year);
 if(!v)return null;
 const cash=s.family.find(p=>p.id===s.actorId).cash;
 v.options=v.current?[]:v.options.map(o=>({...o,blocked:o.reason||(o.cost>cash?'Épargne personnelle insuffisante.':'')}));
 return v;
}
export function takeTradeAction(s,year,actorId,action){
 const view=tradeView(s),option=view?.options.find(o=>o.id===action);
 if(year!==s.year||actorId!==s.actorId||!option||option.blocked)throw Error('Décision professionnelle indisponible.');
 const n=structuredClone(s);
 if(option.cost)n.family.find(p=>p.id===actorId).cash-=option.cost;
 (n.trade??=[]).push({actorId,year,jobId:view.work.jobId,startYear:view.work.year,action});
 return n;
}
export function validTrade(s){
 if(!Object.hasOwn(s,'trade'))return true;
 if(!Array.isArray(s.trade)||s.trade.length>62*s.family.length)return false;
 const seen=new Set();
 let last=1883;
 for(const t of s.trade){
  if(!t||!Number.isInteger(t.year)||t.year<last||t.year>Math.min(s.year,lastYear(s)))return false;
  const key=t.actorId+'|'+t.year;
  if(seen.has(key))return false;
  const v=at(s,t.actorId,t.year);
  if(!v||!same(t,t.actorId,v.work)||!v.options.some(o=>o.id===t.action&&!o.reason))return false;
  seen.add(key);last=t.year;
 }
 return true;
}
