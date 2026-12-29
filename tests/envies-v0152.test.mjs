import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {desires,settleDesires,validateDesires} from '../docs/envies.mjs';
import {setBudgetPolicy} from '../docs/foyer.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {planLeisure} from '../docs/loisirs.mjs';
import {planOrder,market} from '../docs/commerces.mjs';
import {housing} from '../docs/logement.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const index=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction);
const step=s=>E.choose(s,s.year,index(s));
function life(y=1890){
 let s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed='envies-0152';
 s=enableLineage(setBudgetPolicy(activateTreasury(activateEconomy(s)),'historical'));
 while(s.year<y)s=step(s);return s;
}
test('envies stables, facultatives, aucune modification à l’affichage',()=>{
 const s=life(),old=JSON.stringify(s),a=desires(s);
 assert.ok(a.wish&&a.project);assert.deepEqual(a,desires(s));assert.equal(JSON.stringify(s),old);
 const n=step(s);assert.equal(n.journal.at(-1).desires.wish.done,false);
 assert.equal(n.year,s.year+1);assert.ok(E.validate(n));
 assert.equal(desires(life(1889)),null);
});
test('activité réellement vécue, prévision exacte, aucun bonus sur simple réservation',()=>{
 let s=life(),d=desires(s),before;
 s=planLeisure(s,s.year,s.actorId,d.wish.id);
 assert.ok(desires(s).wish.planned);
 const preview=annualPlan(s,index(s));before=JSON.stringify(s);
 const n=step(s);assert.equal(JSON.stringify(s),before);
 assert.ok(n.journal.at(-1).desires.wish.done);
 assert.equal(n.stats.bienetre-s.stats.bienetre,preview.changes.bienetre);
 assert.ok(n.journal.at(-1).echoes.some(e=>e.startsWith('Envie réalisée')));
 assert.ok(E.validate(n));
 const invalid=structuredClone(n);invalid.journal.at(-1).desires.wish.done=false;assert.ok(!E.validate(invalid));
 const cancel=planLeisure(s,s.year,s.actorId,null);
 assert.equal(step(cancel).journal.at(-1).desires.wish.done,false);
});
test('projet au prix du catalogue, pas de débit de la seule suggestion',()=>{
 const s=life(),p=desires(s).project;
 assert.equal(p.kind,'object');const item=market(s).stock.find(o=>o.id===p.id);assert.equal(p.cost,item.price);
 const ordered=planOrder(s,s.year,s.actorId,p.id,'reserve');assert.ok(desires(ordered).project.planned);
 const n=step(ordered);assert.ok(n.journal.at(-1).desires.project.done);assert.ok(E.validate(n));
 const copy=E.importRun([],JSON.stringify(n))[0];assert.deepEqual(copy.journal,n.journal);
 assert.notEqual(desires(n).project?.id,p.id);
});
test('préoccupation financière ou de santé et projet de logement adaptés au foyer',()=>{
 const s=life(1905);s.stats.sante=20;assert.equal(desires(s).concern.view,'care');
 s.stats.sante=80;s.stats.energie=80;s.treasury.cash=-5;assert.equal(desires(s).concern.view,'resources');
 assert.ok(desires(s).project.cost>=0);
});
test('aucune récompense si le projet ou loisir ne figure pas dans les actions réglées',()=>{
 const s=life(),d=desires(s),fake=structuredClone(s),calls=[],echoes=[];
 fake.order={year:s.year,actorId:s.actorId,id:d.project.id,mode:'reserve'};
 const result=settleDesires(s,fake,x=>calls.push(x),echoes);
 assert.equal(result.project.done,false);assert.equal(result.wish.done,false);assert.deepEqual(calls,[]);
});
test('un projet non réalisé reste proposé et le coût suit le catalogue',()=>{
 const s=life(),project=desires(s).project,n=step(s);
 assert.equal(desires(n).project.id,project.id);
 assert.equal(desires(n).project.cost,market(n).stock.find(o=>o.id===project.id).price);
});
