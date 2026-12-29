import {relationTargets,contactAt,relationSeed} from './relations.mjs';
import {engagedBefore,loveState,loveChoice} from './sentiments.mjs';
import {seededRandom} from './names.mjs';
import {parentBirth} from './proches.mjs';
import {statAfter} from './equilibre.mjs';
import {priceAt} from './economie.mjs';
import {lastYear} from './calendrier.mjs';

const who=(s,id)=>s.family.find(p=>p.id===id);
const choice=(label,reply,bond,delta={},child={})=>({label,reply,bond,delta,child});
const scenes={
 invite:['Une invitation pour dimanche','« On mettra un couvert de plus. Tu viens partager le repas ? »',
  choice('Partager le repas','Le dessert a duré tout l’après-midi.',6,{bienetre:3}),
  choice('Proposer une promenade','Vous rentrez avec les chaussures pleines de poussière.',4,{energie:2})],
 news:['Des nouvelles du quartier','« Tu te souviens de notre cachette ? On a retrouvé une boîte pleine de billes. »',
  choice('Revoir la cachette','Vous reconnaissez vos initiales sur le couvercle.',5,{bienetre:2}),
  choice('Écrire un mot','Un dessin de la cour accompagne ta réponse.',3,{liens:2})],
 letter:['Une lettre de loin','« Je me suis fait une place ici. Et chez vous, qu’est-ce qui a changé ? »',
  choice('Raconter les nouvelles de la famille','Ta lettre part avec une fleur séchée.',5,{liens:3}),
  choice('Joindre un souvenir écrit','Quelques lignes racontent une veillée d’autrefois.',4,{bienetre:2})],
 tension:['Un mot de trop','« Je n’ai pas pu finir ma phrase. Est-ce qu’on peut reprendre la conversation ? »',
  choice('Écouter et faire la paix','La conversation reprend, plus doucement.',10,{liens:2}),
  choice('Maintenir mon reproche','La discussion se termine froidement.',-8,{bienetre:-1})],
 peace:['Un pas vers toi','« Je regrette nos derniers mots. Veux-tu qu’on se revoie ? »',
  choice('Se réconcilier','Vous reprenez le fil de vos conversations.',12,{bienetre:3}),
  choice('Écrire avant de se revoir','Une première lettre brise le silence.',5,{liens:2})],
 advice:['Une décision à prendre','« J’hésite entre continuer à étudier et apprendre un métier. Tu en penses quoi ? »',
  choice('Réviser ensemble','Les cahiers restent ouverts jusque tard.',6,{},{savoir:4}),
  choice('Essayer un geste du métier','Vous fabriquez ensemble une petite étagère.',6,{},{habilete:4})],
 parent:['Un parent demande de l’aide','« Le panier du marché devient trop lourd. Peux-tu passer cette semaine ? »',
  choice('Porter les provisions','Le panier est rangé et le feu rallumé avant ton départ.',7,{energie:-2,liens:3}),
  choice('Organiser un relais','Deux voisins se partageront les courses.',4,{liens:2})],
 support:['Une fin de mois difficile','« Je n’arrive plus à régler toutes les factures. Peux-tu me dépanner ? »',
  choice('Envoyer de l’argent','Une lettre de remerciement arrive quelques jours plus tard.',8,{liens:3}),
  choice('Aider à reprendre les comptes','Vous trouvez ensemble une dépense à repousser.',4,{liens:1})],
 proposal:['Une demande en mariage','« Depuis nos fiançailles, je rêve de notre première maison. Veux-tu qu’on se marie cette année ? »',
  choice('Oui, nous marier cette année','Vous commencez votre vie commune.',0),
  choice('Attendre encore','Vous restez fiancés et prenez le temps de réfléchir.',0)]
};
const variants={
 invite:['« Dimanche, on partagera la soupe et le pain. Il y a de la place à table pour toi. »','« J’ai gardé le dernier pot de confiture pour ta visite. Viendras-tu dimanche ? »'],
 news:['« Te souviens-tu de la cour où on jouait aux billes ? J’y ai fait un tour hier. »'],
 parent:['« J’ai dû m’arrêter deux fois en revenant du marché. Tu pourrais m’aider ? »'],
 tension:['« Depuis l’autre soir, je repense à notre dispute. Peut-on en parler ? »'],
 advice:['« J’aimerais savoir fabriquer quelque chose de mes mains. Et si les livres finissaient par me manquer ? »'],
 letter:['« Ici les journées filent. Le dimanche, nos repas de famille me manquent. »'],
 support:['« Les dépenses se sont accumulées. Je ne sais plus par quel bout commencer. »']
};
const skip=choice('Décliner sans pénalité','Tu déclines cette fois, sans autre conséquence.',0);
const previous=(s,id,y)=>(s.inbox??[]).filter(e=>e.actorId===id&&e.year<y);
const row=(s,id,y)=>s.inbox?.find(e=>e.actorId===id&&e.year===y);
const amount=(s,e)=>e.kind==='support'&&e.index===0?priceAt(s,20,e.year):0;
export function messageText(s,e){
 const person=e.kind==='proposal'?engagedBefore(s,e.actorId,e.year):contactAt(s,e.actorId,e.targetId,e.year);
 const [title,body,a,b]=scenes[e.kind],options=[a,b,skip].map((o,index)=>({...o,cost:amount(s,{...e,index})}));
 const lines=[body,...(variants[e.kind]??[])],count=previous(s,e.actorId,e.year).filter(x=>x.kind===e.kind).length;
 return {...e,title,body:lines[count%lines.length],name:person.name,options,answer:options[e.index]};
}
function eligible(s,id,q,y){
 const p=who(s,id),age=y-p.birthYear,t=who(s,q.id),types=[];
 if(!t)return q.id==='npc:friend'?['news','invite','tension']:['invite','tension'];
 const years=y-(t.birthYear??parentBirth(s,t.id));
 if(p.parents.includes(t.id)&&age>=16&&years>=55)types.push('parent');
 if(t.parents.includes(id)&&years>=12&&years<=20)types.push('advice');
 if(age>=18&&years>=18&&p.parents.some(k=>t.parents.includes(k)))types.push('support');
 if(years>=18&&age>=16){
  if(t.partnerId===id)types.push('invite','tension');
  else if(t.residence==='leave'||p.residence==='leave')types.push('letter');
  else types.push('invite');
 }
 return types;
}
export function incoming(s){
 const id=s.actorId,y=s.year;
 if(s.ended||s.age<6)return null;
 const answered=row(s,id,y);
 if(answered)return messageText(s,answered);
 const last=previous(s,id,y),recent=(kind,t,n)=>last.some(e=>e.kind===kind&&(!t||e.targetId===t)&&y-e.year<n);
 const love=loveState(s);
 const show=(kind,targetId)=>messageText(s,{year:y,actorId:id,targetId,kind});
 if(love.actions.includes('marry')&&!recent('proposal',love.contact.id,4))return show('proposal',love.contact.id);
 const rng=seededRandom(relationSeed(s)+'|inbox|'+id+'|'+y);
 const offers=[];
 for(const t of relationTargets(s)){
  if(t.dead||t.visits||t.id.startsWith('npc:work')||t.id.startsWith('npc:acquaintance'))continue;
  const prior=last.findLast(e=>e.targetId===t.id);
  if(prior?.kind==='tension'&&prior.index===1&&y-prior.year<=3)return show('peace',t.id);
  for(const kind of eligible(s,id,t,y)){
   if(recent(kind,null,kind==='invite'?3:5))continue;
   if(kind==='tension'&&(s.age<12||y<1900&&t.id!=='npc:friend'))continue;
   if(['invite','news'].includes(kind)&&t.score<25)continue;
   offers.push({kind,target:t.id,priority:rng()+(['advice','letter','parent','support'].includes(kind)?1:0)});
  }
 }
 if(!offers.length||rng()>.68)return null;
 const best=offers.sort((a,b)=>b.priority-a.priority)[0];return show(best.kind,best.target);
}
export function answerMessage(s,offer,index){
 const m=incoming(s);
 if(!m||m.answer||!offer||!['actorId','year','kind','targetId'].every(k=>offer[k]===m[k])||![0,1,2].includes(index))throw Error('Cette demande n’est plus disponible.');
 const {year,actorId,targetId,kind}=m,a=m.options[index];
 const n=kind==='proposal'&&index===0?loveChoice(s,year,actorId,'marry'):structuredClone(s);
 const actor=who(n,actorId),target=who(n,targetId);
 if(a.cost>actor.cash)throw Error('Épargne personnelle insuffisante.');
 if(a.cost){actor.cash-=a.cost;target.cash+=a.cost}
 for(const [k,d] of Object.entries(a.delta))n.stats[k]=actor.stats[k]=statAfter(n,k,actor.stats[k],d);
 for(const [k,d] of Object.entries(a.child))target.stats[k]=statAfter(n,k,target.stats[k],d);
 (n.inbox??=[]).push({year,actorId,targetId,kind,index,bond:a.bond,cost:a.cost});
 return n;
}
export function validInbox(s){
 if(!Object.hasOwn(s,'inbox'))return true;
 if(!Array.isArray(s.inbox)||s.inbox.length>62*s.family.length)return false;
 let y=1883;const seen=new Set();
 for(const e of s.inbox){
  if(!e||!Number.isInteger(e.year)||e.year<y||e.year>Math.min(lastYear(s),s.year)||!Object.hasOwn(scenes,e.kind)||![0,1,2].includes(e.index))return false;
  const p=who(s,e.actorId),key=e.actorId+'|'+e.year;
  if(!p?.stats||e.year-p.birthYear<6||e.year>(p.deathYear??Infinity)||seen.has(key))return false;
  if(e.kind==='proposal'){
   if(engagedBefore(s,e.actorId,e.year)?.id!==e.targetId||e.index===0&&!s.love.some(a=>a.actorId===e.actorId&&a.year===e.year&&a.action==='marry'))return false;
  }else{
   const q=contactAt(s,e.actorId,e.targetId,e.year);
   if(!q||q.dead||e.year>(q.deathYear??Infinity)||q.visits)return false;
   if(e.kind==='peace'){
    const prior=previous(s,e.actorId,e.year).findLast(a=>a.targetId===e.targetId);
    if(prior?.kind!=='tension'||prior.index!==1||e.year-prior.year>3)return false;
   }else if(e.kind==='letter'){
    if(!who(s,e.targetId)||e.year-p.birthYear<16)return false;
   }else if(!eligible(s,e.actorId,q,e.year).includes(e.kind)&&!(e.kind==='invite'&&who(s,e.targetId)))return false;
  }
  const a=messageText(s,e).answer;
  if(e.cost!==a.cost||e.bond!==a.bond)return false;
  seen.add(key);y=e.year;
 }
 return true;
}
