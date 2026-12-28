import {lastYear} from './calendrier.mjs';
import {relationTargets,contactAt} from './relations.mjs';

// Original fictional stories about existing acquaintances, not a second affinity
// score. Each choice changes the text and the invitation at the next chapter.
const plots={
 friend:{
  title:'Un carnet de souvenirs',min:8,
  first:{text:'Cette connaissance d’enfance te propose de garder la trace des petites choses qui changent autour de vous.',choices:[
   ['Imaginer un carnet à deux','Vous décidez de recueillir quelques souvenirs communs.'],
   ['Préférer les souvenirs racontés de vive voix','Vous convenez de vous raconter vos souvenirs quand vous en aurez l’occasion.']]},
  second:[
   {text:'Le carnet a pris forme. Une page reste blanche : que voudriez-vous y retenir ?',choices:[['Noter un lieu que vous aimez','Une page évoque un lieu partagé et les habitudes qui y sont liées.'],['Noter un moment important de votre amitié','Les mots gardent la trace de ce qui vous a rapprochés.']]},
   {text:'Votre connaissance se souvient d’une ancienne conversation. Elle aimerait savoir ce dont tu te souviens.',choices:[['Raconter un souvenir amusant','Vous retrouvez le sourire en évoquant un moment léger.'],['Raconter une chose que tu as apprise','Vous reliez ce souvenir aux changements vécus depuis.']]}],
  third:[
   {text:'Le souvenir choisi revient dans votre conversation. Peut-être pourrait-il être raconté à quelqu’un d’autre ?',choices:[['Partager l’histoire avec les proches','Le souvenir devient une histoire racontée autour de vous.'],['Garder ce souvenir entre vous','Il reste un souvenir personnel lié à cette amitié.']]},
   {text:'Le temps a passé depuis cet échange. Ta connaissance souhaite garder une trace de ce que vous vous étiez dit.',choices:[['Reprendre le fil de la conversation','Vous complétez le souvenir par ce qui vous est arrivé depuis.'],['Clore ce moment par quelques mots chaleureux','Vous vous quittez sur le souvenir de cette conversation.']]}]
 },
 local:{
  title:'Les visages du quartier',min:12,
  first:{text:'Au cours de vos rencontres, cette personne t’a fait remarquer combien les habitudes des gens changent. Elle te demande ce qui retient ton attention.',choices:[
   ['Évoquer les gestes et métiers du lieu','Vous commencez à parler des petits gestes du quotidien.'],
   ['Évoquer les gens qui passent et leurs histoires','Vous prêtez attention aux liens qui se nouent autour du lieu.']]},
  second:[
   {text:'Votre précédent échange a donné envie à cette personne de te raconter comment elle a appris l’un de ses gestes familiers.',choices:[['Poser des questions sur les outils et les méthodes','Le récit devient une leçon de savoir-faire.'],['Demander comment les habitudes ont changé','Vous comparez les façons de faire au fil des années.']]},
   {text:'Cette personne revient à vos conversations sur les gens du quartier. Elle évoque les nouveaux visages et les habitudes qui restent.',choices:[['Comparer vos souvenirs de rencontres','Vous vous rappelez quelques visages et conversations.'],['Écouter le récit sans interrompre','Tu reçois ces souvenirs avec attention.']]}],
  third:[
   {text:'Après ces échanges, votre connaissance te demande ce que tu as retenu de ce lieu.',choices:[['Raconter un savoir-faire découvert ici','Tu donnes des mots à ce que ces rencontres t’ont appris.'],['Raconter les changements observés','Vous évoquez ensemble les habitudes qui ont disparu ou perduré.']]},
   {text:'En repensant à vos conversations, cette personne se demande ce que les rencontres du quartier représentent pour toi.',choices:[['Évoquer la confiance née des visites','Vous évoquez la familiarité construite au fil du temps.'],['Évoquer la diversité des gens croisés','Ces échanges deviennent un souvenir du lieu et de ses habitants.']]}]
 },
 neighbor:{
  title:'Une petite habitude de voisinage',min:14,
  first:{text:'Une connaissance propose de prendre le temps d’échanger des nouvelles plus régulièrement, quand les journées le permettent.',choices:[
   ['Préférer parler des petites affaires pratiques','Vous convenez de partager des idées et des conseils utiles.'],
   ['Préférer parler de vos vies et souvenirs','Vous convenez de vous donner des nouvelles personnelles.']]},
  second:[
   {text:'Cette connaissance se rappelle votre accord. Elle souhaite te raconter une solution simple qui lui a facilité le quotidien.',choices:[['Échanger une idée à ton tour','Votre conversation devient un échange de savoir-faire.'],['Remercier et écouter les détails','Tu comprends mieux ce qui a compté pour cette personne.']]},
   {text:'Cette connaissance revient sur une histoire racontée l’autre fois. Elle aimerait savoir comment ta vie évolue.',choices:[['Parler d’un changement dans ta vie','Vous partagez une conversation personnelle.'],['Laisser surtout l’autre raconter son chemin','Tu gardes un souvenir de ce moment d’écoute.']]}],
  third:[
   {text:'Au fil des échanges, une habitude est née. Ta connaissance te demande ce que ces conversations t’ont apporté.',choices:[['Remercier pour les conseils et l’entraide','Vous reconnaissez la place de ces petits services dans la vie quotidienne.'],['Dire que le simple échange t’a fait du bien','Vous retenez surtout le plaisir d’avoir parlé.']]},
   {text:'Votre rencontre de ce jour ravive les souvenirs des conversations précédentes.',choices:[['Évoquer le chemin parcouru ensemble','Vous relisez ces moments comme une petite histoire commune.'],['Remercier simplement pour ces rencontres','L’histoire s’achève sur une parole chaleureuse.']]}]
 }};
const who=(s,id)=>s.family.find(p=>p.id===id);
const list=s=>s.chronicles??[];
const kindFor=t=>t?.id==='npc:friend'?'friend':t?.id?.startsWith('local:')?'local':'neighbor';
const alive=(p,y)=>!!p?.stats&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y);
const known=(s,id,t,y)=>!!t&&!t.family&&(
 (t.visits??[]).some(v=>v.year<y)||
 (s.relations?.entries??[]).some(e=>e.actorId===id&&e.targetId===t.id&&e.year<y&&e.after>=e.before)
);
const sequence=(s,id,kind)=>list(s).filter(e=>e.actorId===id&&e.kind===kind);
function chapter(kind,stage,previous){
 const plot=plots[kind];return stage===0?plot.first:stage===1?plot.second[previous[0].choice]:plot.third[previous[1].choice];
}
export function chronicleText(s,entry){
 const prior=sequence(s,entry.actorId,entry.kind).filter(e=>e.stage<entry.stage),p=plots[entry.kind];
 const scene=chapter(entry.kind,entry.stage,prior),t=contactAt(s,entry.actorId,entry.targetId,entry.year);
 const [label,reply]=scene.choices[entry.choice];
 return {title:p.title,chapter:entry.stage+1,name:t.name,actor:who(s,entry.actorId).name,text:scene.text,label,reply};
}
export function chronicleOffer(s){
 const p=who(s,s.actorId);
 if(s.ended||!alive(p,s.year)||p.war==='mobilise'||s.age<8||list(s).some(e=>e.year===s.year))return null;
 const histories=list(s).filter(e=>e.actorId===s.actorId),targets=relationTargets(s);
 const active=histories.findLast(e=>e.stage<2&&!histories.some(q=>q.kind===e.kind&&q.stage===2)&&targets.some(t=>t.id===e.targetId&&!t.family&&!t.dead));
 let target,kind,stage,previous;
 if(active){
  if(s.year<active.year+2)return null;
  target=targets.find(t=>t.id===active.targetId&&!t.family&&!t.dead);
  kind=active.kind;stage=active.stage+1;previous=sequence(s,s.actorId,kind);
 }else{
  if(s.year>lastYear(s)-4)return null;
  target=targets.filter(t=>!t.family&&!t.dead&&t.score>=40&&known(s,s.actorId,t,s.year)&&s.age>=plots[kindFor(t)].min&&!histories.some(e=>e.kind===kindFor(t)))
   .sort((a,b)=>Number(!!b.visits)-Number(!!a.visits)||b.score-a.score||a.id.localeCompare(b.id))[0];
  if(!target)return null;
  kind=kindFor(target);stage=0;previous=[];
 }
 if(!target)return null;
 const scene=chapter(kind,stage,previous);
 return {year:s.year,actorId:s.actorId,targetId:target.id,kind,stage,name:target.name,title:plots[kind].title,...scene};
}
export function chronicleWaiting(s){
 const a=list(s).filter(e=>e.actorId===s.actorId);
 const r=a.findLast(e=>e.stage<2&&!a.some(x=>x.kind===e.kind&&x.stage===2)&&contactAt(s,s.actorId,e.targetId,Math.min(s.year,lastYear(s))));
 return r?{title:plots[r.kind].title,name:contactAt(s,r.actorId,r.targetId,r.year).name,earliest:r.year+2,chapter:r.stage+2}:null;
}
export function resolveChronicle(s,year,actorId,targetId,kind,stage,choice){
 const offer=chronicleOffer(s);
 if(!offer||year!==s.year||actorId!==s.actorId||targetId!==offer.targetId||kind!==offer.kind||stage!==offer.stage||!Number.isInteger(choice)||!offer.choices[choice])throw Error('Rencontre indisponible ou déjà racontée.');
 const n=structuredClone(s);n.chronicles??=[];n.chronicles.push({year,actorId,targetId,kind,stage,choice});return n;
}
export function validateChronicles(s){
 if(!Object.hasOwn(s,'chronicles'))return true;
 if(!Array.isArray(s.chronicles)||s.chronicles.length>62)return false;
 const seen=new Map(),active=new Map();let year=1883;
 for(const e of s.chronicles){
  if(!e||!Number.isInteger(e.year)||e.year<=year||e.year>Math.min(s.year,lastYear(s))||!Object.hasOwn(plots,e.kind)||!Number.isInteger(e.stage)||e.stage<0||e.stage>2||![0,1].includes(e.choice))return false;
  const p=who(s,e.actorId),t=contactAt(s,e.actorId,e.targetId,e.year);
  if(!alive(p,e.year)||e.year-p.birthYear<plots[e.kind].min||e.year>=1914&&e.year<=1918&&p.sex==='m'&&1914-p.birthYear>=20&&1914-p.birthYear<=40||!t||t.family||kindFor(t)!==e.kind)return false;
  const key=e.actorId+'|'+e.kind,prior=seen.get(key);
  if(e.stage===0){
   const previous=active.get(e.actorId);
   if(prior||previous&&contactAt(s,e.actorId,previous.targetId,e.year)||!known(s,e.actorId,t,e.year)||e.year>1941)return false;
   active.set(e.actorId,e);
  }else if(!prior||e.stage!==prior.stage+1||e.targetId!==prior.targetId||e.year<prior.year+2||active.get(e.actorId)?.kind!==e.kind)return false;
  if(e.stage===2)active.delete(e.actorId);else active.set(e.actorId,e);
  seen.set(key,e);year=e.year;
 }
 return true;
}
