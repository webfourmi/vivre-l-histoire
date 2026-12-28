import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {historicalMortality,riskEvent,setRiskMode,riskMembers,riskProfile} from '../docs/aleas.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {lastYearHighlights} from '../docs/carnet.mjs';
import {historicalFace,historicalPalette} from '../docs/portraits-historiques.mjs';
import {portraitFor} from '../docs/portraits.mjs';
import {residentAt} from '../docs/habitants.mjs';
const first=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!['death','widow'].includes(c.familyAction));
function familyUntil(year){
 let s=E.create('Louise','f','paris','aise');
 while(s.year<year){
  let i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&['partner','child','expand'].includes(c.familyAction));
  s=E.choose(s,s.year,i<0?first(s):i);
 }
 return s;
}
function drawKind(state,predicate,mode='historical'){
 let s=setRiskMode(state,mode);
 for(let i=0;i<10000;i++){s.risks.seed='test-seed-'+i;const r=riskEvent(s);if(r&&predicate(r))return s;}
 throw Error('Tirage ciblé introuvable');
}
test('tables INED annuelles 1884–1945, deux sexes, groupes et conversion',()=>{
 for(let y=1884;y<=1945;y++)for(const sex of ['f','m'])for(let a=0;a<=y-1884;a++){
  const data=historicalMortality(y,sex,a);
  assert.ok(data.probability>0&&data.probability<1);
 }
 assert.equal(historicalMortality(1884,'m',0).quotient,.190705);
 assert.equal(historicalMortality(1884,'f',0).quotient,.162533);
 assert.equal(historicalMortality(1913,'m',20).quotient,.033260);
 assert.equal(historicalMortality(1914,'m',20).quotient,.317969);
 assert.equal(historicalMortality(1918,'f',25).quotient,.070188);
 assert.equal(historicalMortality(1945,'m',60).quotient,.144187);
 assert.equal(historicalMortality(1900,'f',1).years,4);
 assert.ok(Math.abs(historicalMortality(1913,'m',20).probability-(1-(1-.033260)**.2))<1e-12);
 assert.equal(historicalMortality(1883,'m',0),null);
});
test('activation prospective, mode sans décès et prévision sans surprise',()=>{
 const s=E.create('Louise','f','paris','aise');
 const raw=JSON.stringify(s),r=drawKind(s,x=>x.severity!=='fatal','gentle');
 const event=riskEvent(r),prev=annualPlan(r,first(r));
 const next=E.choose(r,r.year,first(r));
 assert.equal(JSON.stringify(s),raw);assert.equal(r.risks.history.length,0);
 assert.equal(next.risks.history.length,1);assert.deepEqual(next.risks.history[0],event);
 assert.ok(E.validate(next));assert.ok(next.stats.sante<=s.stats.sante+10);
 assert.notDeepEqual(next.journal.at(-1).changes,prev.changes);
 assert.equal(next.stats.reserve,prev.balance);
 assert.ok(lastYearHighlights(next).items.some(x=>x.type==='Aléa'));
 const restored=E.importRun([],JSON.stringify(r))[0];assert.deepEqual(riskEvent(restored),event);
 assert.equal(next.family.filter(p=>p.deathYear!==null).length,0);
});
test('fondateur protégé si aucun héritier jouable, pas de décès des parents d’âge inconnu',()=>{
 const s=drawKind(E.create('Louise','f','paris','aise'),r=>r.kind==='protected');
 assert.deepEqual(riskMembers(s).map(p=>p.id),['p0']);
 assert.equal(riskProfile(s,E.activePerson(s)).gameDeath,0);
 const next=E.choose(s,s.year,first(s));
 assert.ok(E.validate(next));assert.equal(E.activePerson(next).deathYear,null);
 assert.equal(next.risks.history[0].kind,'protected');
});
test('décès d’un enfant, sauvegarde et patrimoine laissés en attente',()=>{
 const family=familyUntil(1910);
 const child=E.childrenOf(family).find(c=>c.birthYear<=1910);assert.ok(child);
 const s=drawKind(family,r=>r.kind==='fatal'&&r.personId===child.id);
 const next=E.choose(s,s.year,first(s));
 assert.ok(E.validate(next));assert.equal(next.family.find(p=>p.id===child.id).deathYear,s.year);
 assert.equal(next.successions.find(r=>r.personId===child.id).status,'pending');
 assert.equal(next.actorId,s.actorId);
 const bad=structuredClone(next);bad.risks.history=[];assert.equal(E.validate(bad),false);
});
test('décès du personnage et transmission de la narration au proche jouable, sans héritage inventé',()=>{
 const family=familyUntil(1920);
 assert.ok(E.successorCandidates(family).length);
 const s=drawKind(family,r=>r.kind==='fatal'&&r.personId===family.actorId);
 const next=E.choose(s,s.year,first(s));
 assert.notEqual(next.actorId,s.actorId);
 assert.equal(next.successions.find(r=>r.personId===s.actorId).successorId,next.actorId);
 assert.equal(next.successions.find(r=>r.personId===s.actorId).status,'pending');
 assert.ok(E.validate(next));assert.ok(E.validate(E.importRun([],JSON.stringify(next))[0]));
});
test('portrait contextuel stable, palette élargie, identité et nom inchangés à travers le temps',()=>{
 const count=(region,year)=>Array.from({length:500},(_,i)=>historicalFace(region,year,'portrait-'+i)).filter(f=>f===1).length;
 assert.ok(count('village',1884)<count('paris',1925));
 assert.ok(count('paris',1884)<count('paris',1925));
 assert.equal(new Set(historicalPalette('paris',1884,'a')).size>=4,true);
 const s=E.create('Louise','f','village','aise'),a=residentAt(s,'bread',1890),b=residentAt(s,'bread',1900);
 assert.equal(a.name,b.name);assert.equal(a.face,b.face);
 assert.equal(portraitFor(a,1890).series,portraitFor(b,1900).series);
});
