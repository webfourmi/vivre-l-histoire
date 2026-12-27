import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {residentAt} from '../docs/habitants.mjs';
import {portraitFor} from '../docs/portraits.mjs';
import {district,planVisit} from '../docs/quartier.mjs';
import {relationTargets,resolveRelation,relationRecordText} from '../docs/relations.mjs';
function create(region='paris'){
 const s=E.create('Louise','f',region,'aise');s.sideStory.seed='famille-test';return s;
}
const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const visit=(s,id='bread',action=1)=>step(planVisit(s,s.year,s.actorId,id,action));
const local=s=>relationTargets(s).filter(t=>t.visits);
const talk=(s,id=local(s)[0].id,action='news')=>resolveRelation(s,s.year,s.actorId,id,action);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
test('chaque lieu de chaque année a un habitant adulte et un portrait',()=>{
 for(const region of ['paris','village']){
  const s=create(region);
  for(let y=1884;y<=1945;y++){
   const places=district({...s,year:y,chapter1940:true}).places;
   for(const place of places){
    const t=residentAt(s,place.id,y);
    assert.ok(t.age>=25&&t.age<65&&t.name&&t.role);
    assert.match(portraitFor(t,y).src,/entourage\//);
   }
  }
 }
});
test('les visites seules créent un contact, et les retours renforcent le lien',()=>{
 let s=until(create(),1890);
 const draft=planVisit(s,1890,s.actorId,'bread',1);
 assert.equal(local(draft).length,0);
 assert.equal(local(step(planVisit(draft,1890,s.actorId,null))).length,0);
 s=step(draft);
 const t=local(s)[0];assert.equal(t.score,40);
 assert.throws(()=>talk(s,t.id,'trust'));
 s=visit(s,'bread',0);assert.equal(local(s)[0].score,45);
 s=talk(s,t.id,'trust');assert.equal(local(s)[0].score,57);
 assert.throws(()=>talk(s));s=visit(s);
 assert.equal(local(s)[0].score,67);
 assert.deepEqual(local(restore(s)),local(s));assert.ok(E.validate(s));
 const bad=structuredClone(s);bad.visits.history[0].action=0;assert.ok(!E.validate(bad));
});
test('les portraits vieillissent, le successeur ne récupère pas les affinités',()=>{
 let s=until(visit(create()),1896);
 const t=local(s)[0],next=local(step(s))[0];
 assert.equal(next.name,t.name);assert.equal(next.age,t.age+1);
 assert.notEqual(portraitFor(t,1896).src,portraitFor(next,1897).src);
 s=talk(s);s=until(s,1922);
 assert.equal(local(s).length,0);
 assert.throws(()=>talk(s,t.id));
 assert.equal(relationRecordText(s,s.relations.entries[0]).target,t.name);
 assert.equal(residentAt(s,'bread',1922).age,25);
 const n=visit(s,'bread',0);assert.notEqual(local(n)[0].id,t.id);
 assert.equal(local(n)[0].score,35);
 assert.deepEqual(local(restore(n)),local(n));
});
test('même personne pour deux générations, liens individuels',()=>{
 let s=until(create('village'),1907);
 const i=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner'&&E.available(s,c));
 s=until(E.choose(s,1907,i),1921);
 s=visit(s,'water');const parent=local(s)[0];
 s=E.switchPerson(s,E.childrenOf(s).find(p=>E.canPlay(s,p)).id);
 assert.equal(local(s).length,0);
 s=visit(s,'water',0);
 assert.equal(local(s)[0].id,parent.id);assert.equal(local(s)[0].score,35);
 assert.equal(local(E.switchPerson(s,'p0'))[0].score,40);
 assert.ok(E.validate(s));
});
test('une visite annulée ne crée aucun habitant et une sauvegarde antérieure reste jouable',()=>{
 const s=until(create(),1890);
 assert.ok(E.validate(restore(s)));assert.equal(local(s).length,0);
 const t=planVisit(s,1890,s.actorId,'bread',1);
 const bad=structuredClone(t);bad.visits.history=[{year:1888,actorId:'p0',id:'unknown',action:1}];
 assert.ok(!E.validate(bad));
 assert.equal(local(step(planVisit(t,1890,t.actorId,null))).length,0);
 assert.equal(local(restore(step(t)))[0].name,residentAt(s,'bread',1890).name);
});
