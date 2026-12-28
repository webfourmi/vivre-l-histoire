import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {relationTargets,resolveRelation,relationRecordText,localStanding,localOptions} from '../docs/relations.mjs';
import {planVisit} from '../docs/quartier.mjs';
const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const visit=(s,place)=>step(planVisit(s,s.year,s.actorId,place,1));
const target=(s,place='bread')=>relationTargets(s).find(t=>t.place===place);
const play=(s,id,place)=>resolveRelation(s,s.year,s.actorId,target(s,place).id,id);
function base(){
 const s=visit(until(E.create('Louise','f','paris','aise'),1890),'bread');
 E.activePerson(s).stats.energie=s.stats.energie=55;return s;
}
test('entraide immédiate, sans double action, récupération et délai',()=>{
 const s=base(),copy=structuredClone(s);
 assert.equal(localStanding(s),50);assert.throws(()=>play(s,'ask'));
 const n=play(s,'offer');assert.deepEqual(s,copy);assert.equal(n.stats.energie,52);
 assert.equal(E.activePerson(n).stats.energie,52);assert.equal(n.year,s.year);
 assert.equal(localStanding(n),55);assert.equal(target(n).score,52);
 assert.equal(relationRecordText(n,n.relations.entries[0]).label,'Plier les sacs à pain');
 assert.throws(()=>play(n,'offer'));
 const y=step(n),a=play(y,'ask');
 assert.equal(a.stats.energie,y.stats.energie+6);
 assert.equal(target(a).score,48);assert.throws(()=>play(step(a),'ask'));
 assert.ok(E.validate(a));
 const copy2=E.importBackup([],JSON.stringify(E.exportBackup([a])))[0];
 assert.equal(localStanding(copy2),55);assert.deepEqual(target(copy2),target(a));
});
test('rivalité, réconciliation et évolution de la réputation locale',()=>{
 const s=base();assert.throws(()=>play(s,'peace'));
 const n=step(play(s,'dispute'));
 assert.equal(target(n).score,18);assert.equal(localStanding(n),42);
 assert.throws(()=>play(n,'offer'));assert.throws(()=>play(n,'ask'));
 const p=play(n,'peace');assert.equal(localStanding(p),45);assert.equal(target(p).score,38);
 assert.ok(E.validate(p));assert.throws(()=>play(step(p),'peace'));
});
test('la réputation facilite une demande auprès d’un autre habitant',()=>{
 let s=base();s=visit(play(s,'offer'),'market');s=visit(play(s,'offer'),'market');
 assert.equal(localStanding(s),60);assert.equal(target(s,'market').score,50);
 assert.ok(E.validate(play(s,'ask','market')));
 const bad=play(s,'ask','market');bad.relations.entries.at(-1).energyAfter++;
 assert.ok(!E.validate(bad));
});
test('énergie insuffisante, plafonds et contacts non admissibles',()=>{
 const s=base();s.stats.energie=E.activePerson(s).stats.energie=2;
 assert.throws(()=>play(s,'offer'));
 assert.ok(localOptions(s,target(s)).find(a=>a.id==='offer').reason);
 assert.throws(()=>resolveRelation(s,s.year,s.actorId,'p1','offer'));
 assert.throws(()=>resolveRelation(s,s.year,s.actorId,'npc:friend','dispute'));
 const a=step(play(base(),'offer'));a.stats.energie=E.activePerson(a).stats.energie=99;
 assert.equal(play(a,'ask').stats.energie,100);
});
test('la réputation et les services restent personnels après un changement de génération',()=>{
 const s=until(play(base(),'offer'),1921);
 const child=E.childrenOf(s).find(p=>E.canPlay(s,p));
 const n=E.switchPerson(s,child.id);
 assert.equal(localStanding(n),50);assert.equal(localStanding(n,'p0'),55);
 assert.ok(E.validate(n));
});

test('une action familiale et une aide dans le quartier la même année',()=>{
 let s=base();s.stats.liens=E.activePerson(s).stats.liens=40;
 s=resolveRelation(s,s.year,s.actorId,'p1','news');s=play(s,'offer');
 assert.equal(s.relations.entries.length,2);assert.equal(localStanding(s),55);assert.ok(E.validate(s));
});
