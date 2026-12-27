import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {prospects,loveChoice,loveState} from '../docs/sentiments.mjs';
import {relationTargets,resolveRelation} from '../docs/relations.mjs';
import {portraitFor} from '../docs/portraits.mjs';
import {familyTreeSVG} from '../docs/family-svg.mjs';
import {lineageTimeline} from '../docs/bilan.mjs';

function check(s){
 assert.ok(E.validate(s),'sauvegarde '+s.year+' · '+s.love?.at(-1)?.action);
 return s;
}
function step(s,want){
 const choices=E.currentEvent(s).choices;
 const i=choices.findIndex(c=>c.familyAction===want&&E.available(s,c));
 if(want)assert.ok(i>=0,'choix '+want+' en '+s.year);
 return check(E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i));
}
function until(s,y){while(s.year<y)s=step(s);return s}
function start(sex='f',region='paris',wealth='aise'){
 return until(E.create('Camille',sex,region,wealth),1905);
}
function act(s,action,place){
 const n=check(loveChoice(s,s.year,s.actorId,action,place));
 assert.equal(n.year,s.year);assert.deepEqual(n.journal,s.journal);
 return n;
}
function marry(s,where='amis'){
 s=act(s,'meet',where);
 const c=loveState(s).contact;
 for(const a of [c.preference,c.preference,'declare','engage','marry'])s=act(step(s),a);
 assert.equal(E.partnerOf(s).name,c.name);
 assert.equal(portraitFor(c,s.year).src,portraitFor(E.partnerOf(s),s.year,s.family).src);
 return s;
}
test('rencontres adultes, identité stable, lieux, refus et limites par tour',()=>{
 const young=E.create('Louise','f','paris','aise');
 assert.deepEqual(prospects(young),[]);
 assert.throws(()=>loveChoice(young,1884,'p0','meet','bal'));
 let s=start();const places=prospects(s);
 assert.equal(places.length,4);assert.deepEqual(places,prospects(s));
 assert.throws(()=>act(s,'meet','inconnu'));
 s=act(s,'meet','bal');
 assert.deepEqual(loveState(s).contact,places[0].contact);
 assert.throws(()=>act(s,'letter'));
 s=step(s);assert.throws(()=>act(s,'marry'));assert.throws(()=>act(s,'declare'));
 const restored=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
 assert.deepEqual(loveState(restored),loveState(s));
 s=act(s,'leave');s=step(s);s=act(s,'single');assert.ok(!E.partnerOf(s));
 s=until(s,1914);assert.ok(!prospects(s).some(p=>p.place==='bal'));
 assert.throws(()=>act(s,'meet','bal'));
});
test('mariage, enfant, ancienne relation, séparation et remariage après import',()=>{
 let s=marry(start());
 const first=E.partnerOf(s);
 s=step(s);s=check(resolveRelation(s,s.year,s.actorId,first.id,'news'));
 s=step(s,'child');const child=E.childrenOf(s)[0];
 assert.ok(child.parents.includes(first.id));
 s=act(s,'separate');assert.equal(E.partnerOf(s),undefined);
 assert.ok(!relationTargets(s).some(t=>t.id===first.id));
 s=marry(step(s),'marche');
 assert.notEqual(first.id,E.partnerOf(s).id);
 assert.deepEqual(E.childrenOf(s)[0].parents,child.parents);
 assert.match(familyTreeSVG(s),/Ex-conjoint/);
 assert.equal(lineageTimeline(s).filter(e=>e.title.startsWith('Mariage de')).length,2);
 check(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]);
});
test('foyer ancien, veuvage puis nouvelle union sans perte des enfants',()=>{
 let s=step(until(start(),1907),'partner');
 s=step(s,'child');s=step(until(s,1933),'widow');
 assert.equal(E.partnerOf(s).deathYear,1933);
 s=marry(s,'bal');assert.equal(s.year,1939);assert.ok(E.living(E.partnerOf(s)));
 assert.equal(E.childrenOf(s)[0].parents[1],'spouse');
 s=E.continue1940(step(s));s=act(s,'separate');s=until(s,1946);
 assert.deepEqual(loveState(s).actions,[]);check(s);
});
test('séparation après courrier et protection des souvenirs contre les imports incohérents',()=>{
 let s=E.continue1940(until(marry(start()),1940));
 const id=E.partnerOf(s).id;
 s=check(E.chooseMail(s,1940,s.actorId,id,'depart'));
 s=step(s);s=check(E.chooseMail(s,1941,s.actorId,id,'lettre'));
 s=act(step(s),'separate');
 for(const change of [n=>n.love.pop(),n=>n.love[0].place='faux',n=>n.love[1].action='marry',n=>n.love.push(n.love.at(-1)),n=>n.family.find(q=>q.id===id).loveFace=10]){
  const n=structuredClone(s);change(n);assert.equal(E.validate(n),false);
 }
 check(until(s,1946));
});
test('24 lignées, lettres, rendez-vous, changement de personnage et réimport',()=>{
 for(let i=0;i<24;i++){
  let s=start(i%2?'f':'m',i%3?'village':'paris',i%5?'aise':'modeste');
  s.sideStory.seed='famille-'+i;
  s=marry(s,['amis','bal','travail','marche'][i%4]);
  s=step(step(s),'child');
  s=until(s,1933);
  const kid=E.childrenOf(s)[0];
  s=check(E.switchPerson(s,kid.id));
  s=act(s,'meet','amis');s=step(s);s=act(s,'letter');s=step(s);s=act(s,'date');
  const restore=check(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]);
  assert.deepEqual(loveState(restore),loveState(s));assert.ok(loveState(s,'p0').partner);
 }
});
test('une déclaration sans réciprocité laisse du temps et ne force pas les fiançailles',()=>{
 let s=start();
 for(let i=0;i<100;i++){
  s.sideStory.seed='patience-'+i;
  if(prospects(s)[0].contact.interest<40)break;
 }
 s=act(s,'meet','bal');
 const slow=loveState(s).contact.preference==='letter'?'date':'letter';
 s=act(step(s),slow);s=act(step(s),'declare');
 assert.equal(loveState(s).stage,'meeting');assert.match(loveState(s).memories.at(-1).text,/temps/);
 s=step(s);assert.throws(()=>act(s,'engage'));
 assert.equal(E.currentEvent(s).choices.some(c=>c.familyAction==='partner'),false);
});
test('les anciennes unions restent jouables et la séparation conserve une interaction antérieure',()=>{
 let s=step(until(start(),1907),'partner');
 const id=E.partnerOf(s).id;
 s=check(resolveRelation(s,s.year,s.actorId,id,'news'));
 s=act(s,'separate');assert.equal(E.partnerOf(s),undefined);
 s=marry(step(s),'marche');assert.notEqual(E.partnerOf(s).id,id);
 check(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0]);
});
