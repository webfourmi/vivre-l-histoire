// Les âges des parents appartiennent à la simulation, jamais à l’état civil importé.
import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {historicalMortality} from './aleas.mjs';
import {contactAt,relationTargets} from './relations.mjs';
import {homeKey,accounts,wardCare} from './lignees.mjs';
import {priceAt} from './economie.mjs';
import {changeCash} from './ressources.mjs';
import {formatMoney} from './monnaie.mjs';

const get=(s,id)=>s.family.find(p=>p.id===id);
export function enableCircle(s){
 if(!s.risks||s.ended)throw Error('Choisis le mode de jeu avant de commencer.');
 if(s.circle)return s;
 return {...s,circle:{from:s.year,events:[]}};
}
export function parentBirth(s,id){
 const rng=seededRandom(sideSeed(s)+'|parents-014');
 const mother=23+Math.floor(rng()*6),father=26+Math.floor(rng()*6);
 return 1884-(s.lineage?.parents?.find(p=>p.id===id)?.age??(id==='p1'?mother:father));
}
export function dated(s,p){
 return s.circle&&p.birthYear===null?{...p,birthYear:parentBirth(s,p.id)}:p;
}
export function remembered(s,e){
 return dated(s,get(s,e.id)??contactAt(s,e.owner,e.id,e.year));
}
const token=(owner,id)=>id.startsWith('npc:')?owner+'|'+id:id;
export function circleDraw(s){
 if(!s.circle||s.risks?.mode!=='historical'||s.ended)return null;
 const people=new Map();
 for(const p of s.family){
  if(p.deathYear!==null)continue;
  if(p.birthYear===null)people.set(p.id,{id:p.id,owner:'p0',person:dated(s,p)});
  if(!p.stats||s.year-p.birthYear<6)continue;
  for(const t of relationTargets(s,p.id)){
   if(t.family||t.dead)continue;
   const key=token(p.id,t.id);
   if(!people.has(key)||people.get(key).person.score<t.score)people.set(key,{id:t.id,owner:p.id,person:t});
  }
 }
 let best=null;
 for(const [key,c] of people){
  const q=historicalMortality(s.year,c.person.sex,s.year-c.person.birthYear);
  const rng=seededRandom(s.risks.seed+'|proches-141|'+s.year+'|'+key);
  if(!q||rng()>=q.probability)continue;
  const priority=rng();
  if(!best||priority<best.priority)best={...c,priority};
 }
 return best;
}
const memento=p=>p.id==='p1'?'Médaillon de '+p.name:'Carnet de poche de '+p.name;
export function recordLoss(before,s,owner,id,echoes,apply){
 const target=get(s,id),person=target??contactAt(before,owner,id,s.year);
 const event={year:s.year,owner,id};
 s.circle.events.push(event);
 echoes.push('Registre · '+person.name+' · '+s.year+'.');
 if(!target)echoes.push(person.role+' · '+person.name+' disparaît de la vie du quartier.');
 if(target?.birthYear===null){
  const child=get(s,'p0'),recipient=child.deathYear===null?child:get(s,s.actorId);
  s.objects.push({id:'memoire-'+id,year:s.year,label:memento(person),originId:recipient.id,ownerId:recipient.id,transfers:[]});
  echoes.push(recipient.name+' conserve un souvenir transmissible · '+memento(person)+'.');
 }
 for(const p of s.family){
  if(!p.stats||p.deathYear!==null)continue;
  const t=relationTargets(before,p.id).find(x=>x.id===id);
  if(!target&&(!t||id.startsWith('npc:')&&owner!==p.id))continue;
  const close=p.parents.includes(id)||target?.parents.includes(p.id)||p.partnerId===id;
  if(!t&&!close&&p.id!==s.actorId)continue;
  const score=t?.score??(close?70:25);
  const grief=Math.round((close?8:1)+score*.15);
  const prior=p.stats.bienetre;
  apply(s,p,{bienetre:-grief,energie:-Math.ceil(grief/4)});
  if(p.id===s.actorId||close)echoes.push('Deuil de '+p.name+' · bien-être −'+(prior-p.stats.bienetre)+'.');
 }
 for(const w of wardCare(s))if(w.child.parents.includes(id))echoes.push(w.child.name+' est confié'+(w.child.sex==='f'?'e':'')+' à '+w.guardian+' jusqu’à ses 18 ans.');
}
export function rites(s){
 const e=s.circle?.events.at(-1);
 if(!e||s.ended||e.rite||e.year!==s.year-1)return [];
 const family=!!get(s,e.id);
 const cost=priceAt(s,family?30:5);
 return [{id:'simple',label:family?'Accepter l’aide des proches pour les obsèques':'Écrire un mot à la famille',cost:0},
  ...(s.treasury?[{id:'flowers',label:(family?'Participer aux obsèques':'Offrir des fleurs')+' · '+formatMoney(cost),cost,blocked:s.treasury.cash<cost}]:[])];
}
export function commemorate(s,year,actor,id){
 const option=rites(s).find(o=>o.id===id&&!o.blocked);
 if(year!==s.year||actor!==s.actorId||!option)throw Error('Hommage indisponible.');
 const n=structuredClone(s),e=n.circle.events.at(-1);
 e.rite={id,home:homeKey(n),cost:option.cost,actor};
 if(option.cost)changeCash(n,-option.cost,'funeral');
 const p=get(n,actor);
 n.stats.liens=p.stats.liens=Math.min(100,p.stats.liens+2);
 return n;
}
export function validateCircle(s){
 const all=accounts(s);
 if(!Object.hasOwn(s,'circle'))return !all.some(a=>a.treasury?.transactions.some(t=>t.kind==='funeral'))&&!s.objects.some(o=>o.id.startsWith('memoire-'));
 const h=s.circle;
 if(!s.risks||!Number.isInteger(h.from)||h.from<s.risks.from||h.from>Math.min(s.year,1945)||!Array.isArray(h.events)||h.events.length>62)return false;
 const seen=new Set(),paid=[];
 let last=h.from-1;
 for(const e of h.events){
  if(!e||!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!get(s,e.owner)?.stats||typeof e.id!=='string')return false;
  last=e.year;
  const key=token(e.owner,e.id),p=remembered(s,e),family=get(s,e.id);
  if(seen.has(key)||!p||p.birthYear>e.year||family&&family.deathYear!==e.year||!s.journal[e.year-1884]?.echoes.includes('Registre · '+p.name+' · '+e.year+'.'))return false;
  seen.add(key);
  if(e.rite){
   const {cost,home,id,actor}=e.rite,q=get(s,actor);
   if(e.year>=s.year||e.year>=1945||!q?.stats||q.birthYear>e.year+1||q.deathYear!==null&&q.deathYear<e.year+1||!all.some(a=>a.id===home))return false;
   if(id==='simple'?cost!==0:id!=='flowers'||!s.treasury||cost!==priceAt(s,family?30:5,e.year+1))return false;
   if(cost)paid.push({home,year:e.year+1,cost});
  }
 }
 for(const p of s.family){
  if(p.deathYear!==null&&p.deathYear>=h.from&&!seen.has(p.id))return false;
  if(p.birthYear===null){
   const o=s.objects.find(a=>a.id==='memoire-'+p.id);
   if(p.deathYear===null?o:!seen.has(p.id)||!o||o.year!==p.deathYear||o.label!==memento(p))return false;
  }
 }
 for(const a of all){
  const tx=a.treasury?.transactions.filter(t=>t.kind==='funeral')??[],payments=paid.filter(p=>p.home===a.id);
  if(tx.length!==payments.length||tx.some((t,i)=>t.year!==payments[i].year||t.amount!==-payments[i].cost))return false;
 }
 return true;
}
