import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {jobs,enroll,occupation} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {careerEvents,careerEventFor,eventAt,careerChoiceAvailable,careerRecordText} from '../docs/evenements-metiers.mjs';
function play(s,prefer=()=>false){const choices=E.currentEvent(s).choices;const i=choices.findIndex(c=>prefer(c)&&E.available(s,c));return E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i)}
function advance(s,year){while(s.year<year)s=play(s,c=>['partner','child'].includes(c.familyAction));return s}
function adult(job='vente',sex='f',seed='carriere'){let s=E.create('Camille',sex,'paris','aise');s.sideStory.seed=seed;s=advance(s,1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return enroll(s,s.year,s.actorId,job)}
function find(id,job='vente',sex='f'){
 for(let i=0;i<30;i++){let s=adult(job,sex,'graine-'+i);while(s.year<1938){const e=careerEventFor(s);if(e?.id===id)return s;s=play(s)}}
 throw Error('Événement introuvable : '+id);
}
function resolve(s,i){const e=careerEventFor(s);assert.ok(e);return E.resolveCareerEvent(s,s.year,s.actorId,e.id,i)}
import {taskFor,tradeView,takeTradeAction} from '../docs/profession.mjs';
const decide=(s,action)=>takeTradeAction(s,s.year,s.actorId,action);
function ready(s,id){
 while(s.year<1939){
  const v=tradeView(s);
  if(v?.options.some(o=>o.id===id&&!o.blocked))return s;
  s=play(s);
 }
 throw Error('Option absente '+id);
}
test('54 métiers ont une situation propre et un service adapté au secteur',()=>{
 assert.equal(jobs.length,54);assert.equal(new Set(jobs.map(j=>taskFor(j).scene)).size,54);
 for(const j of jobs)assert.ok(taskFor(j).service&&taskFor(j).scene);
});
test('mission et réputation sont exclusives, paie et journal concordent après import',()=>{
 const s=ready(adult(),'extra'),v=tradeView(s),paid=decide(s,'extra'),service=decide(s,'service');
 assert.equal(v.score,25);assert.throws(()=>decide(paid,'service'));assert.throws(()=>decide(s,'raise'));
 assert.equal(careerStatus(paid).pay,Math.round(careerStatus(s).pay*1.08));
 const after=play(E.importRun([],JSON.stringify(paid))[0]);
 assert.equal(after.professional.entries.at(-1).amount,careerStatus(paid).pay);
 assert.ok(after.journal.at(-1).echoes.some(t=>t.includes('Mission rémunérée')));
 assert.equal(tradeView(play(service)).score,34);assert.equal(tradeView(after).score,28);
 assert.equal(careerStatus(after).pay,careerStatus(play(s)).pay);assert.ok(E.validate(after));
 for(const edit of [t=>t[0].action='raise',t=>t[0].actorId='p88',t=>t[0].jobId='mine',t=>t.push(t[0]),t=>t[0].action='service']){
  const copy=structuredClone(after);edit(copy.trade);assert.equal(E.validate(copy),false);
 }
});
test('interruption, remplacement ou missions temporaires sans double paie',()=>{
 const s=find('chomage');assert.ok(tradeView(s).waiting);assert.throws(()=>decide(s,'extra'));
 const r=resolve(s,0),n=decide(r,'search');
 assert.equal(careerStatus(r).pay,0);assert.equal(careerStatus(n).pay,Math.round(careerStatus(s).pay*.5));
 assert.throws(()=>decide(resolve(s,1),'search'));assert.throws(()=>decide(n,'extra'));
 assert.ok(E.validate(play(n)));assert.equal(careerStatus(play(n)).pay,careerStatus(play(s)).pay);
});
test('hausse négociée, installation sans cumul puis remise à zéro après reconversion',()=>{
 const start=ready(adult('dentiste'),'raise');
 const negotiated=decide(start,'raise');assert.equal(careerStatus(negotiated).pay,careerStatus(start).pay);
 let s=play(negotiated);assert.equal(careerStatus(s).pay,Math.round(careerStatus(play(start)).pay*1.1));assert.throws(()=>decide(s,'raise'));
 s=ready(s,'independent');
 const poor=structuredClone(s);E.activePerson(poor).cash=1499;assert.throws(()=>decide(poor,'independent'));
 const owner=decide(s,'independent');assert.equal(E.activePerson(owner).cash,E.activePerson(s).cash-1500);
 assert.equal(careerStatus(owner).pay,careerStatus(s).pay);s=play(owner);
 assert.ok(E.validate(s));assert.equal(careerStatus(s).factors.business,125);assert.ok(tradeView(s).owner);assert.throws(()=>decide(s,'independent'));
 assert.equal(careerStatus(s).pay,Math.round(900*careerStatus(s).grade.percent*1.25/100));
 for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;
 s=advance(enroll(s,s.year,s.actorId,'vente'),s.year+2);
 assert.equal(tradeView(s).owner,false);assert.equal(tradeView(s).score,25);assert.equal(tradeView(s).raised,false);assert.ok(E.validate(s));
});
