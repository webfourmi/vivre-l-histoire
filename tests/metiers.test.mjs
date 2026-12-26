import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {jobs,occupation,enroll,access,pathFor,schoolEnd} from '../docs/metiers.mjs';
const job=id=>jobs.find(j=>j.id===id);
const pick=(s,id)=>enroll(s,s.year,s.actorId,id);
function advance(s,y){while(s.year<y){const choices=E.currentEvent(s).choices;const wanted=choices.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));s=E.choose(s,s.year,wanted<0?choices.findIndex(c=>E.available(s,c)):wanted)}return s}
function adult(sex='f',region='paris'){const s=advance(E.create('Camille',sex,region,'aise'),1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return s}
test('50 métiers, dix secteurs, toutes les formations aboutissent et restent exportables',()=>{
 assert.equal(jobs.length,50);assert.equal(new Set(jobs.map(j=>j.id)).size,50);assert.equal(new Set(jobs.map(j=>j.sector)).size,10);
 for(const j of jobs){let s=adult(j.sex??'f');const before=JSON.stringify(s);const n=pick(s,j.id);assert.equal(JSON.stringify(s),before);assert.equal(n.year,s.year);assert.deepEqual(n.journal,s.journal);assert.ok(E.validate(n));assert.equal(occupation(n).training.job.id,j.id);
 const end=advance(n,n.year+j.years);assert.equal(occupation(end).work.job.id,j.id);assert.ok(end.journal.at(-1).echoes.some(t=>t.includes('termine sa formation')));assert.ok(E.validate(end));assert.deepEqual(E.importRun([],JSON.stringify(end))[0].vocations,end.vocations)}
});
test('accès selon âge, profil, lieu, mobilisation et fin de chapitre',()=>{
 const s=E.create('Louise','f','paris','modeste');assert.throws(()=>pick(s,'cuisine'));assert.equal(schoolEnd(1935),13);assert.equal(schoolEnd(1936),14);
 const f=adult(),m=adult('m');assert.throws(()=>pick(f,'gendarme'));assert.throws(()=>pick(m,'sage'));assert.ok(pick(f,'dentiste'));
 assert.ok(access(adult('f','village'),job('medecine')).need>access(f,job('medecine')).need);
 f.stats.reserve=0;f.stats.liens=10;assert.throws(()=>pick(f,'medecine'));f.stats.liens=60;assert.ok(pick(f,'medecine'));
 assert.throws(()=>pick(advance(m,1914),'cuisine'));assert.throws(()=>pick(advance(s,1939),'vente'));assert.throws(()=>pick(advance(s,1940),'vente'));
});
test('reconversion, formation abandonnée, conservation du métier et verrou annuel',()=>{
 let s=pick(adult(),'medecine');assert.throws(()=>pick(s,'vente'));s=pick(advance(s,1907),'vente');assert.ok(pathFor(s)[0].interrupted);
 s=advance(s,1909);assert.equal(occupation(s).work.jobId,'vente');s=pick(s,'dentiste');assert.equal(occupation(s).work.jobId,'vente');s=advance(s,1913);assert.equal(occupation(s).work.jobId,'dentiste');assert.ok(E.validate(s));
});
test('ancienne partie, parcours indépendants et sauvegarde globale',()=>{
 let s=advance(adult(),1925);assert.equal(s.vocations,undefined);assert.deepEqual(E.migrate(s),s);s=pick(s,'vente');const kid=E.childrenOf(s)[0];s=pick(E.switchPerson(s,kid.id),'linge');assert.ok(E.validate(s));assert.equal(occupation(s).training.jobId,'linge');assert.equal(occupation(s,'p0').training.jobId,'vente');assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].vocations,s.vocations);
});
test('rejet des choix périmés et des historiques invalides',()=>{
 const s=adult();assert.throws(()=>enroll(s,1905,'p0','vente'));assert.throws(()=>enroll(s,1906,'p1','vente'));
 for(const patch of [{year:1885},{actorId:'p1'},{jobId:'unknown'},{year:1907},{jobId:'gendarme'}]){const n=pick(s,'vente');Object.assign(n.vocations[0],patch);assert.throws(()=>E.migrate(n))}
 const n=pick(s,'vente');n.vocations.push({...n.vocations[0],jobId:'linge'});assert.equal(E.validate(n),false)
});
