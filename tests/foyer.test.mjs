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
import {childOptions,childProfile} from '../docs/foyer.mjs';
const family=()=>step(step(until(adult(),1907),'partner'),'child');
test('naissances supplémentaires, profil stable et passage de 1918 à 1919',()=>{
 let s=family();
 for(const y of [1910,1912,1918])s=step(until(s,y),'expand');
 assert.equal(s.family.filter(p=>p.role==='Enfant').length,4);
 assert.equal(s.family.at(-1).birthYear,1919);
 assert.deepEqual(childProfile(s,s.family.at(-1)),childProfile(restore(s),s.family.at(-1)));
});
test('soins puis aide en nature sans salaire, apprentissage et partage sans double versement',()=>{
 let s=family(),c=s.family.at(-1);
 assert.throws(()=>plan(s,'child','practice',c.id));
 s=until(step(plan(s,'child','care',c.id)),1916);
 assert.equal(forecast(plan(s,'child','help',c.id)).lines[0].amount,0);
 s=until(s,1922);
 s=plan(plan(plan(s,'budget','half'),'child','practice',c.id),'share','half',c.id);
 const b=forecast(s).budget;
 assert.equal(b.incomes.find(x=>x.id===c.id).contribution,35);
 const n=step(restore(s));
 assert.equal(n.family.at(-1).cash,35);
 assert.deepEqual(n.home.years.at(-1).budget,b);
 assert.equal(step(n).family.at(-1).cash,35);
});
test('à 13 ans en 1936 les choix scolaires restent disponibles',()=>{
 const s=until(step(until(family(),1922),'expand'),1936);
 const ids=childOptions(s,s.family.at(-1),actor(s)).map(o=>o.id);
 assert.ok(ids.includes('read')&&!ids.includes('practice'));
});
test('conjoint, temps partiel, changement de métier et arrêt',()=>{
 const s=family(),id=actor(s).partnerId,q=n=>n.family.find(x=>x.id===id);
 let n=plan(plan(s,'spouse','trade',id),'budget','half');
 assert.ok(timeUse(plan(n,'spouse','part',id),actor(n)).care<timeUse(n,actor(n)).care);
 n=step(restore(n));assert.equal(q(n).cash,208);
 n=step(n);assert.equal(q(n).cash,416);
 n=step(plan(n,'spouse','craft',id));assert.equal(q(n).cash,611);
 n=step(plan(n,'spouse','home',id));assert.equal(q(n).cash,611);
 q(n).houseJob='erreur';assert.equal(E.validate(n),false);
});
test('départ, aide au parent et hébergement, import et comptes',()=>{
 let s=until(family(),1927),id=s.family.at(-1).id;
 assert.throws(()=>plan(s,'residence','host',id));
 s=plan(plan(s,'child','student',id),'budget','all');
 const b=forecast(s).budget;
 s=step(plan(s,'residence','leave',id));
 assert.equal(s.family.at(-1).cash,250);
 assert.equal(s.home.years.at(-1).budget.bills.alimentation,b.bills.alimentation-65);
 s=until(restore(s),1939);
 const base=step(s);
 const n=step(restore(plan(plan(s,'residence','host',id),'support','gift',id)));
 assert.equal(n.family.at(-1).cash,150);
 assert.equal(actor(n).cash,actor(base).cash+100);
 assert.equal(n.home.years.at(-1).budget.bills.logement,90);
});
import {loveChoice} from '../docs/sentiments.mjs';
test('une séparation interrompt les revenus communs du conjoint',()=>{
 let s=family(),id=actor(s).partnerId;
 s=step(plan(plan(s,'spouse','trade',id),'budget','half'));
 s=loveChoice(plan(s,'spouse','craft',id),s.year,s.actorId,'separate');
 const n=step(restore(s));
 assert.equal(n.family.find(p=>p.id===id).cash,208);
 assert.ok(!n.home.years.at(-1).budget.incomes.some(x=>x.id===id));
});
test('les choix du foyer restent compatibles avec les 62 années et la reprise de partie',()=>{
 let s=family();
 s=plan(plan(s,'spouse','part',actor(s).partnerId),'budget','most');
 while(s.year<=1945){
  if(s.ended)s=E.continue1940(restore(s));
  for(const c of s.family.filter(x=>x.parents.includes(s.actorId))){
   const o=childOptions(s,c,actor(s)).at(-1);
   if(o)s=plan(s,'child',o.id,c.id);
  }
  s=step(s);
 }
 assert.equal(restore(s).year,1946);
});
