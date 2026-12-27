import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {jobs,enroll,occupation} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {careerEvents,careerEventFor,eventAt,careerChoiceAvailable,careerRecordText} from '../docs/evenements-metiers.mjs';
function play(s,prefer=()=>false){const choices=E.currentEvent(s).choices;const i=choices.findIndex(c=>prefer(c)&&E.available(s,c));return E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i)}
function advance(s,year){while(s.year<year)s=play(s,c=>['partner','child'].includes(c.familyAction));return s}
function adult(job='vente',sex='f',seed='carriere'){let s=E.create('Camille',sex,'paris','aise');s.sideStory.seed=seed;s=advance(s,1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return enroll(s,s.year,s.actorId,job)}
function find(id,job='vente',sex='f'){
 for(let i=0;i<30;i++){let s=adult(job,sex,'graine-'+i);while(s.year<1938){const e=careerEventFor(s);if(e?.id===id)return s;s=play(s)}}
 throw Error('Événement introuvable : '+id);
}
function resolve(s,i){const e=careerEventFor(s);assert.ok(e);return E.resolveCareerEvent(s,s.year,s.actorId,e.id,i)}
test('14 situations et 28 choix, les dix secteurs ont des scénarios accessibles',()=>{
 assert.equal(careerEvents.length,14);assert.ok(careerEvents.every(e=>e.choices.length===2));
 for(const sector of new Set(jobs.map(j=>j.sector))){
  const event=careerEvents.find(e=>e.sector===sector),job=jobs.find(j=>j.sector===sector);
  assert.ok(event);const s=find(event.id,job.id,job.sex??'f');assert.equal(occupation(s).work.job.sector,sector);
  assert.deepEqual(careerEventFor(s),careerEventFor(structuredClone(s)));
 }
});
test('choix unique, sans avancer le calendrier, bonus annuel non permanent et aucune double paie',()=>{
 let s=find('reussite');const baseline=careerStatus(s).pay,prev=structuredClone(s);
 const n=resolve(s,0);assert.deepEqual(s,prev);assert.equal(n.year,s.year);assert.equal(n.journal.length,s.journal.length);
 assert.equal(careerStatus(n).pay,Math.round(baseline*1.25));assert.equal(careerEventFor(n),null);assert.ok(E.validate(n));
 assert.throws(()=>E.resolveCareerEvent(n,s.year,s.actorId,'reussite',0));
 assert.throws(()=>E.resolveCareerEvent(s,s.year-1,s.actorId,'reussite',0));
 assert.throws(()=>E.resolveCareerEvent(s,s.year,'p1','reussite',0));
 s=play(n,c=>c.estate?.kind==='earn');assert.equal(E.activePerson(s).cash-E.activePerson(n).cash,Math.round(baseline*1.25));assert.equal(careerStatus(s).factors.event,100);assert.ok(E.validate(s));
});
test('interruption sans revenu ni expérience, et alternative à 60 %',()=>{
 const s=find('chomage');const before=E.activePerson(s).cash,exp=careerStatus(s).experience,pay=careerStatus(s).pay;
 const a=play(resolve(s,0),c=>c.estate?.kind==='earn');
 assert.equal(E.activePerson(a).cash,before);assert.equal(careerStatus(a).experience,exp);assert.equal(a.professional.entries.at(-1).amount,0);assert.ok(E.validate(a));
 const b=play(resolve(s,1),c=>c.estate?.kind==='earn');assert.equal(E.activePerson(b).cash-before,Math.round(pay*.6));assert.equal(careerStatus(b).experience,exp+1);assert.ok(E.validate(b));
});
test('investissement indépendant: conditions, débit immédiat, bonus différé et fin après reconversion',()=>{
 let s=find('entreprise','dentiste');const cash=E.activePerson(s).cash,base=careerStatus(s).pay;
 const poor=structuredClone(s);E.activePerson(poor).cash=0;assert.equal(careerChoiceAvailable(poor,careerEventFor(poor).choices[0]),false);assert.throws(()=>resolve(poor,0));assert.ok(cash>=1500);
 s=resolve(s,0);assert.equal(E.activePerson(s).cash,cash-1500);assert.equal(careerStatus(s).pay,base);assert.ok(E.validate(s));
 s=play(s);assert.equal(careerStatus(s).factors.business,125);assert.ok(E.validate(s));
 for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;
 s=enroll(s,s.year,s.actorId,'vente');s=advance(s,s.year+2);assert.equal(careerStatus(s).factors.business,100);assert.equal(careerStatus(s).work.jobId,'vente');assert.ok(E.validate(s));
});
test('passer une scène, reprise après import, rejet des événements falsifiés',()=>{
 const s=find('mentorat'),n=resolve(s,null);assert.deepEqual(n.stats,s.stats);assert.equal(n.careerEvents.entries[0].cost,0);assert.equal(careerRecordText(n.careerEvents.entries[0]).percent,100);
 assert.ok(E.validate(n));const imported=E.importRun([],JSON.stringify(n))[0];assert.deepEqual(imported.careerEvents,n.careerEvents);assert.equal(careerEventFor(imported),null);
 for(const edit of [h=>h.seed+='x',h=>h.entries.push(h.entries[0]),h=>h.entries[0].jobId='dentiste',h=>h.entries[0].actorId=undefined,h=>h.entries[0].cost=500,h=>h.entries[0].changes.savoir=90,h=>h.entries[0].eventId='entreprise']){const bad=structuredClone(n);edit(bad.careerEvents);assert.equal(E.validate(bad),false)}
});
test('pas de scène en formation initiale, mobilisation ou après le chapitre; anciennes sauvegardes intactes',()=>{
 const s=adult('vente','m');assert.equal(careerEventFor(s),null);
 const old=advance(s,1914);assert.equal(careerEventFor(old),null);assert.deepEqual(E.migrate(old),old);assert.equal(old.careerEvents,undefined);
 assert.equal(careerEventFor(advance(old,1940)),null);
});
test('24 vies mixtes: choix professionnels, descendants, sauvegarde et 56 tours',()=>{
 for(let i=0;i<24;i++){
  let s=adult('vente',i%2?'f':'m','mixte-'+i);
  while(!s.ended){
   const e=careerEventFor(s);
   if(e){const choice=(s.year+i)%2;const n=careerChoiceAvailable(s,e.choices[choice])?choice:null;s=resolve(s,n);assert.ok(E.validate(s))}
   s=play(s,c=>['partner','child'].includes(c.familyAction));assert.ok(E.validate(s));
  }
  assert.equal(s.journal.length,56);assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].careerEvents,s.careerEvents);
 }
});
test('deux personnages peuvent résoudre des scènes distinctes la même année',()=>{
 let matched=false;
 for(let i=0;i<30&&!matched;i++){
  let s=advance(adult('vente','f','famille-'+i),1925),kid=E.childrenOf(s)[0];
  s=E.switchPerson(s,kid.id);s=enroll(s,s.year,s.actorId,'linge');s=advance(s,1927);
  while(s.year<1938){
   if(eventAt(s,kid.id)&&eventAt(s,'p0')){
    s=resolve(s,null);assert.equal(careerEventFor(s),null);
    s=E.switchPerson(s,'p0');assert.ok(careerEventFor(s));s=resolve(s,null);
    assert.equal(s.careerEvents.entries.filter(r=>r.year===s.year).length,2);assert.ok(E.validate(s));assert.ok(E.validate(play(s)));matched=true;break;
   }
   s=play(s);
  }
 }
 assert.ok(matched);
});
