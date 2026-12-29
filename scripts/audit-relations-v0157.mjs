import {incoming,answerMessage} from '../docs/nouvelles.mjs';
import {housing,planHousing,roomLayout} from '../docs/logement.mjs';
import {funds} from '../docs/ressources.mjs';
import {tradeView,takeTradeAction} from '../docs/profession.mjs';
import {enableCircle,rites,commemorate} from '../docs/proches.mjs';
import {enableLineage,homeKey,accounts,parentsView,planParent,giftOptions,sendGift} from '../docs/lignees.mjs';
import {specialtyOptions,selectSpecialty} from '../docs/specialites.mjs';
import {setBudgetPolicy,reliefOptions} from '../docs/foyer.mjs';
// V0.15.7: synthetic lives, including new budget and specialisation choices.
import * as E from '../docs/engine.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy,indices} from '../docs/economie.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {setRiskMode,riskEvent} from '../docs/aleas.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {jobs,access,enroll,occupation} from '../docs/metiers.mjs';
import {extraJobs,planHome,timeUse,partnerOptions,budgetMode} from '../docs/foyer.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {actuality,planActuality} from '../docs/actualite.mjs';
import {food,planFood,foodResidents} from '../docs/alimentation.mjs';
import {relationTargets,actionsFor,relationAvailable,resolveRelation} from '../docs/relations.mjs';
import {recoveryMembers,planRecovery} from '../docs/convalescence.mjs';
import {seededRandom} from '../docs/names.mjs';
import {personalEventFor,personalChoiceAvailable} from '../docs/personal-events.mjs';
import {loveState,loveChoice,prospects} from '../docs/sentiments.mjs';

const stats=['sante','energie','bienetre','savoir','habilete','liens','reputation'];
const profiles=['recit-minimal','metier-prudent','famille-active','optimisation'];
const seasons=['Hiver','Printemps','Été','Automne'];
const pick=(rng,arr)=>arr[Math.floor(rng()*arr.length)];
const errors=[],samples=[],outcomes=[];
const nSeeds=Number(process.argv[2]??2);
for(const profile of profiles){
 const r={profile,replies:{},traces:{},housePlans:0,houseCompleted:0,extensions:0,tradeCount:0,envies:0,projets:0,scenes:0,traits:0,completed:0,parentLoss:0,contactLoss:0,tributes:0,orphan:0,departures:0,gifts:0,years:0,adultYears:0,eligibleChoices:0,lessThanTwo:0,anyZero:0,energyBelow20:0,healthBelow20:0,healthZero:0,zeroWithWork:0,highStats:0,statsObserved:0,gains:0,gainsAtMax:0,negativeCashAdult:0,budgetOffAdult:0,shortfalls:0,budgetYears:0,maxDeficitReal:0,loisirs:0,familyAction:0,actuality:0,risk:0,death:0,activeDeath:0,projectionMismatch:0,importFailure:0,maxSaveChars:0,finalCashReal:[],finalHealth:[],finalEnergy:[],familySizes:[],failures:0};
 for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m'])for(let seed=0;seed<nSeeds;seed++){
  const label=[profile,region,wealth,sex,seed].join('|'),rng=seededRandom(label);
  let s=E.create('Camille',sex,region,wealth);s.id=s.sideStory.seed=s.relations.seed=label;
  s=setRiskMode(enableBalance(activateTreasury(activateEconomy(s))),seed%2===0?'historical':'gentle');
  s=enableCircle(enableLineage(setBudgetPolicy(s,'historical')));
  const validate=(stage)=>{if(!E.validate(s))throw Error('État invalide '+stage)};
  let stage='initialisation';
  try{
   while(!s.ended||s.year===1940){
    if(s.ended)s=E.continue1940(s);
    const y=s.year;
    const rite=rites(s).filter(o=>!o.blocked).at(-1);if(rite){s=commemorate(s,y,s.actorId,rite.id);r.tributes++}
    stage='début';validate(stage);
    if(profile==='famille-active'&&s.age>=45&&y%5===0){
     const q=E.successorCandidates(s).filter(q=>y-q.birthYear>=21);
     if(q.length)s=E.switchPerson(s,pick(rng,q).id);
    }
    const p=E.activePerson(s);
    if(profile==='famille-active'){
     const parent=parentsView(s).find(x=>x.id==='p1');if(parent&&y%3===0)s=planParent(s,y,'p1','care');
     const c=E.childrenOf(s).find(c=>c.deathYear===null&&y-c.birthYear>=18&&c.residence!=='leave');
     if(c){s=planHome(s,y,s.actorId,'residence',c.id,'leave');r.departures++}
     const gift=giftOptions(s).find(g=>g.amount<=s.treasury.cash);
     if(gift&&y%2===0){s=sendGift(s,y,s.actorId,gift.id,gift.amount);r.gifts++}
    }
    if(profile!=='recit-minimal'){
     stage='métier';
     const o=occupation(s);
     if(!o.work&&!o.training){
      const pool=jobs.filter(j=>!access(s,j).errors.length);
      const job=profile==='metier-prudent'?pool.find(j=>j.id==='vente')??pool.find(j=>j.id==='domestique'):pick(rng,pool);
      if(job)s=enroll(s,y,s.actorId,job.id);
     }
     stage='spécialité';
     const spec=specialtyOptions(s);if(spec.length)s=selectSpecialty(s,y,s.actorId,profile==='metier-prudent'?'efficient':'responsible');
     if(reliefOptions(s,E.activePerson(s)).length)s=planHome(s,y,s.actorId,'relief',s.actorId,'ask');
     stage='convalescence';
     for(const q of recoveryMembers(s))s=planRecovery(s,y,q.personId,profile==='metier-prudent'&&q.options.includes('rest')?'rest':'adapt');
     stage='revenus';
     const extra=extraJobs(s,E.activePerson(s)).filter(o=>!o.blocked);
     const job=extra.find(o=>o.regular)||(profile==='optimisation'?extra.sort((a,b)=>b.pay-a.pay)[0]:null);
     if(job)s=planHome(s,y,s.actorId,'extra',s.actorId,job.id);
     if(profile==='famille-active'&&E.activePerson(s).partnerId&&p.stats&&s.age>=21){
      const partner=partnerOptions(s,E.activePerson(s)).find(o=>o.id==='trade');
      if(partner)s=planHome(s,y,s.actorId,'spouse',E.activePerson(s).partnerId,partner.id);
     }
     stage='loisirs';
     for(const season of seasons){
      const available=leisure(s).offers.filter(o=>o.season===season&&!o.blocked&&(!o.cost||profile==='famille-active'));
      const o=profile==='metier-prudent'?(season==='Printemps'?available.find(x=>x.cost===0):null):
       profile==='optimisation'?available.sort((a,b)=>Object.entries(b.delta).reduce((v,[k,d])=>v+Math.min(d,100-s.stats[k]),0)-Object.entries(a.delta).reduce((v,[k,d])=>v+Math.min(d,100-s.stats[k]),0))[0]:pick(rng,available);
      if(o)s=planLeisure(s,y,s.actorId,o.id,season);
     }
     stage='actualité';
     const opts=actuality(s).options.filter(o=>o.id!=='observe');
     s=planActuality(s,y,s.actorId,profile==='optimisation'?opts.slice().sort((a,b)=>Object.entries(b.delta).reduce((v,[k,d])=>v+Math.min(d,100-s.stats[k]),0)-Object.entries(a.delta).reduce((v,[k,d])=>v+Math.min(d,100-s.stats[k]),0))[0].id:pick(rng,opts).id);
     if(profile!=='metier-prudent'){
      stage='alimentation';
      const meal=food(s).offers.find(o=>!o.blocked&&!o.cost);
      if(meal)s=planFood(s,y,s.actorId,meal.id);
      stage='relation';
      const targets=relationTargets(s);
      for(const family of [true,false]){
       const t=targets.find(t=>t.family===family&&actionsFor(t).some(a=>relationAvailable(s,t,a)));
       if(t)s=resolveRelation(s,y,s.actorId,t.id,actionsFor(t).find(a=>relationAvailable(s,t,a)).id);
      }
      stage='épisode';
      const side=personalEventFor(s);if(side){
       const i=side.choices.findIndex(c=>personalChoiceAvailable(s,c));if(i>=0)s=E.resolvePersonalEvent(s,y,s.actorId,side.id,i);
      }
     }
    }
    stage='sollicitations';
    const m=incoming(s);
    if(m&&!m.answer&&profile!=='recit-minimal'){
     const choice=m.kind==='proposal'?0:m.kind==='support'?Number(p.cash<m.options[0].cost):(seed+y)%3;
     s=answerMessage(s,m,choice);r.replies[m.kind]=(r.replies[m.kind]??0)+1;
    }
    if(profile==='famille-active'&&s.age>=21&&y>=1905&&y<1939){
     stage='sentiments';
     const ls=loveState(s),a=['marry',...(ls.theirs>=75?['engage']:[]),...(ls.theirs>=60?['declare']:[]),'date','letter','meet'].find(x=>ls.actions.includes(x));
     if(a)s=loveChoice(s,y,s.actorId,a,a==='meet'?prospects(s)[0].place:undefined);
    }
    if(profile!=='recit-minimal'){
     const options=tradeView(s)?.options.filter(o=>!o.blocked)??[];
     if(options.length){
      const action=options.find(o=>['raise','independent','search'].includes(o.id))??options[y%options.length];
      s=takeTradeAction(s,y,s.actorId,action.id);r.tradeCount++;
     }
    }
    stage='logement';
    const house=housing(s);
    if(roomLayout(house).length!==house.rooms)throw Error('Nombre de pièces incohérent');
    if(profile!=='recit-minimal'&&s.age>=18){
     const wanted=['own','extension','extension2','stove','water','power','pantry','kitchen','washroom','draught','salon','garden','hens','bed','desk'];
     const offer=wanted.map(id=>house.projects.find(o=>o.id===id&&!o.locked&&o.cost<=funds(s)*.65)).find(Boolean);
     if(offer){s=planHousing(s,y,offer.id);r.housePlans++}
    }
    stage='avant résolution';validate(stage);
    const avail=E.currentEvent(s).choices.map((c,i)=>({c,i})).filter(({c})=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
    if(!avail.length)throw Error('Aucun choix ordinaire');
    r.years++;r.eligibleChoices+=avail.length;if(avail.length<2)r.lessThanTwo++;
    for(const k of stats){r.statsObserved++;if(s.stats[k]===100)r.highStats++}
    for(const {c}of avail)for(const[k,v]of Object.entries(c.delta??{}))if(k!=='reserve'&&v>0){r.gains++;if(s.stats[k]===100)r.gainsAtMax++}
    if(stats.some(k=>s.stats[k]===0))r.anyZero++;
    if(s.stats.energie<20)r.energyBelow20++;
    if(s.stats.sante<20)r.healthBelow20++;
    if(s.stats.sante===0){r.healthZero++;if(occupation(s).work)r.zeroWithWork++}
    if(s.age>=18){r.adultYears++;if(s.treasury.cash<0)r.negativeCashAdult++;if(budgetMode(s)==='off')r.budgetOffAdult++;}
    const choice=profile==='famille-active'?(E.childrenOf(s).length<4&&y%2===0?avail.find(({c})=>['partner','child','expand'].includes(c.familyAction)):null)??pick(rng,avail.filter(({c})=>!['child','expand'].includes(c.familyAction)))??avail[0]:
      profile==='metier-prudent'?avail.slice().sort((a,b)=>(b.c.delta.reserve??0)-(a.c.delta.reserve??0))[0]:
      profile==='optimisation'?avail.slice().sort((a,b)=>Object.entries(b.c.delta??{}).reduce((v,[k,d])=>v+(k==='reserve'?d:Math.min(d,100-s.stats[k])),0)-Object.entries(a.c.delta??{}).reduce((v,[k,d])=>v+(k==='reserve'?d:Math.min(d,100-s.stats[k])),0))[0]:avail[0];
    stage='prévision';
    const before=JSON.stringify(s),projection=annualPlan(s,choice.i),draw=riskEvent(s);
    if(before!==JSON.stringify(s))throw Error('Prévision modifie la sauvegarde');
    stage='résolution';
    const next=E.choose(s,y,choice.i);if(accounts(next).find(a=>a.id===homeKey(s)).treasury.cash!==projection.balance)r.projectionMismatch++;
    for(const t of next.journal.at(-1).traces??[])r.traces[t.kind]=(r.traces[t.kind]??0)+1;
    const completed=next.dwelling?.history.find(e=>e.year===y);
    if(completed){r.houseCompleted++;if(completed.id.startsWith('extension'))r.extensions++}
    if(next.journal.at(-1).desires?.wish?.done)r.envies++;if(next.journal.at(-1).desires?.project?.done)r.projets++;if(choice.c.daily)r.scenes++;if(next.journal.at(-1).tendency)r.traits++;if(choice.c.familyAction)r.familyAction++;if(next.actualite.history.at(-1)?.choiceId!=='observe')r.actuality++;
    const loss=next.circle.events.find(e=>e.year===y);if(loss){if(["p1","p2"].includes(loss.id))r.parentLoss++;if(loss.id.includes(":"))r.contactLoss++;if(next.journal.at(-1).echoes.some(t=>t.includes("est confié")))r.orphan++;}
    const incident=next.risks.history.find(e=>e.year===y);if(incident){r.risk++;if(incident.kind==='fatal'){r.death++;if(incident.personId===s.actorId)r.activeDeath++;}}
    if(draw&&incident&&JSON.stringify(draw)!==JSON.stringify(incident))throw Error('Tirage instable');
    const book=next.home?.years.find(e=>e.year===y)?.budget;
    if(book){r.budgetYears++;if(book.total<book.spent)r.shortfalls++;}
    if(next.treasury.cash<0)r.maxDeficitReal=Math.max(r.maxDeficitReal,Math.round(-next.treasury.cash/(indices(y,region).price/100)));
    r.loisirs+=next.leisure?.history.filter(x=>x.year===y).length??0;
    s=next;stage='après résolution';validate(stage);
    r.maxSaveChars=Math.max(r.maxSaveChars,JSON.stringify(s).length);
    if(seed===0&&sex==='f'&&wealth==='modeste'&&region==='paris'&&[1890,1905,1918,1929,1936,1945].includes(y))samples.push({profile,year:y,cash:s.treasury.cash,cash1914:Math.round(s.treasury.cash/(indices(y,region).price/100)),health:s.stats.sante,energy:s.stats.energie,knowledge:s.stats.savoir,residents:foodResidents(s).length,family:s.family.length});
   }
   stage='import';
   try{const copy=E.importRun([],JSON.stringify(s))[0];if(!E.validate(copy))throw Error('Import invalide');}catch(e){r.importFailure++;throw e;}
   r.completed++;r.finalCashReal.push(Math.round(s.treasury.cash/(indices(1945,region).price/100)));r.finalHealth.push(s.stats.sante);r.finalEnergy.push(s.stats.energie);r.familySizes.push(s.family.length);
  }catch(e){r.failures++;errors.push({label,year:s.year,stage,error:e.message,stack:e.stack?.split('\n').slice(0,4)});}
 }
 outcomes.push(r);
}
console.log(JSON.stringify({nSeeds,profiles:outcomes,errors,samples},null,2));
if(errors.length||outcomes.some(r=>r.projectionMismatch||r.importFailure||r.completed!==8*nSeeds))process.exitCode=1;
