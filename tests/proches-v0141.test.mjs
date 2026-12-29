import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableCircle,circleDraw,commemorate,rites,remembered,dated} from '../docs/proches.mjs';
import {setRiskMode,riskEvent,historicalMortality} from '../docs/aleas.mjs';
import {enableLineage,parentsView,wardCare} from '../docs/lignees.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {enableBalance} from '../docs/equilibre.mjs';
import {forecast} from '../docs/foyer.mjs';
import {planVisit} from '../docs/quartier.mjs';
import {residentAt} from '../docs/habitants.mjs';
import {relationTargets,resolveRelation,relationRecordText} from '../docs/relations.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
function start(){
 let s=E.create('Louise','f','paris','aise');
 s.sideStory.seed=s.relations.seed='vie-test';
 return enableCircle(setRiskMode(enableLineage(enableBalance(activateTreasury(s))),'gentle'));
}
const choice=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction);
function step(s){
 const n=E.choose(s,s.year,choice(s));
 assert.ok(E.validate(n),'sauvegarde '+n.year);
 return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
function draw(s,id){
 const n=setRiskMode(s,'historical');
 for(let i=0;i<20000;i++){
  n.risks.seed='test-'+i;
  if(circleDraw(n)?.id===id&&riskEvent(n)?.kind!=='fatal')return n;
 }
 throw Error(id);
}
test('tables étendues, protection sans décès aléatoire et migration prospective',()=>{
 assert.equal(historicalMortality(1918,'m',65).quotient,.246732);
 assert.equal(historicalMortality(1918,'f',65).quotient,.199654);
 for(let y=1884;y<=1945;y++)for(const sex of ['f','m'])for(let a=0;a<=92;a++)assert.ok(historicalMortality(y,sex,a).probability>0);
 let s=until(start(),1919);assert.deepEqual(s.circle.events,[]);
 delete s.circle;assert.ok(E.validate(s));const n=enableCircle(s);
 assert.equal(n.circle.from,1919);assert.deepEqual(n.journal,s.journal);assert.ok(E.validate(n));
 const f=step(draw(n,'p2'));assert.equal(f.family[1].deathYear,1919);
 assert.equal(dated(f,f.family[1]).birthYear,1884-f.lineage.parents[1].age);
});
test('décès parental, salaire arrêté, hommage unique et souvenir conservé à l’import',()=>{
 const s=draw(start(),'p1'),raw=JSON.stringify(s);
 annualPlan(s,choice(s));assert.equal(JSON.stringify(s),raw);
 const n=step(s);assert.equal(n.family[0].deathYear,1884);
 assert.equal(parentsView(n).length,1);assert.equal(forecast(n).budget.incomes.length,1);
 assert.ok(n.objects.some(o=>o.id==='memoire-p1'));assert.equal(n.successions.length,1);
 const option=rites(n)[1],b=commemorate(n,n.year,n.actorId,option.id);
 assert.equal(n.treasury.cash-b.treasury.cash,option.cost);
 assert.throws(()=>commemorate(b,b.year,b.actorId,'simple'));
 const c=E.importRun([],JSON.stringify(b))[0];assert.deepEqual(c.circle,b.circle);
 assert.deepEqual(circleDraw(c),circleDraw(b));
 c.circle.events[0].rite.cost++;assert.ok(!E.validate(c));
 const d=structuredClone(n);d.circle.events=[];assert.ok(!E.validate(d));
});
test('double deuil pendant l’enfance, prise en charge jusqu’à 18 ans',()=>{
 const n=step(draw(step(draw(start(),'p1')),'p2'));
 assert.equal(wardCare(n).length,1);assert.equal(parentsView(n).length,0);
 assert.equal(forecast(n).budget.spent,0);
 const b=commemorate(n,n.year,n.actorId,'simple');assert.equal(b.treasury.cash,n.treasury.cash);
 const adult=until(setRiskMode(b,'gentle'),1902);
 assert.equal(wardCare(adult).length,0);assert.ok(forecast(adult).budget.spent>0);
});
test('renouvellement du quartier sans réattribuer les liens, le portrait et le journal',()=>{
 let s=step(planVisit(until(start(),1890),1890,'p0','bread',1));
 const q=residentAt(s,'bread',1891);
 s=resolveRelation(s,1891,'p0',q.id,'news');
 const n=step(draw(s,q.id)),replacement=residentAt(n,'bread',1892);
 assert.notEqual(replacement.id,q.id);assert.equal(remembered(n,n.circle.events[0]).name,q.name);
 assert.equal(relationRecordText(n,n.relations.entries[0]).target,q.name);
 assert.ok(!relationTargets(n).some(t=>t.id===q.id||t.id===replacement.id));
 const b=step(planVisit(setRiskMode(n,'gentle'),1892,'p0','bread',0));
 assert.ok(relationTargets(b).some(t=>t.id===replacement.id&&t.visits.length===1));
 assert.ok(E.validate(E.importRun([],JSON.stringify(b))[0]));
});
test('un ami disparu ne peut plus être sollicité, un lien fort accentue le deuil',()=>{
 const s=draw(until(start(),1896),'npc:friend');
 const n=step(s),q=step(resolveRelation(s,s.year,'p0','npc:friend','trust'));
 assert.ok(!relationTargets(n).some(t=>t.id==='npc:friend'));
 assert.ok(q.stats.bienetre<n.stats.bienetre);assert.throws(()=>resolveRelation(n,n.year,'p0','npc:friend','news'));
});
