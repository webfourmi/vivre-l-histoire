import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll,occupation} from '../docs/metiers.mjs';
import {careerProject,projectJobs,setCareerProject,educationOptions,goalAvailable,aspirationOf,educationRecordText,aspirations} from '../docs/education.mjs';
function play(s,prefer=()=>false){const choices=E.currentEvent(s).choices;const i=choices.findIndex(c=>prefer(c)&&E.available(s,c));return E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i)}
function advance(s,year){while(s.year<year)s=play(s,c=>['partner','child'].includes(c.familyAction));return s}
function family(year=1920,sex='f'){
 let s=advance(E.create('Camille',sex,'paris','aise'),1906);
 for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;
 s=enroll(s,s.year,s.actorId,'dentiste');return advance(s,year)
}
const support=(s,id,action)=>E.supportEducation(s,s.year,s.actorId,id,action);
const goal=(s,id,value)=>E.setAspiration(s,s.year,s.actorId,id,value);
test('éducation personnelle dès six ans, coûts, plafonds et une action par année',()=>{
 let s=advance(E.create('Louise','f','paris','aise'),1889);assert.equal(educationOptions(s,s.actorId).length,0);
 s=advance(s,1890);assert.equal(educationOptions(s,s.actorId).length,3);s.stats.reserve=10;s.stats.savoir=98;E.activePerson(s).stats.savoir=98;
 const copy=structuredClone(s),n=support(s,s.actorId,'lecture');assert.deepEqual(s,copy);assert.equal(n.stats.savoir,100);assert.equal(n.stats.reserve,8);assert.equal(n.journal.length,s.journal.length);
 assert.equal(n.education[0].changes.savoir,2);assert.equal(educationOptions(n,n.actorId).length,0);assert.throws(()=>support(n,n.actorId,'pratique'));assert.ok(E.validate(n));
 const poor=play(n);poor.stats.reserve=0;assert.equal(educationOptions(poor,poor.actorId).find(x=>x.id==='lecture').available,false);assert.throws(()=>support(poor,poor.actorId,'lecture'));assert.ok(E.validate(support(poor,poor.actorId,'rencontres')));
});
test('les enfants non joués progressent indépendamment et le mentor transmet un métier qualifié',()=>{
 let s=family(1923),[a,b]=E.childrenOf(s);assert.ok(a&&b);const before=a.stats.habilete,old=structuredClone(s.stats);
 assert.ok(educationOptions(s,a.id).some(o=>o.id==='mentorat'&&o.jobId==='dentiste'));
 s=support(s,a.id,'mentorat');assert.equal(s.family.find(p=>p.id===a.id).stats.habilete,before+6);assert.deepEqual(s.stats,old);
 assert.equal(s.education[0].jobId,'dentiste');assert.ok(educationRecordText(s,s.education[0]).includes('Chirurgien-dentiste'));
 s=support(s,b.id,'pratique');assert.equal(s.education.length,2);assert.ok(E.validate(s));
 const child=E.switchPerson(s,a.id);assert.equal(child.stats.habilete,before+6);assert.throws(()=>support(child,a.id,'lecture'));assert.throws(()=>support(child,b.id,'lecture'));
 assert.equal(occupation(child).work,undefined); // aucun métier attribué automatiquement
});
test('conseil parental et aspiration personnelle restent séparés, même année et après changement de génération',()=>{
 let s=family(1920),kid=E.childrenOf(s)[0];assert.ok(goalAvailable(s,kid.id));assert.equal(aspirations.length,11);
 const initial=s;s=goal(s,kid.id,'Santé');assert.equal(s.year,initial.year);assert.deepEqual(s.stats,initial.stats);
 assert.equal(aspirationOf(s,kid.id).own,null);assert.throws(()=>goal(s,kid.id,'Arts et presse'));
 s=E.switchPerson(s,kid.id);s=goal(s,kid.id,'Artisanat');assert.equal(aspirationOf(s,kid.id).own.value,'Artisanat');assert.equal(aspirationOf(s,kid.id).suggestion.value,'Santé');
 assert.equal(occupation(s).work,undefined);assert.ok(E.validate(s));
 s=play(s);s=goal(s,kid.id,'libre');assert.equal(aspirationOf(s,kid.id).own.value,'libre');assert.ok(E.validate(s));
 const restored=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];assert.deepEqual(restored.education,s.education);assert.deepEqual(aspirationOf(restored,kid.id),aspirationOf(s,kid.id));
});
test('contrôles âge, statut, guerre, fin, identité et sauvegardes antérieures',()=>{
 let s=family(1914,'m'),kid=E.childrenOf(s)[0];assert.equal(educationOptions(s,kid.id).length,0);assert.throws(()=>goal(s,kid.id,'Santé'));
 s=advance(s,1920);assert.deepEqual(E.migrate(s),s);assert.equal(s.education,undefined);
 assert.throws(()=>E.supportEducation(s,s.year-1,s.actorId,kid.id,'lecture'));assert.throws(()=>E.supportEducation(s,s.year,'p1',kid.id,'lecture'));
 assert.throws(()=>support(s,'p1','lecture'));assert.throws(()=>goal(s,kid.id,'Impossible'));
 const old=advance(s,1940);assert.equal(educationOptions(old,kid.id).length,0);assert.equal(goalAvailable(old,kid.id),false);
});
test('validation des historiques rejette coût, métier, dates, acteur, doublons et effets invalides',()=>{
 const s=family(1920),kid=E.childrenOf(s)[0],n=goal(support(s,kid.id,'mentorat'),kid.id,'Santé');assert.ok(E.validate(n));
 for(const mutate of [h=>h[0].cost=99,h=>h[0].jobId='linge',h=>h[0].targetId='p0',h=>h[0].year=1884,h=>h.push(h[0]),h=>h[0].changes.habilete=90,h=>h[1].value='Atlantide',h=>h[1].actorId='p2']){
  const bad=structuredClone(n);mutate(bad.education);assert.equal(E.validate(bad),false);
 }
});
test('24 trajectoires de vie complètes : éducation, orientation, sauvegardes et tours annuels intacts',()=>{
 for(let i=0;i<24;i++){
  let s=E.create('Camille',i%2?'f':'m','paris','aise');
  while(!s.ended){
   for(const p of [E.activePerson(s),...E.childrenOf(s)]){
    const options=educationOptions(s,p.id).filter(o=>o.available);
    if(options.length)s=support(s,p.id,options[(s.year+i)%options.length].id);
    if(goalAvailable(s,p.id))s=goal(s,p.id,aspirations[(s.year+i)%aspirations.length]);
   }
   assert.ok(E.validate(s));s=play(s,c=>['partner','child'].includes(c.familyAction));assert.ok(E.validate(s));
  }
  assert.equal(s.journal.length,56);assert.deepEqual(E.importRun([],JSON.stringify(s))[0].education,s.education);
 }
});
test('troisième génération : parent jouable et grand-parent sans contrôle direct',()=>{
 let s=family(1925),child=E.childrenOf(s)[0];s=E.switchPerson(s,child.id);
 s=advance(s,1939);const grandchild=E.childrenOf(s)[0];assert.ok(grandchild);assert.equal(E.generationOf(s,grandchild),3);assert.equal(E.personAge(s,grandchild),6);
 s=support(s,grandchild.id,'lecture');assert.equal(s.education.at(-1).targetId,grandchild.id);assert.ok(E.validate(s));
 s=E.switchPerson(s,'p0');assert.equal(educationOptions(s,grandchild.id).length,0);assert.throws(()=>support(s,grandchild.id,'pratique'));
 assert.ok(E.validate(play(s)));
});
test('le projet est individuel, durable et indépendant du conseil familial',()=>{
 let s=family(1920),kid=E.childrenOf(s)[0];
 assert.equal(careerProject(s),'Santé');
 s=goal(s,kid.id,'Artisanat');
 s=E.switchPerson(s,kid.id);
 assert.deepEqual(projectJobs(s),[]);
 s=goal(s,kid.id,'Commerce');
 assert.equal(projectJobs(s).length,5);
 assert.ok(projectJobs(s).every(j=>j.sector==='Commerce'));
 const changed=setCareerProject(s,s.year,kid.id,'Industrie');
 assert.equal(careerProject(s),'Commerce');
 assert.equal(changed.year,s.year);
 assert.equal(careerProject(changed,'p0'),'Santé');
 assert.deepEqual(changed.vocations,s.vocations);
 const restored=E.importBackup([],JSON.stringify(E.exportBackup([changed])))[0];
 assert.equal(careerProject(restored),'Industrie');
 assert.equal(careerProject(goal(play(restored),kid.id,'Marine')),'Marine');
});
test('projet et import refusent les secteurs inconnus, les demandes périmées et les actions hors chapitre',()=>{
 const s=family();
 for(const sector of ['libre','all','',null,'Inconnu']){
  assert.throws(()=>setCareerProject(s,s.year,s.actorId,sector));
  const bad=structuredClone(s);E.activePerson(bad).careerSector=sector;
  assert.ok(!E.validate(bad));
 }
 assert.throws(()=>setCareerProject(s,s.year-1,s.actorId,'Marine'));
 assert.throws(()=>setCareerProject(s,s.year,'p1','Marine'));
 assert.throws(()=>setCareerProject(advance(s,1940),1940,s.actorId,'Marine'));
});
