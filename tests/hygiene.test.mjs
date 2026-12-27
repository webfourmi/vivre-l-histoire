import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {care,planCare,careCommitment} from '../docs/hygiene.mjs';
import {planHousing} from '../docs/logement.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {food,planFood} from '../docs/alimentation.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {enroll} from '../docs/metiers.mjs';
const actor=E.activePerson;
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s,want){
 const choices=E.currentEvent(s).choices;const i=choices.findIndex(c=>c.familyAction===want&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i);assert.ok(E.validate(n),'année '+n.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id,target=s.actorId)=>planCare(s,s.year,s.actorId,id,target);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const offer=(s,id)=>care(s).offers.find(o=>o.id===id);
test('accès aux soins, bains, dispensaires et repères historiques selon le lieu et l’époque',()=>{
 let p=create(),v=create('village');
 assert.equal(offer(p,'doctor').cost,7);assert.equal(offer(v,'doctor').cost,9);
 assert.ok(!offer(p,'bath')&&!offer(p,'dispensary'));assert.equal(care(p).milestones.length,0);
 p=until(p,1916);v=until(v,1916);
 assert.ok(offer(p,'dispensary')&&!offer(v,'dispensary'));assert.equal(offer(p,'doctor').cost,8);
 v=until(v,1920);p=until(p,1923);
 assert.ok(offer(v,'dispensary'));assert.ok(!offer(p,'bath'));assert.ok(care(p).milestones.some(x=>x.year===1921));
 p=step(p);assert.ok(offer(p,'bath'));assert.ok(!offer(until(v,1935),'bath'));
 p=E.continue1940(until(p,1940));assert.ok(!care(p).milestones.some(x=>x.year===1945));
 p=until(p,1945);assert.ok(care(p).milestones.some(x=>x.year===1945));
});
test('un soin modifiable, sans débit avant la validation, historique et import',()=>{
 const s=create();const q=plan(s,'doctor');assert.equal(q.stats.reserve,s.stats.reserve);
 assert.equal(plan(q,null).care.plan,null);
 assert.throws(()=>plan(s,'bath'));
 const n=step(restore(plan(q,'dentist'))),base=step(s);
 assert.equal(n.stats.reserve,base.stats.reserve-8);assert.equal(n.care.history.length,1);assert.equal(n.care.plan,null);
 assert.equal(step(n).care.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Consulter un dentiste')));
});
test('choix de la personne concernée y compris un enfant, sans changer de personnage',()=>{
 let s=until(create(),1905);
 for(const k of ['energie','savoir','habilete'])s.stats[k]=actor(s).stats[k]=85;
 s=step(step(until(enroll(s,s.year,s.actorId,'vente'),1907),'partner'),'child');
 const c=s.family.at(-1);assert.ok(care(s).targets.some(p=>p.id===c.id));
 assert.throws(()=>plan(s,'doctor','p1'));
 s.stats.reserve=100;
 const base=step(s),n=step(restore(plan(s,'doctor',c.id)));
 assert.equal(n.actorId,s.actorId);
 assert.equal(n.stats.sante,base.stats.sante);
 assert.ok(n.family.find(p=>p.id===c.id).stats.sante>base.family.find(p=>p.id===c.id).stats.sante);
 assert.equal(n.care.history[0].targetId,c.id);
});
test('le raccordement à l’eau améliore le geste de toilette dès l’année suivante',()=>{
 let s=until(create(),1895);s.stats.reserve=100;
 assert.ok(!care(s).water);assert.equal(offer(s,'wash').delta.energie,undefined);
 const p=planHousing(s,s.year,'water');
 assert.equal(offer(p,'wash').delta.energie,undefined);
 s=step(p);assert.ok(care(s).water);assert.equal(offer(s,'wash').delta.energie,2);
});
test('budget prioritaire après logement et achats, avant repas et loisirs',()=>{
 let s=create();s.stats.reserve=12;
 const a=plan(s,'doctor');assert.equal(careCommitment(a),7);
 assert.equal(food(a).reserve,5);assert.throws(()=>planFood(a,a.year,a.actorId,'feast'));
 assert.equal(leisure(a).reserve,5);assert.throws(()=>planLeisure(a,a.year,a.actorId,'holiday'));
 const b=planHousing(a,s.year,'move');assert.equal(care(b).reserve,0);
 const n=step(b);assert.equal(n.care.history.length,0);assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Soins')&&x.includes('aucun débit')));
 const q=planOrder(s,s.year,s.actorId,'book','reserve');assert.equal(care(q).reserve,9);
 s.stats.reserve=0;assert.ok(offer(s,'doctor').blocked);assert.ok(!offer(s,'wash').blocked);
});
test('imports refusent un coût ou destinataire incohérent et respectent les fins de chapitre',()=>{
 const s=create(),n=step(plan(s,'wash'));
 assert.ok(E.validate(restore(s)));assert.ok(E.validate(restore(n)));
 const bad=structuredClone(n);bad.care.history[0].cost=1;assert.equal(E.validate(bad),false);
 const wrong=structuredClone(n);wrong.care.history[0].targetId='p2';assert.equal(E.validate(wrong),false);
 const stale=plan(n,'doctor');stale.care.plan.year--;assert.equal(E.validate(stale),false);
 let end=until(n,1940);assert.throws(()=>plan(end,'wash'));
 end=until(E.continue1940(end),1946);assert.ok(E.validate(restore(end)));assert.throws(()=>plan(end,'wash'));
});
