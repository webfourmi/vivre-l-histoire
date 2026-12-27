import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {jobs,enroll} from '../docs/metiers.mjs';
import {basePay,careerStatus,grade} from '../docs/carrieres.mjs';
const pick=(s,id)=>enroll(s,s.year,s.actorId,id);
function play(s,prefer=()=>false){
 const choices=E.currentEvent(s).choices;let i=choices.findIndex(c=>prefer(c)&&E.available(s,c));
 if(i<0)i=choices.findIndex(c=>E.available(s,c));
 return E.choose(s,s.year,i);
}
function advance(s,y){while(s.year<y)s=play(s,c=>['partner','child'].includes(c.familyAction));return s}
function adult(sex='f'){let s=advance(E.create('Camille',sex,'paris','aise'),1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return s}
test('les cinquante métiers ont une rémunération et les trois niveaux sont bornés',()=>{
 for(const j of jobs)assert.ok(Number.isInteger(basePay(j.id))&&basePay(j.id)>0);
 assert.equal(grade(0).percent,100);assert.equal(grade(3).percent,120);assert.equal(grade(8).percent,140);
 for(const j of jobs){let s=pick(adult(j.sex??'f'),j.id);s=advance(s,s.year+j.years);assert.equal(careerStatus(s).experience,0);s=play(s);assert.equal(s.professional.entries.at(-1).amount,basePay(j.id));assert.ok(E.validate(s))}
});
test('promotions après 3 et 8 années payées, puis revenu unique substitué au revenu générique',()=>{
 let s=advance(pick(adult(),'vente'),1908);
 for(let i=0;i<11;i++){const prev=s,exp=careerStatus(s).experience;s=play(s,c=>c.estate?.kind==='earn');
  assert.equal(E.activePerson(s).cash-E.activePerson(prev).cash,400*grade(exp).percent/100);
  assert.equal(careerStatus(s).experience,exp+1);
  assert.equal(s.journal.at(-1).echoes.some(e=>e.includes('Promotion')),exp===2||exp===7);
  assert.ok(E.validate(s));
 }
 const prev=s;s=play(s,c=>c.estate?.kind==='earn');assert.equal(E.activePerson(s).cash-E.activePerson(prev).cash,560);
 assert.throws(()=>E.choose(s,prev.year,0));assert.equal(s.professional.entries.length,12);
});
test('guerre, interruption du salaire et reprise en 1919',()=>{
 let s=advance(pick(adult('m'),'vente'),1914);const experience=careerStatus(s).experience,cash=E.activePerson(s).cash;
 assert.ok(careerStatus(s).paused);s=advance(s,1919);assert.equal(careerStatus(s).experience,experience);assert.equal(E.activePerson(s).cash,cash);assert.ok(E.validate(s));
 s=play(s);assert.equal(careerStatus(s).experience,experience+1);assert.ok(E.validate(s));
});
test('reconversion: ancien métier payé pendant formation, nouveau parcours repart à zéro',()=>{
 let s=advance(pick(adult(),'vente'),1910);const exp=careerStatus(s).experience;
 s=pick(s,'dentiste');s=advance(s,1914);
 assert.equal(careerStatus(s).work.jobId,'dentiste');assert.equal(careerStatus(s).experience,0);
 assert.equal(s.professional.entries.filter(e=>e.jobId==='vente').length,exp+4);
 s=play(s);assert.equal(s.professional.entries.at(-1).amount,900);assert.ok(E.validate(s));
});
test('ancienne sauvegarde non rétroactive, deux générations rémunérées, historique contrôlé et sauvegarde globale',()=>{
 let s=advance(pick(adult(),'vente'),1925);delete s.professional;const before=structuredClone(s);
 assert.deepEqual(E.migrate(s),before);assert.equal(careerStatus(s).experience,0);
 const kid=E.childrenOf(s)[0];s=pick(E.switchPerson(s,kid.id),'linge');s=advance(s,1927);
 const old=s;s=play(s);assert.equal(s.professional.since,1925);
 assert.equal(s.professional.entries.filter(e=>e.year===1927).length,2);
 assert.equal(E.activePerson(s).cash-E.activePerson(old).cash,350);
 assert.equal(s.family.find(p=>p.id==='p0').cash-old.family.find(p=>p.id==='p0').cash,400);
 assert.ok(E.validate(s));assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].professional,s.professional);
 for(const mutate of [h=>h.entries.pop(),h=>h.entries.push(h.entries[0]),h=>h.entries[0].amount++,h=>h.entries[0].jobId='medecine',h=>h.entries[0].year--]){let n=structuredClone(s);mutate(n.professional);assert.equal(E.validate(n),false)}
});
test('revenus avant décès, puis aucun revenu après décès, et fin 1939',()=>{
 let s=advance(pick(adult(),'vente'),1938);
 const e=E.currentEvent(s).choices.find(c=>c.familyAction==='death');
 assert.ok(e&&E.available(s,e));s=play(s,c=>c.familyAction==='death');
 assert.equal(s.professional.entries.at(-1).year,1938);assert.ok(s.successions.some(e=>e.personId==='p0'&&e.year===1938));
 s=play(s);assert.ok(s.ended);assert.ok(!s.professional.entries.some(e=>e.year===1939&&e.actorId==='p0'));assert.ok(E.validate(s));
});
