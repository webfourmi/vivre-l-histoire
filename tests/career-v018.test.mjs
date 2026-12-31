import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {jobs,jobsForYear,enroll,occupation,access} from '../docs/metiers.mjs';
import {careerEventFor} from '../docs/evenements-metiers.mjs';
import {careerStatus,basePay} from '../docs/carrieres.mjs';
import {artContext,artistExperience,taskFor} from '../docs/profession.mjs';
const go=(s)=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
const at=(s,y)=>{while(s.year<y)s=go(s);return s};
const prepare=(y=1905)=>{const s=at(E.create('Camille','f','paris','aise'),y);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return s};
const job=id=>jobs.find(j=>j.id===id);
test('quatre carrières artistiques : formation, missions, rémunération, événements spécialisés, réimport',()=>{
 const ids=['danse','theatre','chant','cinema'],events=['audition-danse','role-theatre','recital-chant','tournage-cinema'];
 for(let i=0;i<ids.length;i++){
  const id=ids[i];let seen=false;for(let seed=0;seed<6&&!seen;seed++){const s0=prepare();s0.sideStory.seed='artist-'+id+'-'+seed;
  let s=enroll(s0,s0.year,s0.actorId,id);assert.ok(E.validate(s));s=at(s,s.year+job(id).years);
  assert.equal(occupation(s).work.jobId,id);assert.ok(basePay(id)>0);assert.ok(careerStatus(s).pay>0);
  assert.ok(taskFor(job(id)).scene);assert.ok(artistExperience(id,0));
  while(s.year<1938){const e=careerEventFor(s);if(e?.id===events[i]){s=E.resolveCareerEvent(s,s.year,s.actorId,e.id,0);seen=true;}s=go(s);assert.ok(E.validate(s),id+' '+s.year)}
  assert.ok(careerStatus(s).experience>=8);assert.ok(E.validate(E.importRun([],JSON.stringify(s))[0]));
 }assert.ok(seen,id);
 }
 assert.ok(!jobsForYear(1895).some(j=>j.id==='cinema'));assert.ok(jobsForYear(1896).some(j=>j.id==='cinema'));
 assert.ok(access({...prepare(),year:1895},job('cinema')).errors.some(e=>e.includes('1896')));
 assert.notEqual(artContext('cinema',1910),artContext('cinema',1930));
});

import {enableCareerLife,youthRules} from '../docs/career-life.mjs';
import {childOptions,planHome,forecast} from '../docs/foyer.mjs';
test('travail des jeunes : 13 ans avant 1936, 14 ans ensuite, à l’école aucune paie',()=>{
 assert.equal(youthRules(1891).minimum,13);assert.equal(youthRules(1935).minimum,13);assert.equal(youthRules(1936).minimum,14);
 let s=at(enableCareerLife(E.create('Louise','f','village','aise')),1896);
 assert.ok(childOptions(s,E.activePerson(s),E.activePerson(s)).every(o=>o.pay===0));
 assert.throws(()=>planHome(s,s.year,s.actorId,'child',s.actorId,'student'));
 s=go(s);const p=E.activePerson(s),opts=childOptions(s,p,p);
 assert.ok(opts.some(o=>o.id==='study'));assert.ok(opts.some(o=>o.id==='student'&&o.pay>0&&o.delta.bienetre<0&&o.delta.savoir<0));
 const chosen=opts.find(o=>o.id==='student');
 s=planHome(s,s.year,s.actorId,'child',s.actorId,chosen.id);assert.ok(E.validate(s));assert.equal(forecast(s).lines.find(l=>l.kind==='child').amount,chosen.pay);
 const cash=E.activePerson(s).cash;
 s=go(s);assert.equal(E.activePerson(s).cash,cash+chosen.pay);assert.ok(E.validate(s));
 const old=prepare(1905);assert.equal(enableCareerLife(old).careerFrom,1905);assert.ok(E.validate(enableCareerLife(old)));
});
test('13 ans en 1936 : un adolescent suivi par le joueur reprend uniquement des activités scolaires',()=>{
 let s;
 // Un parent a besoin d'une union ; construir la trajectoire à dates prévues.
 s=prepare(1905);
 while(s.year<1936){const cs=E.currentEvent(s).choices;const wanted=cs.findIndex(c=>(s.year===1907&&c.familyAction==='partner'||s.year===1922&&c.familyAction==='expand')&&E.available(s,c));s=E.choose(s,s.year,wanted>=0?wanted:cs.findIndex(c=>E.available(s,c)))}
 const c=s.family.find(p=>p.birthYear===1923);assert.ok(c);s=enableCareerLife(E.switchPerson(s,c.id));
 assert.equal(s.age,13);assert.ok(childOptions(s,E.activePerson(s),E.activePerson(s)).every(o=>o.pay===0));
 assert.throws(()=>planHome(s,1936,s.actorId,'child',s.actorId,'student'));s=go(s);
 assert.ok(childOptions(s,E.activePerson(s),E.activePerson(s)).some(o=>o.id==='student'&&o.pay>0));assert.ok(E.validate(s));
});

import {educationOptions,careerProject,goalAvailable,educationRecordText} from '../docs/education.mjs';
test('une inscription recentre les apprentissages, même à l’âge adulte, et préserve le projet ancien',()=>{
 let s=enableCareerLife(prepare(1905));E.activePerson(s).careerSector='Commerce'; // keep the preceding project explicit
 s=enroll(s,s.year,s.actorId,'chant');assert.equal(careerProject(s),'Arts et presse');
 const opts=educationOptions(s,s.actorId);assert.ok(opts.some(o=>o.id==='career-practice'&&o.jobId==='chant'&&o.label.includes('accompagnateur')));
 assert.ok(!opts.some(o=>o.id==='lecture'));assert.ok(goalAvailable(s,s.actorId));
 s=E.supportEducation(s,s.year,s.actorId,s.actorId,'career-practice');assert.ok(E.validate(s));assert.ok(educationRecordText(s,s.education.at(-1)).includes('Chanteur'));
 s=go(s);s=E.supportEducation(s,s.year,s.actorId,s.actorId,'career-theory');s=enroll(s,s.year,s.actorId,'couture');
 assert.ok(E.validate(s),'apprentissage avant reconversion dans la même année');
 assert.equal(careerProject(s),'Artisanat');assert.ok(E.validate(E.importRun([],JSON.stringify(s))[0]));
});
test('activation prospective après une action scolaire ancienne : reçu inchangé',()=>{
 let s=at(E.create('Louise','f','village','aise'),1890);
 s=E.supportEducation(s,s.year,s.actorId,s.actorId,'lecture');const entry=structuredClone(s.education[0]);
 s=enableCareerLife(s);assert.equal(s.careerFrom,s.year+1);assert.ok(E.validate(s));s=go(s);
 assert.deepEqual(s.education[0],entry);assert.ok(E.validate(s));
});
