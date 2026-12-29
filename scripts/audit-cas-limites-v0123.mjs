import * as E from '../docs/engine.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {planHome,budgetMode} from '../docs/foyer.mjs';
import {foodResidents} from '../docs/alimentation.mjs';
import {access,enroll,jobs,occupation,schoolEnd} from '../docs/metiers.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {riskProfile} from '../docs/aleas.mjs';
import {scenes} from '../docs/actualite-data.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import assert from 'node:assert/strict';

function init(label){
 let s=E.create('Camille','f','paris','aise');
 s.id=s.sideStory.seed=s.relations.seed=label;
 return enableBalance(activateTreasury(activateEconomy(s)));
}
const pick=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
function advance(s,year,chooser=pick){
 while(s.year<year){if(s.ended)s=E.continue1940(s);s=E.choose(s,s.year,chooser(s));assert.ok(E.validate(s),'état '+s.year);}
 return s;
}
const findings={};
let s=init('audit-cas-limites');
findings.parentFoyer={year:s.year,family:s.family.map(p=>({id:p.id,birthYear:p.birthYear,stats:!!p.stats})),residents:foodResidents(s).map(p=>p.id),mode:budgetMode(s)};
s=advance(s,1902);
const off=planHome(s,s.year,s.actorId,'budget',s.actorId,'off'),choice=pick(s),defaultProj=annualPlan(s,choice),offProj=annualPlan(off,choice);
const offNext=E.choose(off,off.year,choice),stdNext=E.choose(s,s.year,choice);
findings.suspendBudget={year:s.year,normalCharges:defaultProj.budget?.spent,normalCash:stdNext.treasury.cash,offCharges:offProj.budget?.spent??0,offCash:offNext.treasury.cash,offPersists:budgetMode(offNext),validBoth:E.validate(offNext)&&E.validate(stdNext)};
// Names are generated from the run ID, which import changes even though sideStory.seed stays fixed.
s=advance(s,1907);
const wedding=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&c.familyAction==='partner');assert.ok(wedding>=0);
s=E.choose(s,1907,wedding);assert.ok(E.validate(s));assert.ok(s.family.some(p=>p.role==='Conjoint'));
const copies=Array.from({length:12},()=>E.importRun([],JSON.stringify(s))[0]);
findings.importNames={year:s.year,original:E.childIdentity(s).name,afterImports:[...new Set(copies.map(c=>E.childIdentity(c).name))],sameSeed:copies.every(c=>c.sideStory.seed===s.sideStory.seed)};
const birth=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&['child','expand'].includes(c.familyAction));assert.ok(birth>=0);
s=E.choose(s,1908,birth);assert.ok(E.validate(s));s=advance(s,1922);
const child=s.family.find(p=>p.birthYear===1909&&p.stats);assert.ok(child);
s=E.switchPerson(s,child.id);
findings.scolarite={year:s.year,age:s.age,schoolEnd:schoolEnd(s.year),narrative:E.currentEvent(s).choices.map(c=>c.label),valid:E.validate(s)};
// The history validator derives its expected prose from today's catalogue.
const old=s.actualite.history[0],option=scenes[old.year].options[0];
const echoBefore=option.reply; // select an active response, not default observation
let a=init('audit-texte');
import {planActuality} from '../docs/actualite.mjs';
a=planActuality(a,a.year,a.actorId,'1');a=E.choose(a,a.year,pick(a));assert.ok(E.validate(a));
option.reply=echoBefore+' (correction éditoriale fictive)';
findings.textRevision={validBefore:true,validWhenOnlyTextChanges:E.validate(a)};
option.reply=echoBefore;
findings.textRevision.validAfterRestoring=E.validate(a);
// Demonstrate that zero health is not a physical incapacity; keep this an audit
// of design, not a medical model. A structurally valid synthetic state at zero.
let h=advance(init('audit-sante'),1902);
const j=jobs.find(j=>j.id==='vente'&&!access(h,j).errors.length);assert.ok(j);
h=enroll(h,h.year,h.actorId,j.id);h=advance(h,1905);
h.stats.sante=E.activePerson(h).stats.sante=0;h.stats.energie=E.activePerson(h).stats.energie=0;assert.ok(E.validate(h));
const p=riskProfile(h,E.activePerson(h)),beforeCash=E.activePerson(h).cash;
const free=leisure(h).offers.filter(o=>!o.blocked&&!o.cost).map(o=>({id:o.id,season:o.season}));
for(const season of ['Hiver','Printemps','Été','Automne']){const o=free.find(x=>x.season===season);if(o)h=planLeisure(h,h.year,h.actorId,o.id,season)}
const elapsed=E.choose(h,h.year,pick(h));
findings.zeroVitals={year:h.year,validZeroState:E.validate(h),job:occupation(h).work?.jobId,refDeath:p.ref.probability,workPay:elapsed.professional.entries.find(e=>e.year===h.year&&e.actorId===h.actorId)?.amount,freeLeisureAvailable:free.length,freeLeisurePerformed:elapsed.leisure?.history.filter(e=>e.year===h.year).length??0,endingHealth:elapsed.stats.sante,endingEnergy:elapsed.stats.energie,validAfter:E.validate(elapsed)};
console.log(JSON.stringify(findings,null,2));
