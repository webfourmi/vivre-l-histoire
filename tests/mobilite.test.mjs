import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {planHousing,housing} from '../docs/logement.mjs';
import {planHome,forecast} from '../docs/foyer.mjs';
import {livingStandard,movingCosts} from '../docs/mobilite.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {enroll} from '../docs/metiers.mjs';
const create=(r='paris',w='modeste')=>E.create('Louise','f',r,w);
const move=(s,id)=>planHousing(s,s.year,id);
const pick=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
const step=s=>E.choose(s,s.year,pick(s));
const until=(s,y)=>{while(s.year<y)s=step(s);return s};
const reload=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const offered=(s,id)=>leisure(s).offers.some(x=>x.id===id);
test('déménagement, projection, annulation et budget indexé du prochain exercice',()=>{
 let s=until(activateEconomy(create()),1920);s.stats.reserve=90;
 s=planHome(s,1920,s.actorId,'budget',s.actorId,'half');
 const h=housing(s),before=structuredClone(s),n=move(s,'comfort');
 assert.deepEqual(s,before);
 assert.equal(housing(move(n,null)).sector.id,'origin');
 const costs=movingCosts(s,h,housing(n).plan),projection=annualPlan(n,pick(n));
 assert.equal(projection.budget.bills.logement,forecast(s).budget.bills.logement);
 const t=step(reload(n));assert.ok(E.validate(t));
 assert.equal(t.stats.reserve,step(s).stats.reserve-24);
 assert.equal(housing(t).rooms,2);assert.equal(t.wealth,'modeste');
 assert.equal(forecast(t).budget.bills.logement,costs.after);
 assert.equal(costs.change,costs.after-costs.before);
 assert.equal(projection.balance,t.stats.reserve);
});
test('retours répétés sans cumul de pièces ou de loyers et conservation des équipements',()=>{
 for(const r of ['paris','village'])for(const w of ['modeste','aise']){
  let s=create(r,w);s.stats.reserve=100;
  s=step(move(s,'move'));const start=housing(s);
  for(let i=0;i<4;i++)for(const dest of ['comfort','economy','origin']){
   s.stats.reserve=95;s=step(move(s,dest));assert.ok(E.validate(s));
   assert.throws(()=>move(s,dest));
  }
  const end=housing(reload(s));assert.equal(start.rooms,end.rooms);
  assert.equal(start.bill,end.bill);assert.deepEqual(start.items,end.items);
  s.stats.reserve=100;s=step(move(s,'own'));
  assert.throws(()=>move(s,'economy'));assert.throws(()=>move(s,'comfort'));
 }
});
test('un service du secteur reste accessible pendant le départ, puis change à la rentrée',()=>{
 const s=create();s.stats.reserve=100;const n=move(s,'comfort');
 assert.equal(offered(n,'salon'),false);
 const t=step(n);assert.ok(offered(t,'salon'));
 const u=step(move(planLeisure(t,t.year,t.actorId,'salon'),'economy'));
 assert.equal(u.leisure.history.at(-1).id,'salon');assert.ok(offered(u,'sharedTools'));
 assert.ok(!offered(u,'salon'));assert.ok(E.validate(reload(u)));
 u.dwelling.history[0].id='economy';assert.ok(!E.validate(u));
});
test('la situation peut monter et descendre sans réécrire les origines',()=>{
 let s=until(create(),1898);s=enroll(s,1898,s.actorId,'vente');
 s=until(s,1906);
 const m=livingStandard(s);assert.equal(m.origin,'Modeste');assert.equal(m.rows.length,3);
 assert.ok(m.rows.every(x=>x.estimated));assert.notEqual(m.current,'Modeste');
 const n=until(create('village','aise'),1904);
 const p=step(planHome(n,n.year,n.actorId,'budget',n.actorId,'all'));
 assert.equal(livingStandard(p).current,'Fragile');assert.equal(p.wealth,'aise');
 assert.deepEqual(livingStandard(p),livingStandard(reload(p)));
});
test('fonds insuffisants à la confirmation, logement initial conservé',()=>{
 const s=create();s.stats.reserve=24;
 const i=E.currentEvent(s).choices.findIndex(c=>c.delta.reserve<0&&E.available(s,c));
 const n=E.choose(move(s,'comfort'),1884,i);
 assert.equal(housing(n).sector.id,'origin');assert.equal(n.stats.reserve,E.choose(s,1884,i).stats.reserve);
 assert.ok(annualPlan(move(s,'comfort'),i).rows[0].cancelled);
});
