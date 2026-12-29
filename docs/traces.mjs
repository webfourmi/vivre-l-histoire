import {annualLongRule} from './long-story.mjs';
import {messageText} from './nouvelles.mjs';
const get=(s,id)=>s.family.find(p=>p.id===id);
const alive=(p,y)=>!!p&&p.birthYear<=y&&(p.deathYear??Infinity)>=y;
const routes={
 strain:['savoir','Un cahier d’écolier','Les exercices de 1897 aident à déchiffrer les courriers officiels.','Un cahier de calcul passe de main en main. Une page reste libre pour y inscrire les dépenses de la semaine.'],
 craft:['habilete','Les gestes de l’atelier','Les gestes appris en 1897 permettent de remettre en état les outils de la maison.','Au fond d’un tiroir, un croquis de l’atelier montre comment assembler deux pièces de bois.'],
 solidarity:['liens','La table familiale','L’habitude de répartir les tâches en famille aide à organiser les journées malgré les absences.','Une vieille liste de corvées donne aux enfants l’idée de mettre en commun les courses de plusieurs foyers.']
};
const branches={
 'Entretenir la correspondance avec les proches':['savoir','Une lettre de 1914 accompagne ce souvenir.'],
 "Coordonner l'aide au foyer avec les proches":['liens','Les noms des voisins qui ont aidé en 1914 sont encore là.'],
 'Conserver les forces disponibles':['energie','Au dos du papier, une note de 1914 rappelle de ménager ses forces.']
};
const schedule={parent:6,advice:5,peace:4,letter:4};
function timeline(s,y){
 const out=[],origin=s.journal[1897-1884];
 if(origin&&origin.year<y&&origin.actorId==='p0'&&[1914,1930].includes(y)){
  const route=routes[annualLongRule(1897,origin.title,origin.choice)];
  if(route){
   const [key,title,first,next]=route;
   if(y===1914&&alive(get(s,'p0'),y))out.push({kind:'orientation',source:1897,actorId:'p0',targetId:'p0',title,text:first,delta:{[key]:5}});
   const middle=s.journal[1914-1884],branch=middle?.actorId==='p0'?branches[middle.choice]:null;
   if(y===1930)for(const child of s.family.filter(c=>c.parents.includes('p0')&&c.stats&&alive(c,y)&&y-c.birthYear>=6)){
    const delta={[key]:4};
    if(branch)delta[branch[0]]=(delta[branch[0]]??0)+2;
    out.push({kind:'inherit',source:1897,actorId:'p0',targetId:child.id,title,text:next+(branch?' '+branch[1]:''),delta});
   }
  }
 }
 for(const e of s.inbox??[]){
  if(e.year>=y||e.index===2)continue;
  const person=get(s,e.actorId),other=get(s,e.targetId);
  const event=(target,title,text,delta)=>out.push({kind:e.kind,source:e.year,actorId:e.actorId,targetId:target.id,title,text,delta});
  if(e.kind==='support'&&e.index===0){
   if(y<e.year+3||!alive(person,y)||!alive(other,y))continue;
   if(s.journal.some(j=>j.year<y&&j.traces?.some(t=>t.kind==='support'&&t.actorId===e.actorId&&t.source===e.year)))continue;
   const last=s.journal[y-1-1884];
   const crisis=y>=1914&&y<=1918||y>=1940&&y<=1945||last?.actorId===person.id&&(last.changes.energie<0||last.changes.bienetre<0);
   if(!crisis)continue;
   const kid=s.family.find(c=>c.parents.includes(person.id)&&alive(c,y)&&y-c.birthYear<14);
   event(person,'L’aide en retour',other.name+(kid?' accueille '+kid.name+' quelques jours.':' prend le relais pour les courses et la lessive.')+' Le prêt de main-forte rappelle le don de '+e.year+'.',{energie:6,bienetre:3});
   continue;
  }
  if(y!==e.year+schedule[e.kind])continue;
  if(e.kind==='advice'&&alive(other,y))event(other,'Le conseil qui est resté',e.index===0?'Les soirées de révision avec '+person.name+' portent leurs fruits. Le vieux cahier sert à préparer un examen.':'Le geste appris avec '+person.name+' revient au moment de réparer une armoire.',{[e.index===0?'savoir':'habilete']:5});
  if(!alive(person,y))continue;
  if(e.kind==='parent')event(person,'Le chemin du marché','En retrouvant le panier de '+other.name+', les souvenirs de courses partagées reviennent.',{bienetre:3,liens:2});
  if(e.kind==='letter')event(person,'Une lettre retrouvée','Une page de la correspondance avec '+other.name+' tombe d’un livre. Les nouvelles de cette année-là reprennent vie.',{bienetre:3});
  if(e.kind==='peace')event(person,'Une dispute qui a servi','Le souvenir de la réconciliation avec '+messageText(s,e).name+' aide à trouver les mots pour calmer une nouvelle discussion.',{liens:4});
 }
 return out;
}
const fields=['kind','source','actorId','targetId'];
export function resolveTraces(s,apply,echoes){
 const events=timeline(s,s.year);
 if(!events.length)return [];
 s.tracesFrom??=s.year;
 return events.map(e=>{
  const target=get(s,e.targetId),changes=apply(target,e.delta);
  echoes.push('Souvenir de '+e.source+' · '+target.name+' · '+e.title+'. '+e.text);
  return {...Object.fromEntries(fields.map(k=>[k,e[k]])),changes};
 });
}
export function validTraces(s){
 if(!Object.hasOwn(s,'tracesFrom'))return !s.journal.some(j=>Object.hasOwn(j,'traces'));
 if(!Number.isInteger(s.tracesFrom)||s.tracesFrom<1894||s.tracesFrom>=s.year||!s.journal[s.tracesFrom-1884]?.traces?.length)return false;
 for(const j of s.journal){
  const events=j.year<s.tracesFrom?[]:timeline(s,j.year);
  if(!events.length){if(Object.hasOwn(j,'traces'))return false;continue}
  if(!Array.isArray(j.traces)||j.traces.length!==events.length)return false;
  for(const [i,t] of j.traces.entries()){
   const e=events[i];
   if(!t||fields.some(k=>e[k]!==t[k])||!t.changes||Object.keys(t.changes).length!==Object.keys(e.delta).length)return false;
   if(!Object.entries(e.delta).every(([k,v])=>Number.isInteger(t.changes[k])&&t.changes[k]>=0&&t.changes[k]<=v))return false;
  }
 }
 return true;
}
export function traceHistory(s){
 return s.journal.filter(j=>j.traces).flatMap(j=>timeline(s,j.year).map((e,i)=>{
  const reply=s.inbox?.find(m=>m.actorId===e.actorId&&m.year===e.source&&m.kind===e.kind);
  return {...e,year:j.year,changes:j.traces[i].changes,origin:get(s,e.actorId).name,target:get(s,e.targetId).name,
   decision:reply?messageText(s,reply).answer.label:s.journal[e.source-1884].choice};
 })).reverse();
}
export const dueTraces=s=>s.ended?[]:timeline(s,s.year).map(e=>({...e,target:get(s,e.targetId).name}));
