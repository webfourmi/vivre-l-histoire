// Les traits sont des conventions narratives. Les identités et les tirages historiques restent intacts.
import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
const traits={
 Curiosité:['lecture','laisser passer une découverte','comprendre le monde','savoir','Tu aimes aller au fond des choses.'],
 Patience:['jardin','devoir tout précipiter','transmettre un savoir-faire','habilete','Tu prends plaisir à perfectionner ton geste.'],
 Indépendance:['voyages','dépendre de quelqu’un','choisir ta propre voie','energie','Tu retrouves un peu de liberté.'],
 Sociabilité:['danse','rester à l’écart','réunir tes proches','liens','Tu te sens à ta place au milieu des autres.'],
 Ambition:['dessin','voir tes efforts oubliés','faire reconnaître ton travail','reputation','Tes efforts commencent à se voir.'],
 Générosité:['musique','ne pas pouvoir aider','soutenir les tiens','liens','Le temps donné aux autres te fait du bien.'],
 Prévoyance:['nature','manquer du nécessaire','mettre les tiens à l’abri','reserve','Cette précaution te rassure.'],
 Jalousie:['théâtre','perdre une affection','se sentir indispensable','liens','Ce signe d’attention apaise tes doutes.'],
 Timidité:['lecture','parler en public','nouer une amitié sincère','bienetre','Ce moment tranquille te fait du bien.']
};
export const validTendency=t=>typeof t==='string'&&Object.hasOwn(traits,t);
export const childWishes={study:'J’aimerais continuer mes études.',practice:'Je voudrais apprendre un métier en pratiquant.',help:'Je voudrais aider à la maison.'};
export function childProfile(s,c){
 const rng=seededRandom(sideSeed(s)+'|enfant|'+c.id);
 const pick=arr=>arr[Math.floor(rng()*arr.length)];
 return {trait:pick(['Curiosité','Patience','Indépendance','Sociabilité']),taste:pick(['lecture','musique','nature','dessin']),skill:pick(['savoir','habilete','liens']),wish:pick(['study','practice','help'])};
}
function romanticTrait(character){
 if(character?.includes('timide'))return 'Timidité';
 if(character?.includes('danse'))return 'Sociabilité';
 if(character?.includes('patience'))return 'Patience';
 if(character?.includes('indépendant'))return 'Indépendance';
}
export function personality(s,p,year=s.year){
 const kid=p.role==='Enfant'?childProfile(s,p):null;
 const rng=seededRandom(sideSeed(s)+'|caractere|'+p.id);
 const pool=Object.keys(traits);
 const birth=kid?.trait??romanticTrait(p.character)??pool[Math.floor(rng()*pool.length)];
 const taste=kid?.taste??traits[birth][0];
 // Les décisions de cette année ne doivent pas changer une rencontre déjà enregistrée.
 const history=s.journal.filter(j=>j.actorId===p.id&&j.year<year&&j.tendency).slice(-5).reverse();
 const learned=history.find(j=>history.filter(h=>h.tendency===j.tendency).length>=3)?.tendency;
 const trait=learned??birth;
 const [,fear,goal]=traits[trait];
 return {birth,trait,taste,fear,goal,wish:kid?.wish,learned:learned&&learned!==birth?learned:null};
}
export function affinity(s,p,q,year=s.year){
 const a=personality(s,p,year),b=personality(s,q,year);
 if(a.taste===b.taste)return {bonus:4,text:'Goût commun · '+a.taste};
 if(a.trait===b.trait)return {bonus:4,text:'Même caractère · '+a.trait.toLowerCase()};
 const action=t=>['Timidité','Curiosité','Patience','Prévoyance'].includes(t)?'letter':'date';
 return action(a.trait)===action(b.trait)?{bonus:2,text:action(a.trait)==='letter'?'Vous aimez les confidences au calme.':'Vous aimez les sorties à deux.'}:
  {bonus:0,text:'Vos rythmes diffèrent. Pensez à alterner les lettres et les sorties.'};
}
function direction(d){
 if(d.liens>0&&(d.energie<0||d.reserve<0))return 'Générosité';
 const key=Object.keys(d).filter(k=>d[k]>0).sort((a,b)=>d[b]-d[a])[0];
 return {savoir:'Curiosité',habilete:'Patience',liens:'Sociabilité',reputation:'Ambition',reserve:'Prévoyance',energie:'Indépendance'}[key];
}
export function responses(s,choices,spouse){
 if(!s.lineage||s.age<6)return choices;
 const me=s.family.find(p=>p.id===s.actorId),a=personality(s,me),b=spouse&&personality(s,spouse);
 return choices.map(c=>{
  if(['death','widow'].includes(c.familyAction))return c;
  const delta={...c.delta},tendency=direction(delta),notes=[];
  const [,,,key,reply]=traits[a.trait];
  if(delta[key]>0&&(a.trait!=='Générosité'||tendency==='Générosité')){
   delta.bienetre=(delta.bienetre??0)+2;notes.push(a.trait+' · '+reply);
  }else if((a.trait==='Prévoyance'&&delta.reserve<0)||(a.trait==='Timidité'&&delta.reputation>0)){
   delta.bienetre=(delta.bienetre??0)-1;notes.push('Une crainte te revient · '+a.fear+'.');
  }
  if(b){
   const objection=b.trait==='Jalousie'&&tendency==='Sociabilité'?'Tu as du temps pour tout le quartier… et pour nous ?':
    b.trait==='Prévoyance'&&delta.reserve<0?'Et si nous manquions d’argent cet hiver ?':
    delta.energie<=-5?'Tu vas encore rentrer à bout de forces…':
    delta.liens<0?'J’aimerais qu’on se voie davantage.':null;
   if(objection){delta.liens=(delta.liens??0)-1;notes.push(spouse.name+' · « '+objection+' »')}
   else if(tendency===b.trait){delta.liens=(delta.liens??0)+2;notes.push(spouse.name+' · « C’est aussi ce que j’espérais. »')}
  }
  return {...c,delta,tendency,notes};
 });
}
