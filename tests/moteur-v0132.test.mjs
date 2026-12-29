import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll,jobs,access,schoolEnd} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {timeUse} from '../docs/foyer.mjs';
import {specialtyOptions,selectSpecialty} from '../docs/specialites.mjs';
const go=(s,y)=>{while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction)));return s};
test('spécialité par métier : temps ou rémunération, pas de réécriture du salaire ancien',()=>{
 let s=go(E.create('Louise','f','paris','aise'),1902);
 s=enroll(s,s.year,s.actorId,jobs.find(x=>x.id==='vente'&&!access(s,x).errors.length).id);
 s=go(s,1905);assert.equal(specialtyOptions(s).length,0);
 s=go(s,1908);assert.equal(specialtyOptions(s).length,2);
 const fast=selectSpecialty(s,s.year,s.actorId,'efficient'),pay=selectSpecialty(s,s.year,s.actorId,'responsible');
 assert.equal(timeUse(fast,E.activePerson(fast)).free,timeUse(s,E.activePerson(s)).free+6);
 assert.equal(careerStatus(pay).pay,Math.round(careerStatus(s).pay*1.1));assert.throws(()=>selectSpecialty(pay,pay.year,pay.actorId,'efficient'));
 const n=go(pay,1909);assert.ok(E.validate(n));assert.deepEqual(n.professional.entries.slice(0,-1),s.professional.entries);
 const bad=structuredClone(n);bad.specialties[0].year=1905;assert.ok(!E.validate(bad));
});
test('sortie scolaire partagée par le récit et le métier',()=>{
 assert.equal(schoolEnd(1922),13);assert.equal(schoolEnd(1936),14);
 let s=go(E.create('Louise','f','paris','aise'),1907);
 s=E.choose(s,1907,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&c.familyAction==='partner'));
 s=E.choose(s,1908,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&c.familyAction==='child'));
 s=go(s,1922);s=E.switchPerson(s,s.family.find(p=>p.birthYear===1909).id);
 assert.ok(E.currentEvent(s).choices.some(c=>c.label.includes('apprentissage adapté')));assert.ok(E.validate(s));
});
