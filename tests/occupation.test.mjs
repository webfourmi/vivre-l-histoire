import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll,jobs,occupation} from '../docs/metiers.mjs';
import {resolveRelation} from '../docs/relations.mjs';
import {careerEventFor} from '../docs/evenements-metiers.mjs';
import {lifeSummary,lineageTimeline,setLifeGoal} from '../docs/bilan.mjs';
import {postcardAlbum,postcardFor} from '../docs/postcards.mjs';
import {wartimeNews,shortages} from '../docs/occupation.mjs';
import {lastYear} from '../docs/calendrier.mjs';
function step(s,i){const choices=E.currentEvent(s).choices;const wanted=choices.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));return E.choose(s,s.year,i??(wanted>=0?wanted:choices.findIndex(c=>E.available(s,c))))}
function until(s,y){while(s.year<y)s=step(s);return s}
function base(region='paris',sex='f'){return until(E.create('Louise',sex,region,'aise'),1940)}
test('ancienne fin conservée, ouverture volontaire, aucune perte ni duplication',()=>{
 const old=base(),raw=JSON.stringify(old),s=E.continue1940(E.migrate(old));assert.equal(JSON.stringify(old),raw);
 assert.ok(old.ended);assert.equal(E.currentEvent(old),null);assert.equal(lastYear(old),1939);
 assert.deepEqual(s,{...old,chapter1940:true,ended:false});assert.equal(lastYear(s),1945);assert.ok(E.validate(s));assert.throws(()=>E.continue1940(s));
 assert.throws(()=>E.continue1940(E.create('Lise','f','paris','aise')));
 for(const patch of [{chapter1940:false},{chapter1940:'true'},{ended:true},{year:1947}])assert.equal(E.validate({...s,...patch}),false);
 const n=step(s);assert.throws(()=>E.choose(n,1940,0));assert.equal(E.validate({...n,chapter1940:undefined}),false);
});
test('les six repères sont sourcés et chaque année possède deux décors et des choix accessibles à zéro réserve',()=>{
 let s=E.continue1940(base());
 for(let y=1940;y<=1945;y++){
  assert.match(wartimeNews[y].url,/^https:/);s.stats.reserve=0;const ev=E.currentEvent(s);assert.equal(ev.year,y);assert.notEqual(ev.paris,ev.village);
  assert.notEqual(postcardFor(y,'paris').src,postcardFor(y,'village').src);
  assert.ok(ev.choices.filter(c=>E.available(s,c)).length>=2);
  const rich=structuredClone(s);rich.stats.reserve=50;
  for(let i=0;i<ev.choices.length;i++){const n=step(rich,i);assert.ok(E.validate(n));assert.equal(n.stats.reserve,50-shortages[y-1940]+(ev.choices[i].delta.reserve??0))}
  s=step(s);assert.ok(s.stats.reserve>=0);assert.ok(E.validate(s));
 }
 assert.ok(s.ended);assert.equal(s.year,1946);assert.equal(s.journal.length,62);assert.equal(E.currentEvent(s),null);
 assert.equal(postcardAlbum(s.journal,s.region).length,25);assert.equal(lifeSummary(s).knownAge,61);assert.equal(lineageTimeline(s).filter(e=>e.id.startsWith('war-')).length,6);
 assert.throws(()=>E.continue1940(s));assert.throws(()=>step(s));
});
test('les 50 métiers conservent leurs revenus et les dix secteurs donnent une option professionnelle',()=>{
 const start=until(E.create('Camille','f','paris','aise'),1930),options=new Set();
 for(const j of jobs){
  const n=structuredClone(start);if(j.sex==='m'){n.sex=E.activePerson(n).sex='m';n.family.find(p=>p.id==='spouse').sex='f'}
  for(const k of ['savoir','habilete','liens'])n.stats[k]=E.activePerson(n).stats[k]=80;
  const s=E.continue1940(until(enroll(n,n.year,n.actorId,j.id),1940));const ev=E.currentEvent(s);assert.equal(ev.choices.length,4);options.add(ev.choices[3].label);
  const out=step(s,3);assert.ok(E.validate(out));assert.equal(out.professional.entries.filter(e=>e.year===1940&&e.actorId===s.actorId).length,1);
 }
 assert.equal(options.size,10);
});
test('écho de 1937 en 1940, métier commencé après reprise et retrouvaille après sauvegarde',()=>{
 let s=until(E.create('Anne','f','paris','aise'),1937);s=step(s,2);s=E.continue1940(until(s,1940));
 assert.equal(s.longStory.records.find(e=>e.sourceYear===1937).outcome,null);
 s=enroll(s,1940,s.actorId,'vente');s=step(s);assert.equal(s.longStory.records.find(e=>e.sourceYear===1937).outcome.year,1940);
 s=step(s);assert.equal(occupation(s).work.jobId,'vente');assert.ok(E.validate(s));
 const restored=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];assert.deepEqual({...restored,id:s.id},s);assert.ok(E.validate(until(restored,1946)));
});
test('petits-enfants, scolarité, objectifs et changements de personne pendant le chapitre',()=>{
 let s=until(E.create('Lise','f','paris','aise'),1928);s=E.switchPerson(s,E.childrenOf(s)[0].id);s=E.continue1940(until(s,1940));
 const kid=E.childrenOf(s)[0];assert.ok(kid);s=E.supportEducation(s,s.year,s.actorId,kid.id,'rencontres');s=E.switchPerson(s,kid.id);
 assert.ok(E.currentEvent(s).choices[1].label.includes('Dessiner'));s=setLifeGoal(s,s.year,s.actorId,'personal','relations');
 for(let i=0;i<3;i++){s=resolveRelation(s,s.year,s.actorId,'npc:friend','news');s=step(s,1);assert.ok(E.validate(s))}
 assert.equal(lifeSummary(s).goals[0].completedYear,1942);assert.ok(E.validate(until(s,1946)));
});
test('24 trajectoires en 62 tours, export et réimport à chaque année, sauvegardes valides',()=>{
 for(let i=0;i<24;i++){
  let s=E.continue1940(base(i%2?'paris':'village',i%3?'f':'m'));s=enroll(s,s.year,s.actorId,'vente');
  while(!s.ended){
   const offer=careerEventFor(s);if(offer)s=E.resolveCareerEvent(s,s.year,s.actorId,offer.id,1);
   const options=E.currentEvent(s).choices.map((c,j)=>E.available(s,c)?j:-1).filter(j=>j>=0);
   s=step(s,options[(s.year+i)%options.length]);assert.ok(E.validate(s));s=E.importRun([],JSON.stringify(s))[0];
  }
  assert.equal(s.journal.length,62);assert.equal(new Set(s.journal.map(j=>j.year)).size,62);
 }
});
test('chaque année peut proposer une scène personnelle datée et le double de la lettre de 1943 resurgit en 1945',async()=>{
 const {personalEventFor}=await import('../docs/personal-events.mjs');
 let s=E.continue1940(base());
 for(let y=1940;y<=1945;y++){
  let offer;for(let i=0;i<1000&&!offer;i++){const copy=structuredClone(s);copy.sideStory.seed='test-'+i;offer=personalEventFor(copy);if(offer)s=copy}
  assert.equal(offer.from,y);s=E.resolvePersonalEvent(s,y,s.actorId,offer.id,0);assert.ok(E.validate(s));
  if(y===1945)assert.match(E.currentEvent(s).choices[1].reply,/1943/);
  s=step(s,1);assert.ok(E.validate(s));
 }
});
