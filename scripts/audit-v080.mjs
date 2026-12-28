import {enableBalance} from '../docs/equilibre.mjs';
import {personalEventFor,personalChoiceAvailable} from '../docs/personal-events.mjs';
import {suggestedGoals,setLifeGoal,goalProgress} from '../docs/bilan.mjs';
import {chronicleOffer,resolveChronicle} from '../docs/chroniques.mjs';
let narrativeEpisodes=0,contextualEpisodes=0,storyChapters=0,storiesFinished=0,goalsChosen=0,goalsFinished=0;
import {autonomy,planAutonomy} from '../docs/autonomie.mjs';
import {care,planCare} from '../docs/hygiene.mjs';
let successions=0,settledEstates=0,pendingEstates=0,handovers=0;
let seasonChoices=0,seasonDone=0,seasonCanceled=0,fourComplete=0;
let aidPlanned=0,aidSettled=0,aidCanceled=0,carePlanned=0,careSettled=0,aidWithCare=0;const aidKinds={};
import {familyEvents,planFamilyEvent} from '../docs/famille-fetes.mjs';
let familyPlanned=0,familySettled=0,familyCanceled=0,familyWithLeisure=0;const familyKinds={};
import {activateTreasury,monetary,funds,buyFuel,fuelPrice,fuelStock} from '../docs/ressources.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
let fuelLots=0,commonOrders=0;
import {seasons} from '../docs/saisons.mjs';
let seasonYears=0,seasonPlanned=0;
import {housing,planHousing} from '../docs/logement.mjs';
import {livingStandard} from '../docs/mobilite.mjs';
let moves=0,cancelledMoves=0;
import {actionsFor,relationQuota,localOptions,relationAvailable,relationTargets,resolveRelation} from '../docs/relations.mjs';
import {district,planVisit} from '../docs/quartier.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {planHome,adultOptions} from '../docs/foyer.mjs';
import {paceOptions,setWorkMode,transmissionOptions,transmit,workMode} from '../docs/etapes-vie.mjs';
let reduced=0,retired=0,resumed=0,residences=0;const transfers={};
import {planFood,food} from '../docs/alimentation.mjs';
import {planInfo,information} from '../docs/information.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {enroll,access,jobs,schoolEnd} from '../docs/metiers.mjs';
import {leisure,planLeisure,leisurePlans} from '../docs/loisirs.mjs';
import {travel} from '../docs/transports.mjs';
const results=[],services={},festivals={};let familyActions=0,localActions=0,coupleActions=0,bothYears=0;
for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m']){
 const base=E.create(sex==='f'?'Louise':'Louis',sex,region,wealth);
 base.id=base.sideStory.seed=base.relations.seed=['audit',region,wealth,sex].join('-');
 for(const mode of ['off','half','all','market','two','dual','dualMarket']){
 let s=structuredClone(base);if(process.argv.includes("--historique"))s=activateEconomy(s);if(process.argv.includes("--ressources"))s=activateTreasury(s);if(process.argv.includes("--ludique"))s=enableBalance(s);
 let zero=0,negative=0,refused=0,requested=0,cancelled=0,single=0,delta=0,miss=0,low=0;
 for(let y=1884;y<=1945;y++){
  if(y===1940)s=E.continue1940(s);
  assert.equal(s.year,y);
  if(s.age<schoolEnd(y))assert.ok(jobs.every(j=>access(s,j).errors.length));
  if(y===1898)s=enroll(s,y,s.actorId,'vente');
  if(y===1902&&(mode!=='off'||monetary(s)))s=planHome(s,y,s.actorId,'budget',s.actorId,mode==='off'?'off':mode==='all'?'all':'half');
  if(y<1936)assert.ok(!leisure(s).offers.some(x=>x.id==='leave'));
  if(region==='village')assert.ok(!travel(s).offers.some(x=>x.id==='tram'));
  if(mode.startsWith('dual')&&E.activePerson(s).partnerId&&!E.partnerOf(s,E.activePerson(s)).houseJob)
   s=planHome(s,y,s.actorId,'spouse',E.activePerson(s).partnerId,'trade');
  if(['market','dualMarket'].includes(mode)&&y>=1902){
   if(food(s).offers.some(x=>x.id==='market'&&!x.blocked)){s=planFood(s,y,s.actorId,'market');requested++}
   else refused++;
  }
  if(process.argv.includes('--ludique')){
   for(const g of suggestedGoals(s)){s=setLifeGoal(s,y,s.actorId,g.scope,g.id);goalsChosen++}
   const event=personalEventFor(s);
   if(event){const i=event.choices.findIndex(c=>personalChoiceAvailable(s,c));s=E.resolvePersonalEvent(s,y,s.actorId,event.id,i<0?null:i);narrativeEpisodes++;if(event.trigger)contextualEpisodes++}
   const story=chronicleOffer(s);
   if(story){const q=relationQuota(s);s=resolveChronicle(s,y,s.actorId,story.targetId,story.kind,story.stage,(y+results.length)%2);assert.deepEqual(q,relationQuota(s));storyChapters++;if(story.stage===2)storiesFinished++}
  }
  const opts=E.currentEvent(s).choices.map((c,i)=>({c,i})).filter(({c})=>E.available(s,c));
  assert.ok(opts.length);
  if(opts.length===1)single++;
  if(y===1935)assert.ok(opts.length>=3);
  const limit=['two','dual','dualMarket'].includes(mode)&&s.family.filter(p=>p.role==='Enfant').length>=2;
  const pool=limit?opts.filter(({c})=>!['child','expand'].includes(c.familyAction)):opts;
  const branch=process.argv.includes('--succession')&&(y===1938?'death':y===1933&&results.length%2===0?'widow':null);
  const pick=(branch?opts.find(({c})=>c.familyAction===branch):undefined)??pool.find(({c})=>['partner','child','expand'].includes(c.familyAction))??pool.find(({c})=>!['death','widow'].includes(c.familyAction))??opts[0];
  if(process.argv.includes("--visites")&&!district(s).away){
   const places=district(s).places;
   s=planVisit(s,y,s.actorId,places[y%places.length].id,y%2);
  }
  if(process.argv.includes("--habitants")&&s.age>=6&&y%5===0&&!district(s).away){
   const contact=relationTargets(s).find(t=>t.visits);
   if(contact)s=resolveRelation(s,y,s.actorId,contact.id,contact.score>=45?"trust":"news");
  }
  if(process.argv.includes("--entraide")&&s.age>=6&&!district(s).away){
   const contacts=relationTargets(s).filter(t=>t.visits);
   const options=contacts.flatMap(t=>localOptions(s,t).filter(a=>relationAvailable(s,t,a)).map(a=>({a,t})));
   const desired=["dispute","peace","offer","ask"][y%4];
   const option=options.find(o=>o.a.id===desired)??options.find(o=>o.a.id==="offer");
   if(option){
    const {a,t}=option;
    s=resolveRelation(s,y,s.actorId,t.id,a.id);
    services[a.id]=(services[a.id]??0)+1;
    assert.equal(s.stats.energie,a.energyAfter);
   }
  }
  if(process.argv.includes('--social')&&s.age>=6){
   for(const family of [true,false]){
    for(const t of relationTargets(s).filter(t=>t.family===family&&!t.dead).sort((a,b)=>Number(b.id===E.activePerson(s).partnerId)-Number(a.id===E.activePerson(s).partnerId))){
     const action=actionsFor(t).find(a=>a.id!=='distance'&&relationAvailable(s,t,a));
     if(action){s=resolveRelation(s,y,s.actorId,t.id,action.id);if(family)familyActions++;else localActions++;if(action.couple)coupleActions++;}
    }
   }
   const q=relationQuota(s);assert.ok(q.family<=q.limit&&q.local<=q.limit);
   if(q.family&&q.local)bothYears++;
   assert.ok(E.validate(s));
  }
  if(process.argv.includes("--fetes")){
   const offers=leisure(s).calendar.filter(o=>!o.blocked);
   const choice=offers.find(o=>o.date.includes(String(y)))??offers[(y+results.length)%offers.length];
   if(choice)s=planLeisure(s,y,s.actorId,choice.id);
  }
  if(process.argv.includes('--mobilite')){
   if(y%8===0){
    const choices=housing(s).projects.filter(o=>o.relocation&&o.cost<=funds(s));
    if(choices.length)s=planHousing(s,y,choices[(y/8+results.length)%choices.length].id);
   }
   const level=livingStandard(s);
   assert.ok(level.rows.every(x=>Number.isFinite(x.income/x.expenses)));
   const activity=leisure(s).offers.find(o=>o.sector&&!o.blocked);
   if(activity&&y%7===0)s=planLeisure(s,y,s.actorId,activity.id);
  }
  if(process.argv.includes('--saisons')){
   const bills=annualPlan(s).budget?.bills;
   const season=seasons(s,bills);
   assert.equal(season.rows.reduce((n,x)=>n+x.total,0),season.annual);
   if(bills)assert.equal(season.annual+season.other,Object.values(bills).reduce((a,b)=>a+b,0));
   assert.ok(season.rows.every(x=>Number.isInteger(x.total)&&x.total>=0));
   seasonYears++;
   if(y%5===0){
    const offers=season.rows.flatMap(x=>x.activities).filter(o=>o.id.startsWith('season-')&&!o.blocked);
    if(offers.length){s=planLeisure(s,y,s.actorId,offers[(y+results.length)%offers.length].id);seasonPlanned++}
   }
  }
  if(monetary(s)){
   if(y%9===0&&s.treasury.cash>=fuelPrice(s)){s=buyFuel(s);assert.ok(fuelStock(s));fuelLots++}
   if(y%8===0){const m=market(s),o=m.stock.find(x=>!x.owner&&!x.missing&&m.available>=x.reserve);if(o)s=planOrder(s,y,s.actorId,o.id,'reserve')}
  }
  if(process.argv.includes('--family-events')){
   const offers=familyEvents(s).offers;const milestones=offers.filter(o=>['birth','wedding','baptism','memory'].includes(o.kind));
   const pool=milestones.length?milestones:offers;
   if(pool.length){
    const o=pool[(y+results.length)%pool.length],choices=o.options.filter(x=>!x.blocked);
    const option=choices[(y+results.length)%choices.length];
    s=planFamilyEvent(s,y,s.actorId,o.kind,o.targetId,option.id);familyPlanned++;
   }
  }
  if(process.argv.includes('--life-stages')){
   const desired=y===1939?'reduced':y===1944?'retired':y===1945&&results.length%2===0?'full':null;
   if(paceOptions(s).some(o=>o.mode===desired&&!o.selected&&!o.blocked)){
    s=setWorkMode(s,y,s.actorId,desired);if(desired==='reduced')reduced++;else if(desired==='retired')retired++;else resumed++;
   }
   for(const c of E.childrenOf(s).filter(c=>E.living(c)&&y-c.birthYear===18)){
    if(adultOptions(s,c,E.activePerson(s),'residence').some(o=>o.id==='leave'))s=planHome(s,y,s.actorId,'residence',c.id,'leave');
   }
   const ts=transmissionOptions(s).flatMap(t=>t.options.filter(o=>!o.blocked).map(o=>({...o,targetId:t.targetId})));
   if(ts.length){
    const t=ts[(y+results.length)%ts.length],prev=s.family.reduce((n,p)=>n+(p.cash??0),0),treasury=s.treasury?.cash;
    s=transmit(s,y,s.actorId,t.targetId,t.kind,t.value);
    transfers[t.kind]=(transfers[t.kind]??0)+1;
    assert.equal(s.family.reduce((n,p)=>n+(p.cash??0),0),prev);assert.equal(s.treasury?.cash,treasury);
    assert.ok(E.validate(s));
   }
  }
  if(process.argv.includes('--autonomy')&&y>=1939){
   const model=autonomy(s),opts=model.offers.filter(o=>!o.blocked);
   const preferred=opts.filter(o=>o.id===['tasks','room','papers','organize'][(y+results.length)%4]);
   const pool=preferred.length?preferred:opts;
   if(pool.length){const a=pool[(y+results.length)%pool.length];s=planAutonomy(s,y,s.actorId,a.id,a.helperId,a.targetId);aidPlanned++}
   const m=care(s),o=m.offers.find(o=>o.id==='doctor-home'&&!o.blocked)??m.offers.find(o=>o.id==='medical-info'&&!o.blocked);
   if(o){s=planCare(s,y,s.actorId,o.id,s.actorId);carePlanned++}
  }
  if(process.argv.includes('--four-seasons'))for(const season of ['Hiver','Printemps','Été','Automne']){
   const m=leisure(s);if(!m.plans.some(p=>p.season===season)){const choices=m.offers.filter(o=>o.season===season&&!o.blocked);if(choices.length)s=planLeisure(s,y,s.actorId,choices[(y+results.length)%choices.length].id);}
  }
  if(process.argv.includes('--four-seasons'))assert.equal(leisurePlans(s).length,4);
  assert.equal(E.currentEvent(s).choices[pick.i]?.label,pick.c.label);
  const forecast=annualPlan(s,pick.i);
  const heir=pick.c.familyAction==='death'?E.successorCandidates(s).at(-1)?.id:undefined;
  const before=JSON.stringify(s);
  const preview=E.successionPreview(s,pick.i,heir);
  assert.equal(JSON.stringify(s),before);
  const next=E.choose(s,y,pick.i,undefined,heir);
  if(preview){
   const record=next.successions.find(r=>r.personId===preview.record.personId);
   assert.deepEqual(E.successionDetails(next,record),preview);
   successions++;if(record.status==='settled')settledEstates++;else pendingEstates++;
   if(heir){assert.equal(next.actorId,heir);assert.equal(record.successorId,heir);handovers++;}
  }
  if(process.argv.includes('--life-stages')){
   residences+=(next.lifeStages?.moves.filter(e=>e.year===y).length??0);
   if(workMode(s)==='retired')assert.ok(!next.professional?.entries.some(e=>e.year===y&&e.actorId===s.actorId));
  }
  if(process.argv.includes('--autonomy')&&s.autonomy?.plan){
   const record=next.autonomy.history.find(e=>e.year===y);
   assert.equal(forecast.rows.find(r=>r.view==='autonomy').cancelled,!record);
   if(record){aidSettled++;aidKinds[record.id]=(aidKinds[record.id]??0)+1;assert.equal(record.helperId,s.autonomy.plan.helperId);assert.equal(record.targetId,s.autonomy.plan.targetId);if(next.care?.history.some(e=>e.year===y))aidWithCare++}else aidCanceled++;
  }
  if(process.argv.includes('--autonomy')&&s.care?.plan){
   const made=next.care.history.some(e=>e.year===y);assert.equal(forecast.rows.find(r=>r.view==='care').cancelled,!made);if(made)careSettled++;
  }
  if(s.familyEvents?.plan){
   const made=next.familyEvents.history.find(e=>e.year===y);
   assert.equal(forecast.rows.find(r=>r.view==='family-events').cancelled,!made);
   if(made){familySettled++;familyKinds[made.kind]=(familyKinds[made.kind]??0)+1;
    if(next.leisure?.history.some(e=>e.year===y))familyWithLeisure++;
    assert.equal(made.targetId,s.familyEvents.plan.targetId);
   }else familyCanceled++;
  }
  if(s.dwelling?.plan){
   const made=next.dwelling.history.find(e=>e.year===y);
   assert.equal(forecast.rows.find(r=>r.view==='dwelling').cancelled,!made);
   if(made){moves++;assert.equal(housing(next).sector.id,made.id)}else cancelledMoves++;
   assert.equal(s.wealth,next.wealth);
  }
  if(process.argv.includes('--four-seasons')&&next.leisure?.history.filter(e=>e.year===y).length===4)fourComplete++;
  for(const plan of leisurePlans(s)){
   seasonChoices++;
   const made=next.leisure.history.find(e=>e.year===y&&e.id===plan.id&&e.actorId===plan.actorId);
   assert.equal(forecast.rows.find(r=>r.view==="leisure"&&r.activityId===plan.id).cancelled,!made);
   if(made){seasonDone++;festivals[made.id]=(festivals[made.id]??0)+1;}else seasonCanceled++;
  }
  if(s.visits?.plan)assert.equal(forecast.rows.find(r=>r.view==="visits").cancelled,!next.visits.history.some(e=>e.year===y));
  const budget=next.home?.years.find(b=>b.year===y)?.budget??null;
  assert.deepEqual(forecast.budget,budget);assert.equal(forecast.balance,monetary(next)?next.treasury.cash:next.stats.reserve);assert.deepEqual(forecast.changes,next.journal.at(-1).changes);
  if(monetary(next)){assert.ok(Number.isSafeInteger(next.treasury.cash));assert.ok(!fuelStock(next));if(next.objects.some(o=>o.year===y&&o.purchase?.mode==='reserve'))commonOrders++}
  if(forecast.budget?.balance!==budget?.balance)miss++;
  if(budget?.balance<0)negative++;
  if(s.food?.plan&&!next.food?.history.some(e=>e.year===y))cancelled++;
  if(funds(next)===0)zero++;
  if(funds(next)<3&&y>=1902)low++;
  if((monetary(next)?next.treasury.cash:next.stats.reserve)!==forecast.balance)delta++;
  assert.ok(E.validate(next),[region,wealth,sex,mode,y].join(' '));
  assert.equal(next.journal.length,y-1883);
  s=next;
 }
 assert.equal(s.ended,true);if(process.argv.includes("--ludique"))goalsFinished+=s.family.filter(p=>p.stats).flatMap(p=>goalProgress(s,p.id)).filter(g=>g.status==="Accompli").length;
 assert.ok(E.validate(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]));
 results.push({region,wealth,sex,mode,...(process.argv.includes("--habitants")?{contacts:s.relations.entries.length}:{}),zero,low,negative,refused,requested,cancelled,single,delta,miss,final:monetary(s)?s.treasury.cash:s.stats.reserve,people:s.family.length});
 }
}
console.table(results);
if(process.argv.includes("--ludique"))console.log("Ludique",{narrativeEpisodes,contextualEpisodes,storyChapters,storiesFinished,goalsChosen,goalsFinished});
if(process.argv.includes('--succession'))console.log('Successions',{successions,settledEstates,pendingEstates,handovers});
if(process.argv.includes('--four-seasons'))console.log('Quatre saisons',{seasonChoices,seasonDone,seasonCanceled,fourComplete});
if(process.argv.includes('--autonomy'))console.log('Autonomie',{aidPlanned,aidSettled,aidCanceled,aidKinds,carePlanned,careSettled,aidWithCare});
if(process.argv.includes('--life-stages'))console.log('Étapes de vie',{reduced,retired,resumed,residences,transfers});
if(process.argv.includes('--family-events'))console.log('Événements familiaux',{familyPlanned,familySettled,familyCanceled,familyWithLeisure,familyKinds});
if(process.argv.includes('--social'))console.log('Relations',{familyActions,localActions,coupleActions,bothYears});
if(process.argv.includes('--ressources'))console.log('Ressources',{fuelLots,commonOrders});
if(process.argv.includes('--saisons'))console.log('Saisons',{seasonYears,seasonPlanned});
if(process.argv.includes('--mobilite'))console.log('Déménagements',{moves,cancelledMoves});
if(process.argv.includes("--fetes"))console.log("Calendrier",festivals);
if(process.argv.includes("--entraide"))console.log("Voisinage",services);
for(const mode of ['off','half','all','market','two','dual','dualMarket']){
 const batch=results.filter(r=>r.mode===mode);
 console.log(mode,JSON.stringify(Object.fromEntries(['zero','low','negative','refused','requested','cancelled','single','delta','miss'].map(k=>[k,batch.reduce((a,x)=>a+x[k],0)]))));
}
let baby=E.create('Louise','f','paris','modeste');
console.log('1884',information(baby).offers.map(x=>x.id));
const telegram=planInfo(baby,1884,'p0','telegram','ask');
console.log('Télégramme',E.choose(telegram,1884,0).journal[0].echoes);
console.log('Différence de savoir-faire',E.choose(telegram,1884,0).stats.habilete-E.choose(baby,1884,0).stats.habilete);

assert.equal(E.choose(telegram,1884,0).stats.habilete,E.choose(baby,1884,0).stats.habilete);
