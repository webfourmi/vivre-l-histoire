import {historicalFace} from './portraits-historiques.mjs';
import {generateIdentity,seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';

// Occupations, ages and handovers are fictional. The stable starting year
// identifies each successive occupant without adding random data to saves.
const jobs={
 bread:['f','Boulangère',27,0,'Je vous garde un quignon encore chaud.'],
 shop:['m','Épicier',39,0,'Venez derrière le comptoir, je vais vous montrer un tour de main.'],
 cafe:['f','Cafetière',36,1,'Votre table près de la fenêtre est libre.'],
 water:['f','Blanchisseuse',32,2,'On fait équipe pour le grand drap, comme la dernière fois ?'],
 school:['m','Instituteur',28,1,'J’ai gardé une carte à vous montrer.'],
 market:['f','Maraîchère',45,0,'Vous arrivez juste à temps pour m’aider à ranger les cageots.'],
 store:['f','Vendeuse',25,2,'Vous reconnaissez cette étoffe ?'],
 station:['m','Porteur',37,2,'Je vous ai reconnu malgré la foule !'],
 metro:['m','Employé du métro',25,1,'Cette fois, vous connaissez le chemin !'],
 garden:['m','Gardien du square',51,0,'Vous avez vu comme les rosiers ont poussé ?'],
 stage:['m','Peintre de décors',31,2,'Le rideau est levé, venez voir le décor.'],
 farm:['f','Fermière',31,1,'Entrez, je finis ma tournée.'],
 church:['f','Couturière',54,2,'Vous souvenez-vous de notre tournée de la dernière fois ?'],
 forge:['m','Maréchal-ferrant',34,0,'Vous reconnaîtriez le bruit de mon marteau entre mille !'],
 mill:['m','Meunier',46,2,'Vous voilà de retour, attention à la farine !'],
 fair:['m','Éleveur',39,1,'Le marché bat son plein, venez donc regarder avec moi.']
};
function cohort(place,year){
 const start=place==='metro'?1900:1884;
 const first=start-jobs[place][2];
 // A new 25-year-old takes over when the previous occupant turns 65.
 const generation=Math.floor((year-first-25)/40);
 return {generation,birthYear:first+generation*40};
}
export function residentAt(s,place,year){
 const [sex,job,,model,greeting]=jobs[place];
 let {birthYear}=cohort(place,year);
 let id='local:'+place+':'+birthYear;
 // Le remplaçant a son propre identifiant et sa propre histoire sociale.
 for(const e of s.circle?.events??[]){
  if(e.year>=year)break;
  if(e.id!==id)continue;
  birthYear=e.year+1-25;
  id='local:'+place+':'+birthYear+':relève';
 }
 const rng=seededRandom(sideSeed(s)+'|'+s.region+'|'+id);
 const name=generateIdentity(sex,birthYear,s.region,rng).name;
 const role=place==='cafe'&&s.region==='village'?'Aubergiste':job;
 return {id,place,name,sex,birthYear,age:year-birthYear,face:historicalFace(s.region,Math.max(place==='metro'?1900:1884,birthYear+25),sideSeed(s)+'|'+id+'|'+model),role,greeting,family:false};
}
export function acquaintances(s,actorId,year){
 const contacts=new Map();
 for(const e of s.visits?.history??[]){
  if(e.year>=year||e.actorId!==actorId)continue;
  const {id}=residentAt(s,e.id,e.year);
  const person=residentAt(s,e.id,year);
  if(person.id!==id)continue;
  if(!contacts.has(id)){
   contacts.set(id,{...person,key:actorId+'|'+id,base:30,dead:false,visits:[]});
  }
  contacts.get(id).visits.push(e);
 }
 return contacts;
}
