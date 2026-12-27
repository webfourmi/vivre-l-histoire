import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {extraJobs,planHome,selected} from '../docs/foyer.mjs';
const actor=E.activePerson;
function step(s,want){
 const choices=E.currentEvent(s).choices;
 const i=choices.findIndex(c=>c.familyAction===want&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'année '+s.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
function adult(region='paris'){
 const s=until(E.create('Louise','f',region,'aise'),1905);
 for(const k of ['energie','savoir','habilete'])s.stats[k]=actor(s).stats[k]=85;
 return enroll(s,s.year,s.actorId,'vente');
}
const plan=(s,k,v,id=s.actorId)=>planHome(s,s.year,s.actorId,k,id,v);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
test('appoint, annulation et versement unique sans tour supplémentaire',()=>{
 const s=adult(),t=plan(s,'extra','courses');
 assert.equal(s.home,undefined);assert.equal(t.year,s.year);
 assert.equal(selected(plan(t,'extra',null),'extra',s.actorId),undefined);
 assert.throws(()=>plan(s,'extra','cours'));
 const a=step(s),b=step(restore(t));
 assert.equal(actor(b).cash-actor(a).cash,95);assert.equal(b.stats.energie,a.stats.energie-6);
 assert.equal(b.home.plans.length,0);assert.equal(step(b).home.years.length,1);
});
test('second métier, saison et disponibilités',()=>{
 const s=until(adult('village'),1907),p=actor(s);
 assert.ok(extraJobs(s,p).some(x=>x.id==='saison'));
 assert.throws(()=>plan(s,'extra','courses'));
 const t=plan(plan(s,'extra','cours'),'extra','atelier');
 assert.equal(t.home.plans.length,1);assert.equal(actor(step(t)).cash-actor(step(s)).cash,210);
 p.stats.energie=s.stats.energie=0;assert.throws(()=>plan(s,'extra','atelier'));
 t.home.plans[0].value='faux';assert.equal(E.validate(t),false);
});
import {forecast,timeUse} from '../docs/foyer.mjs';
test('budget reconduit, sans double salaire et suspendu à la demande',()=>{
 let s=until(adult(),1907);
 const base=step(s);
 s=plan(plan(s,'extra','courses'),'budget','half');
 const copy=structuredClone(s),b=forecast(s).budget;
 assert.deepEqual(s,copy);assert.equal(b.total,247);assert.equal(b.incomes[0].bonus,95);
 const t=step(restore(s));assert.equal(actor(t).cash,actor(base).cash+95-247);
 assert.deepEqual(t.home.years[0].budget,b);
 assert.equal(forecast(t).budget.opening,b.balance);
 const off=step(plan(t,'budget','off'));assert.equal(off.home.years.length,1);
 t.home.years[0].budget.balance++;assert.ok(!E.validate(t));
});
test('temps et arbitrages personnels',()=>{
 const s=step(until(adult(),1907),'partner'),t=plan(plan(s,'extra','cours'),'time','couple');
 assert.equal(timeUse(t,actor(t)).free,20);
 assert.ok(actor(step(t)).stats.liens>=actor(step(s)).stats.liens);
});
