import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {relationTargets as targets,relationActions as actions,relationAvailable as allowed,resolveRelation as resolve,relationRecordText as words,affinityLabel,relationQuota,coupleActions} from '../docs/relations.mjs';
const go=(s,prefer=[])=>{const choices=E.currentEvent(s).choices;const preferred=choices.findIndex(c=>prefer.includes(c.familyAction)&&E.available(s,c));return E.choose(s,s.year,preferred>=0?preferred:choices.findIndex(c=>E.available(s,c)))};
function at(year,prefer=[]){let s=E.create('Louise','f','paris','aise');s.relations.seed='relations-test';while(s.year<year)s=go(s,prefer);return s}
const play=(s,id,action)=>resolve(s,s.year,s.actorId,id,action);
const target=(s,id)=>targets(s).find(t=>t.id===id);
test('age gates, stable generated names and older snapshots remain unchanged',()=>{
 let s=at(1889);assert.equal(targets(s).length,2);assert.throws(()=>play(s,'p1','news'));
 s=go(s);assert.equal(targets(s).filter(t=>!t.family).length,1);const friend=target(s,'npc:friend');assert.ok(friend.name);
 const copy=E.importRun([],JSON.stringify(s))[0];assert.equal(target(copy,'npc:friend').name,friend.name);
 while(s.year<1898)s=go(s);assert.equal(targets(s).filter(t=>!t.family).length,2);
 while(s.year<1905)s=go(s);assert.equal(targets(s).filter(t=>!t.family).length,3);assert.equal(target(s,'npc:friend').name,friend.name);
 delete s.relations;const old=JSON.stringify(s);const view=targets(s);assert.equal(JSON.stringify(E.migrate(s)),old);assert.equal(JSON.stringify(s),old);
 const n=play(s,'npc:friend','news');assert.ok(E.validate(n));assert.equal(target(n,'npc:friend').name,view.find(t=>t.id==='npc:friend').name);
});
test('one choice per group at low level; no calendar, statistics, annual journal, or episode changes',()=>{
 const s=at(1905);s.stats.liens=E.activePerson(s).stats.liens=40;const before=structuredClone(s),n=play(s,'p1','trust');
 assert.deepEqual(s,before);assert.equal(n.year,s.year);assert.deepEqual(n.stats,s.stats);assert.deepEqual(n.journal,s.journal);assert.deepEqual(n.sideStory,s.sideStory);
 assert.equal(target(n,'p1').score,72);assert.equal(target(n,'p2').score,60);assert.ok(E.validate(n));assert.throws(()=>play(n,'p2','news'));const both=play(n,'npc:friend','news');assert.equal(both.relations.entries.length,2);assert.ok(E.validate(both));assert.throws(()=>play(both,'npc:neighbor','news'));
 assert.throws(()=>resolve(s,s.year+1,s.actorId,'p1','news'));assert.throws(()=>resolve(s,s.year,'p2','p1','news'));assert.throws(()=>play(s,'p999','news'));assert.throws(()=>play(s,'p1','invalide'));
 assert.equal(allowed(s,target(s,'npc:acquaintance'),actions[1]),false);assert.throws(()=>play(s,'npc:acquaintance','trust'));
 assert.ok(words(n,n.relations.entries[0]).target);
});
test('friendship, distance and rivalry evolve and slow contact drift; family stable',()=>{
 let s=at(1905);s=play(s,'npc:friend','trust');assert.equal(target(s,'npc:friend').score,57);
 for(let i=0;i<4;i++)s=go(s);assert.equal(target(s,'npc:friend').score,54);
 s=play(s,'npc:friend','distance');s=go(s);s=play(s,'npc:friend','distance');s=go(s);s=play(s,'npc:friend','distance');
 assert.equal(target(s,'npc:friend').score,6);assert.equal(affinityLabel(6),'Rivalité');
 while(s.year<1920)s=go(s);assert.ok(target(s,'npc:friend').score>6);assert.equal(target(s,'p1').score,60);assert.ok(E.validate(s));
});
test('family bond reciprocal, household-wide annual lock, new generation has separate acquaintances',()=>{
 let s=at(1918,['partner','child']);const child=s.family.find(p=>p.role==='Enfant'&&E.canPlay(s,p));assert.ok(child);
 s=play(s,child.id,'trust');assert.equal(target(s,child.id).score,72);
 let n=E.switchPerson(s,child.id);assert.equal(target(n,'p0').score,72);assert.throws(()=>play(n,'p0','news'));
 n=go(n);n=play(n,'p0','distance');assert.equal(target(n,'p0').score,56);assert.equal(target(E.switchPerson(n,'p0'),child.id).score,56);
 assert.notEqual(target(n,'npc:friend').key,target(E.switchPerson(n,'p0'),'npc:friend').key);
 assert.ok(E.validate(n));assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([n])))[0].relations,n.relations);
});
test('deceased partner retained as memory but cannot interact; past log stays valid',()=>{
 let s=at(1933,['partner','child']);const spouse=E.partnerOf(s);assert.ok(spouse);
 s=play(s,spouse.id,'news');const old=s.relations.entries[0];
 const widow=E.currentEvent(s).choices.findIndex(c=>c.familyAction==='widow'&&E.available(s,c));assert.ok(widow>=0);s=E.choose(s,s.year,widow);
 assert.ok(target(s,spouse.id).dead);assert.equal(target(s,spouse.id).score,old.after);assert.throws(()=>play(s,spouse.id,'news'));assert.ok(E.validate(s));assert.equal(words(s,old).target,spouse.name);
});
test('save validation replays each action and rejects invalid data',()=>{
 const s=play(at(1905),'p1','trust');
 for(const corrupt of [x=>x.relations.entries.push(structuredClone(x.relations.entries[0])),x=>x.relations.entries[0].year=1940,x=>x.relations.entries[0].year=1885,x=>x.relations.entries[0].actorId='p1',x=>x.relations.entries[0].targetId='p0',x=>x.relations.entries[0].before=99,x=>x.relations.entries[0].after=99,x=>x.relations.entries[0].actionId='bad',x=>x.relations.seed='']){
  const n=structuredClone(s);corrupt(n);assert.equal(E.validate(n),false);assert.throws(()=>E.migrate(n))
 }
});
test('16 full trajectories: bounded affinity, preserved 56 annual turns, no action after ending',()=>{
 for(let i=0;i<16;i++){let s=E.create('Camille',i%2?'f':'m',i%3?'village':'paris','modeste');s.relations.seed='life-'+i;
 while(!s.ended){const target=targets(s).filter(t=>!t.dead).at(-1);if(s.age>=6&&target){const a=actions[(s.year+i)%actions.length];if(allowed(s,target,a))s=play(s,target.id,a.id);assert.ok(E.validate(s))}
  s=go(s,i%2?['partner','child']:[]);assert.ok(E.validate(s))
 }
 assert.equal(s.journal.length,56);assert.ok(s.relations.entries.length>20);assert.ok(s.relations.entries.every(e=>e.after>=0&&e.after<=100));assert.throws(()=>play(s,'p1','news'));
 }
});

test('quotas 1/2/3 fixed for the year, legacy migration and duplicate pair rejection',()=>{
 for(const level of [59,60,79,80,100]){
  let s=at(1918,['partner','child']);s.stats.liens=E.activePerson(s).stats.liens=level;
  const n=level>=80?3:level>=60?2:1;
  assert.equal(relationQuota(s).limit,n);
  const relatives=targets(s).filter(t=>t.family&&!t.dead).slice(0,n);
  for(const t of relatives)s=play(s,t.id,'news');
  for(const t of targets(s).filter(t=>!t.family).slice(0,n))s=play(s,t.id,'news');
  assert.equal(relationQuota(s).localLeft,0);
  assert.equal(relationQuota(s).familyLeft,0);assert.ok(E.validate(s));
  const child=E.childrenOf(s).find(c=>E.canPlay(s,c));if(child)assert.equal(relationQuota(E.switchPerson(s,child.id)).limit,n);
  const bad=structuredClone(s);bad.relations.entries.at(-1).quotaLevel=level===100?99:level+1;assert.equal(E.validate(bad),false);
 }
 let legacy=play(at(1905),'p1','news');delete legacy.relations.multiFrom;delete legacy.relations.entries[0].quotaLevel;
 assert.ok(E.validate(legacy));legacy=E.migrate(legacy);legacy=play(legacy,'npc:friend','news');assert.ok(E.validate(legacy));
 assert.equal(legacy.relations.entries[0].quotaLevel,undefined);
});
test('couple-specific exchanges and another group in the same year',()=>{
 let s=at(1918,['partner','child']);const spouse=E.partnerOf(s);assert.ok(spouse);
 assert.throws(()=>play(s,'p1','couple-time'));
 const before=target(s,spouse.id).score;s=play(s,spouse.id,coupleActions[0].id);
 assert.equal(target(s,spouse.id).score,Math.min(100,before+10));assert.throws(()=>play(s,spouse.id,'couple-project'));
 s=play(s,'npc:friend','news');assert.ok(E.validate(s));
});
