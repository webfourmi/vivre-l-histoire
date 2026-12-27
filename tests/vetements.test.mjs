import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {wardrobe,planClothes} from '../docs/vetements.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {enroll} from '../docs/metiers.mjs';
import {planOrder} from '../docs/commerces.mjs';
const create=()=>E.create('Louise','f','paris','aise');
function step(s,want){
 const opts=E.currentEvent(s).choices;
 const i=opts.findIndex(c=>c.familyAction===want&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?opts.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'année '+s.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const offer=(s,id,target=s.actorId)=>wardrobe(s).offers.find(o=>o.id===id&&o.target===target);
const plan=(s,id,target)=>planClothes(s,s.year,s.actorId,offer(s,id,target));
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
test('ancienne partie, préparation remplaçable, annulation et règlement unique',()=>{
 const s=create(),before=structuredClone(s);
 assert.equal(wardrobe(s).items.length,1);assert.deepEqual(s,before);
 const p=plan(s,'make');assert.equal(p.stats.reserve,s.stats.reserve);
 assert.equal(plan(p,'sunday').clothes.plan.id,'sunday');
 assert.equal(planClothes(p,p.year,p.actorId,null).clothes.plan,null);
 assert.throws(()=>planClothes(p,1885,p.actorId,offer(s,'make')));
 const n=step(restore(p));assert.equal(n.stats.reserve,step(s).stats.reserve-5);
 assert.equal(wardrobe(n).items.length,2);assert.equal(step(n).clothes.history.length,1);
 assert.equal(annualPlan(p,0).rows[0].cancelled,false);
 const t=structuredClone(p);t.stats.reserve=10;
 assert.equal(annualPlan(t,1).rows[0].cancelled,true);
 const failed=E.choose(t,t.year,1);assert.equal(failed.clothes.history.length,0);assert.equal(failed.stats.reserve,0);
});
test('usure et reprise gratuite, historique falsifié refusé',()=>{
 const s=until(create(),1887);assert.ok(offer(s,'mend'));
 const n=step(plan(s,'mend'));assert.equal(offer(n,'mend'),undefined);
 const p=structuredClone(n);p.clothes.history[0].cost=3;assert.ok(!E.validate(p));
 n.clothes.history[0].piece='inconnue';assert.ok(!E.validate(n));
});
test('transmission entre enfants, une seule pièce et propriétaires persistants',()=>{
 let s=step(step(until(create(),1907),'partner'),'child');
 const a=s.family.at(-1).id;
 s=step(s);s=step(s,'expand');const b=s.family.at(-1).id;assert.notEqual(a,b);
 s.stats.reserve=50;s=step(plan(s,'make',a));
 const o=offer(s,'pass',b);assert.ok(o);assert.equal(offer(s,'pass',a),undefined);
 s=restore(step(plan(s,'pass',b)));const items=wardrobe(s).items.filter(x=>x.id===o.piece);
 assert.equal(items.length,1);assert.equal(items[0].owner,b);assert.equal(offer(s,'pass',a),undefined);
 s.clothes.history.at(-1).target=a;assert.ok(!E.validate(s));
});
test('machine à coudre, formation, restrictions et fin de récit',()=>{
 let s=create();const p=planOrder(s,1884,'p0','sewing','reserve');
 assert.equal(offer(p,'make').cost,5);s=step(p);assert.equal(offer(s,'make').cost,3);
 assert.equal(offer(s,'work'),undefined);s=until(s,1898);
 s=enroll(s,s.year,s.actorId,'vente');assert.ok(offer(s,'work'));
 s=until(s,1914);assert.equal(offer(s,'make').cost,5);
 s=E.continue1940(until(s,1940));s=step(s);assert.match(offer(s,'make').story,/récupération/);
 s=until(s,1946);assert.deepEqual(wardrobe(s).offers,[]);
});
test('une brassière trop petite se conserve et une veste usée peut être retournée à partir de 1941',()=>{
 let s=until(step(plan(create(),'make')),1887);
 assert.ok(wardrobe(s).items.find(x=>x.id==='made-1884').small);
 assert.ok(!wardrobe(s).offers.some(x=>x.id==='mend'&&x.piece==='made-1884'));
 s=until(s,1936);s.stats.reserve=100;
 s=E.continue1940(until(step(plan(s,'make')),1940));
 assert.ok(!offer(s,'reuse'));s=step(s);assert.ok(offer(s,'reuse'));
 s=restore(step(plan(s,'reuse')));assert.ok(wardrobe(s).items.some(x=>x.name==='Veste retournée'&&!x.worn));
});
