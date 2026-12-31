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
