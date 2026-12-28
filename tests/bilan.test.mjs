import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {resolveRelation,relationTargets} from '../docs/relations.mjs';
import {lifeGoals,goalChoices,canSetLifeGoal,setLifeGoal,goalProgress,lifeSummary,lineageTimeline} from '../docs/bilan.mjs';
function play(s,prefer=()=>false){const choices=E.currentEvent(s).choices;const i=choices.findIndex(c=>prefer(c)&&E.available(s,c));return E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i)}
function advance(s,year){while(s.year<year)s=play(s,c=>['partner','child'].includes(c.familyAction));return s}
const set=(s,scope,goal)=>setLifeGoal(s,s.year,s.actorId,scope,goal);
function adult(){let s=advance(E.create('Louise','f','paris','aise'),1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return s}
test('dix-sept objectifs, conditions âge et acteurs, ajout non rétroactif sans tour ni bonus',()=>{
 let s=E.create('Louise','f','paris','aise');assert.equal(lifeGoals.length,17);assert.equal(goalChoices(s,'personal').length,0);assert.throws(()=>set(s,'personal','relations'));
 s=advance(s,1890);assert.ok(canSetLifeGoal(s,'personal','relations'));assert.equal(goalChoices(s,'family').length,0);
 const old=structuredClone(s),n=set(s,'personal','relations');assert.deepEqual(s,old);assert.equal(n.year,s.year);assert.deepEqual(n.stats,s.stats);
 assert.throws(()=>set(n,'personal','souvenirs'));assert.throws(()=>set(n,'family','accompagner'));assert.throws(()=>setLifeGoal(n,n.year-1,n.actorId,'personal','souvenirs'));assert.throws(()=>setLifeGoal(n,n.year,'p1','personal','souvenirs'));
 assert.equal(goalProgress(n)[0].value,0);assert.ok(E.validate(n));
});
test('objectif qualification puis expérience, historique accompli et remplacement',()=>{
 let s=set(adult(),'personal','qualification');s=enroll(s,s.year,s.actorId,'vente');s=advance(s,1908);
 assert.equal(goalProgress(s)[0].completedYear,1908);
 s=set(s,'personal','experience');assert.equal(goalProgress(s)[0].status,'Accompli'); // la qualification acquise cette année reste comptée
 // choisir après qualification dans un tour ultérieur conserve le succès.
 let t=set(adult(),'personal','qualification');t=enroll(t,t.year,t.actorId,'vente');t=advance(t,1909);
 t=set(t,'personal','experience');assert.equal(goalProgress(t)[0].status,'Accompli');assert.equal(goalProgress(t)[1].value,0);
 t=advance(t,1912);assert.equal(goalProgress(t)[1].value,3);assert.equal(goalProgress(t)[1].completedYear,1911);
 t=set(t,'personal',null);assert.ok(goalProgress(t).every(g=>!g.current));assert.ok(E.validate(t));
 assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([t])))[0].lifeGoals,t.lifeGoals);
});
test('objectif relationnel compte uniquement les échanges positifs et pas les années précédentes',()=>{
 let s=advance(E.create('Louise','f','paris','aise'),1890);
 s=resolveRelation(s,s.year,s.actorId,'npc:friend','news');s=play(s);
 s=set(s,'personal','relations');assert.equal(goalProgress(s)[0].value,0);
 s=resolveRelation(s,s.year,s.actorId,'npc:friend','distance');s=play(s);
 for(let i=0;i<3;i++){const target=relationTargets(s).find(t=>t.id==='npc:friend');assert.ok(target);s=resolveRelation(s,s.year,s.actorId,target.id,'news');s=play(s)}
 assert.equal(goalProgress(s)[0].status,'Accompli');assert.ok(E.validate(s));
});
test('famille: accompagnements, projet de descendant distinct et transmission réelle',()=>{
 let s=advance(adult(),1920),kid=E.childrenOf(s)[0];assert.ok(kid);
 s=set(s,'family','accompagner');
 for(let i=0;i<3;i++){s=E.supportEducation(s,s.year,s.actorId,kid.id,'rencontres');s=play(s)}
 assert.equal(goalProgress(s)[0].value,3);
 s=set(s,'family','orientation');s=E.setAspiration(s,s.year,s.actorId,kid.id,'Santé');assert.equal(goalProgress(s)[1].value,0);
 s=E.switchPerson(s,kid.id);s=E.setAspiration(s,s.year,s.actorId,kid.id,'Artisanat');s=E.switchPerson(s,'p0');assert.equal(goalProgress(s)[1].value,1);
 s=play(s);s=set(s,'family','transmettre');const object=s.objects.find(o=>o.ownerId==='p0');assert.ok(object);s=E.transferObject(s,object.id,kid.id);
 assert.equal(goalProgress(s).at(-1).value,1);const parent=lifeSummary(s),child=lifeSummary(s,kid.id);assert.equal(parent.given.length,1);assert.equal(child.received.length,1);assert.equal(parent.supported.length,3);assert.ok(E.validate(s));
});
test('chronologie triée, filtrable, sans mutation ni dates inventées; cartes locales et post-chapitre',()=>{
 let s=advance(adult(),1920);const kid=E.childrenOf(s)[0];s=enroll(s,s.year,s.actorId,'vente');s=advance(s,1925);s=E.transferObject(s,s.objects.find(o=>o.ownerId==='p0').id,kid.id);
 const before=structuredClone(s),all=lineageTimeline(s);assert.deepEqual(s,before);assert.ok(all.length>5);assert.equal(new Set(all.map(x=>x.id)).size,all.length);
 assert.ok(all.every((e,i)=>e.year<=s.year&&(!i||all[i-1].year>=e.year)&&e.card?.startsWith('cartes/')));
 assert.ok(!all.some(e=>e.id==='birth-p1'||e.id==='birth-p2'));assert.ok(all.some(e=>e.kind==='Parcours'&&e.title.includes('Confirmé')));
 assert.ok(lineageTimeline(s,kid.id,'Famille').every(e=>e.people.includes(kid.id)&&e.kind==='Famille'));assert.equal(lifeSummary(s,'p1').knownAge,null);
 s=advance(s,1940);const other=s.objects.find(o=>o.ownerId==='p0');if(other){s=E.transferObject(s,other.id,kid.id);assert.ok(lineageTimeline(s).some(e=>e.year===1940&&e.card===null))}
 assert.equal(lifeSummary(s).knownAge,55);assert.ok(E.validate(s));assert.throws(()=>set(s,'personal','relations'));
});
test('validation du registre et absence de modification des anciennes sauvegardes',()=>{
 const s=adult();assert.equal(s.lifeGoals,undefined);assert.deepEqual(E.migrate(s),s);const n=set(s,'personal','souvenirs');
 for(const mutate of [h=>h[0].actorId='p2',h=>h[0].scope='family',h=>h[0].goalId='fake',h=>h[0].year=1884,h=>h.push(h[0]),h=>h[0].goalId=null]){const bad=structuredClone(n);mutate(bad.lifeGoals);assert.equal(E.validate(bad),false)}
});
test('bilan du défunt figé à son décès et objectifs clôturés, nouvelle génération indépendante',()=>{
 let s=advance(adult(),1938),kid=E.childrenOf(s)[0];assert.ok(kid);s=set(s,'personal','experience');
 s=play(s,c=>c.familyAction==='death');
 assert.equal(E.activePerson(s).id,kid.id);const parent=lifeSummary(s,'p0');assert.equal(parent.knownAge,54);assert.equal(parent.goals[0].status,'Clôturé');assert.ok(parent.succession);
 assert.equal(goalProgress(s).length,0);s=set(s,'personal','relations');assert.equal(goalProgress(s)[0].actorId,kid.id);assert.ok(E.validate(s));assert.ok(lineageTimeline(s).some(e=>e.id==='death-p0'));
 s=play(s);assert.ok(E.validate(s));assert.equal(lifeSummary(s,'p0').knownAge,54);
});
test('24 trajectoires mixtes complètes, bilans et chronologie sans mutation ni doublons',()=>{
 for(let i=0;i<24;i++){
  let s=E.create('Camille',i%2?'f':'m',i%3?'paris':'village','aise');
  while(!s.ended){
   if(s.age===6)s=set(s,'personal','relations');
   if(s.age===21)s=set(s,'family','accompagner');
   if(s.age>=6&&s.year%3===0){const t=relationTargets(s).find(t=>t.id==='npc:friend');if(t&&!t.dead)s=resolveRelation(s,s.year,s.actorId,t.id,'news')}
   for(const kid of E.childrenOf(s)){const age=E.personAge(s,kid);if(age>=6&&age<=20&&kid.deathYear===null&&E.activePerson(s).war!=='mobilise')s=E.supportEducation(s,s.year,s.actorId,kid.id,'rencontres')}
   assert.ok(E.validate(s));s=play(s,c=>['partner','child'].includes(c.familyAction));assert.ok(E.validate(s));
  }
  const before=structuredClone(s),events=lineageTimeline(s);
  for(const p of s.family){const data=lifeSummary(s,p.id);assert.ok(data);assert.ok(data.goals.every(g=>g.value<=g.goal.target))}
  assert.equal(new Set(events.map(e=>e.id)).size,events.length);assert.deepEqual(s,before);assert.equal(s.journal.length,56);
  assert.deepEqual(E.importRun([],JSON.stringify(s))[0].lifeGoals,s.lifeGoals);
 }
});
