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
