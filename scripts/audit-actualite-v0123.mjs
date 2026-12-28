import {planActuality,actualityRecord} from '../docs/actualite.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
import {housing,planHousing} from '../docs/logement.mjs';
import {recoveryMembers,planRecovery} from '../docs/convalescence.mjs';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {setRiskMode,riskEvent} from '../docs/aleas.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {enroll,access,jobs,occupation} from '../docs/metiers.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {district,planVisit} from '../docs/quartier.mjs';
import {care,planCare} from '../docs/hygiene.mjs';
import {relatives,mailOptions} from '../docs/correspondance.mjs';
import {actionsFor,relationAvailable,relationTargets,resolveRelation} from '../docs/relations.mjs';
import {loveState,loveChoice,prospects} from '../docs/sentiments.mjs';
import {familyEvents,planFamilyEvent} from '../docs/famille-fetes.mjs';
import {planHome,budgetOptions} from '../docs/foyer.mjs';
const modes={},purchases={},careTypes={};let plannedOrders=0,plannedCare=0;const actualChoices={};let replaced=0,switched=0;
const counts={};let years=0,handovers=0,children=0,mail=0,activities=0;
const total=Number(process.argv[2]??32);
for(let n=0;n<total;n++){
 let s=E.create('Camille',n%2?'f':'m',n%4<2?'paris':'village',n%8<4?'modeste':'aise');
 s.sideStory.seed=s.relations.seed='audit-aleas-'+n;
 s=setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),n%5?'historical':'gentle');
 for(let y=1884;y<=1945;y++){
  if(s.ended)s=E.continue1940(s);
  for(const person of recoveryMembers(s)){const mode=person.options[(y+n)%person.options.length];s=planRecovery(s,y,person.personId,mode);modes[mode]=(modes[mode]??0)+1;}
  // Dynamic choices only, since successor ages are no longer predetermined.
  if(s.age>=14&&!occupation(s).work&&!occupation(s).training){
   const job=jobs.find(j=>j.sector==='Artisanat'&&!access(s,j).errors.length);
   if(job)s=enroll(s,y,s.actorId,job.id);
  }
  if(s.age>=18&&y%5===0){
   const o=budgetOptions.find(o=>o.id==='half');
   if(o)s=planHome(s,y,s.actorId,'budget',s.actorId,'half');
  }
  if(y%5===0){const power=housing(s).projects.find(p=>p.id==='power'&&!p.blocked);if(power){try{s=planHousing(s,y,'power')}catch{}}}
  if(y%3===0){const m=market(s),stock=m.stock.filter(x=>x.index>=16&&!x.missing&&!x.owner&&(m.available>=x.reserve||m.cash>=x.price));
   if(stock.length){const x=stock[(y+n)%stock.length];s=planOrder(s,y,s.actorId,x.id,m.cash>=x.price?'cash':'reserve');plannedOrders++;}}
  if(s.age>=6){
   const d=district(s);if(!d.away&&d.places.length)s=planVisit(s,y,s.actorId,d.places[y%d.places.length].id,0);
   const target=relationTargets(s).find(t=>!t.dead&&actionsFor(t).some(a=>relationAvailable(s,t,a)));
   if(target){const a=actionsFor(target).find(a=>relationAvailable(s,target,a));s=resolveRelation(s,y,s.actorId,target.id,a.id)}
   const model=care(s),opts=model.offers.filter(o=>!o.blocked);const c=opts.length?opts[(y+n)%opts.length]:null;if(c&&y%4===0){const target=model.targets[(n+y)%model.targets.length];s=planCare(s,y,s.actorId,c.id,target.id);plannedCare++;}
  }
  if(y%3===0){const l=leisure(s).offers.find(o=>!o.blocked);if(l){s=planLeisure(s,y,s.actorId,l.id,l.season);activities++}}
  const f=familyEvents(s).offers.find(o=>o.options.some(c=>!c.blocked));
  if(f&&y%5===0)s=planFamilyEvent(s,y,s.actorId,f.kind,f.targetId,f.options.find(c=>!c.blocked).id);
  if(n%7===0&&s.age>=21&&y>=1905&&y<1939){
   const state=loveState(s),action=['marry','engage','declare','date','letter','meet'].find(a=>state.actions.includes(a));
   if(action)s=loveChoice(s,y,s.actorId,action,action==='meet'?prospects(s)[0].place:undefined);
  }
  if(y>=1940){
   const q=relatives(s).find(p=>mailOptions(s,p.id).length);
   if(q){const a=mailOptions(s,q.id)[0];s=E.chooseMail(s,y,s.actorId,q.id,a.id);mail++;}
  }
  const id=['1','2','observe'][(n+y)%3];
  if((n+y)%7===0){s=planActuality(s,y,s.actorId,'1');replaced++;}
  if((n+y)%5===0)s=planActuality(s,y,s.actorId,null);
  else s=planActuality(s,y,s.actorId,id);
  const target=s.family.find(p=>p.id!==s.actorId&&E.canPlay(s,p));
  if(target&&(n+y)%11===0&&s.actualite.plan){s=E.switchPerson(s,target.id);switched++;}
  const wanted=s.actualite.plan??{year:y,actorId:s.actorId,choiceId:'observe'};
  assert.ok(E.validate(s),'Avant : '+n+' '+y);
  const event=E.currentEvent(s);
  let i=event.choices.findIndex(c=>E.available(s,c)&&['partner','child','expand'].includes(c.familyAction));
  if(i<0)i=event.choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
  if(i<0)i=event.choices.findIndex(c=>E.available(s,c));
  const before=JSON.stringify(s),forecast=annualPlan(s,i),draw=riskEvent(s);
  const next=E.choose(s,y,i);
  assert.equal(JSON.stringify(s),before);
  assert.deepEqual(riskEvent(s),draw);
  assert.ok(E.validate(next),'Après : '+n+' '+y+' '+JSON.stringify(next.risks.history.at(-1)));
  assert.equal(next.treasury.cash,forecast.balance,'Pas de débit surprise');
  assert.deepEqual(next.actualite.history.at(-1),wanted);
  assert.equal(next.actualite.plan,null);
  assert.equal(next.actualite.history.length,y-1883);
  assert.ok(next.journal.at(-1).echoes.includes(actualityRecord(next,wanted).echo));
  actualChoices[wanted.choiceId]=(actualChoices[wanted.choiceId]??0)+1;
  const outcome=next.risks.history.find(e=>e.year===y);
  if(outcome){
   counts[outcome.kind]=(counts[outcome.kind]??0)+1;
   if(outcome.kind==='fatal'){const victim=next.family.find(p=>p.id===outcome.personId);if(victim.role==='Enfant')children++;if(next.actorId!==s.actorId)handovers++;}
  }else assert.deepEqual(next.journal.at(-1).changes,forecast.changes);
  for(const o of next.objects.filter(o=>o.year===y&&o.purchase)){purchases[o.purchase.id]=(purchases[o.purchase.id]??0)+1;}
  for(const o of next.care?.history.filter(o=>o.year===y)??[]){careTypes[o.id]=(careTypes[o.id]??0)+1;}
  s=next;years++;
 }
 const copy=E.importRun([],JSON.stringify(s))[0];assert.ok(E.validate(copy));assert.deepEqual(s.risks,copy.risks);assert.deepEqual(s.recovery,copy.recovery);assert.deepEqual(s.actualite,copy.actualite);
}
console.log(JSON.stringify({total,years,actualChoices,replaced,switched,counts,modes,plannedOrders,purchases,plannedCare,careTypes,handovers,children,mail,activities},null,2));
