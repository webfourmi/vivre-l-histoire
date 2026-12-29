import {parentsView,accounts,homeKey} from './lignees.mjs';
import {actuality} from './actualite.mjs';
import {recoveryMembers,recoveryModes} from './convalescence.mjs';
import {autonomy} from './autonomie.mjs';
import {familyEvents} from './famille-fetes.mjs';
import {monetary,priceUnits} from './ressources.mjs';
import {district} from './quartier.mjs';
import {wardrobe} from './vetements.mjs';
import {choose} from './engine.mjs';
import {housing} from './logement.mjs';
import {market} from './commerces.mjs';
import {care} from './hygiene.mjs';
import {food} from './alimentation.mjs';
import {travel} from './transports.mjs';
import {information} from './information.mjs';
import {leisure} from './loisirs.mjs';
import {plannedHome,forecast,budgetMode} from './foyer.mjs';

// Read-only projection. Household activities and annual effects are not fixed costs.
export function annualPlan(s,index){
 const rows=[];
 const add=(view,category,title,reserve,edit,detail='',cash=0)=>rows.push({view,category,title,reserve,edit,detail,cash});
 if(!s.ended){
  for(const p of parentsView(s))if(p.plan)add('household','Parents',p.selected.label,0,'Revoir le rythme',p.name);
  const actual=actuality(s);if(actual?.plan)add("game","Actualité",actual.selected.label,0,"Revoir l’actualité",actual.title+" · "+s.family.find(p=>p.id===actual.plan.actorId).name);
  for(const p of recoveryMembers(s))add('care','Convalescence',p.name+' · '+recoveryModes[p.mode],0,'Revoir la convalescence','Revenu de travail : '+p.percent+' % si concerné');
  for(const p of plannedHome(s))add(p.child?'children':'household',p.child?'Enfants':'Foyer',p.label,0,p.child?'Revoir les enfants':'Revoir le foyer',p.name+(p.blocked?' · disponibilité à vérifier':'')+' · effets variables');
  const h=s.dwelling?.plan&&housing(s).plan;
  if(h)add('dwelling','Logement',h.label,h.cost,'Revoir le projet de logement',h.relocation?h.rooms+' pièce'+(h.rooms===1?'':'s')+' après déménagement':h.roomsAdded||h.id==='move'?(housing(s).rooms+(h.roomsAdded??1))+' pièces après travaux':'');
  const o=s.order&&market(s).order;
  if(o)add('shops','Commande',o.label,o.mode==='reserve'?o.reserve:0,'Revoir la commande',o.payer,o.mode==='cash'?o.price:0);
  const a=s.autonomy?.plan&&autonomy(s).plan;if(a)add('autonomy','Autonomie',a.label,0,'Revoir l’aide',a.helper+' → '+a.target+' · '+a.time+' % du temps');
  const c=s.care?.plan&&care(s).plan;
  if(c)add('care','Hygiène et soins',c.title,c.cost,'Revoir les soins',c.name);
  const f=s.food?.plan&&food(s).plan;
  if(f)add('food','Alimentation',f.title,f.cost,'Revoir la préparation');
  const t=s.travel?.plan&&travel(s).plan;
  if(t)add('travel','Déplacement',t.title,t.cost,'Revoir le déplacement',t.purposeLabel);
  const i=s.info?.plan&&information(s).plan;
  if(i)add('information','Information',i.title,i.cost,'Revoir la communication',i.topicLabel);
  for(const l of s.leisure?leisure(s).plans:[]){add('leisure','Loisirs · '+l.season,l.title,l.recoveryBlocked?0:l.cost,'Revoir '+l.season.toLowerCase(),(l.date??'')+(l.recoveryBlocked?' · à remplacer (convalescence)':''));Object.assign(rows.at(-1),{activityId:l.id,season:l.season,actorId:l.actorId});}
  const w=s.clothes?.plan&&wardrobe(s).plan;
  if(w)add('clothes','Garde-robe',w.title,w.cost,'Revoir la garde-robe');
  const v=s.visits?.plan&&district(s).plan;
  if(v)add('visits','Visite',v.place+' · '+v.title,0,'Revoir la visite',v.name+(v.delta.energie<0?' · −'+Math.abs(v.delta.energie)+' énergie':''));
  const fEvent=s.familyEvents?.plan&&familyEvents(s).plan;if(fEvent)add('family-events','Événement familial',fEvent.title,fEvent.cost,'Revoir la fête familiale',fEvent.label);
 }
 const money=monetary(s);
 if(money)for(const row of rows)row.reserve=priceUnits(s,row.reserve);
 const committed=rows.reduce((n,r)=>n+r.reserve,0),current=money?s.treasury.cash:s.stats.reserve;
 if(index!==undefined){
  const next=choose(s,s.year,index,undefined,undefined,{preview:true});
  const closing=accounts(next).find(a=>a.id===homeKey(s));
  const budget=closing.home?.years.find(b=>b.year===s.year)?.budget??null;
  const keys={autonomy:'autonomy','family-events':'familyEvents',visits:'visits',dwelling:'dwelling',care:'care',food:'food',travel:'travel',information:'info',leisure:'leisure',clothes:'clothes'};
  for(const row of rows){
   if(['household','children'].includes(row.view)||['Parents','Convalescence','Actualité'].includes(row.category))continue;
   row.cancelled=row.view==='shops'?!next.objects.some(o=>o.purchase&&o.year===s.year):!next[keys[row.view]]?.history.some(e=>e.year===s.year&&(row.view!=='leisure'||e.id===row.activityId&&e.actorId===row.actorId));
  }
  return {rows,current,money,committed:rows.reduce((n,r)=>n+(r.cancelled?0:r.reserve),0),balance:money?closing.treasury.cash:next.stats.reserve,budget,projected:true,
   changes:next.journal.at(-1).changes,actorId:s.actorId};
 }
 return {rows,current,money,committed,balance:current-committed,budget:!s.ended&&budgetMode(s)!=='off'?forecast(s).budget:null};
}
