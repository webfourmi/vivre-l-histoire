import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {seasons,distribute} from '../docs/saisons.mjs';
import {expenses,planHome} from '../docs/foyer.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {planLeisure} from '../docs/loisirs.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const sum=(a,f)=>a.reduce((n,x)=>n+f(x),0);
const choice=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
const next=s=>E.choose(s,s.year,choice(s));
const until=(s,y)=>{while(s.year<y){if(s.ended)s=E.continue1940(s);s=next(s)};return s};
test('arrondis entiers, conservation exacte de tous les francs',()=>{
 for(let amount=0;amount<2000;amount++)for(const w of [[60,10,0,30],[25,25,25,25],[27,25,23,25],[30,25,20,25]]){
  const x=distribute(amount,w);assert.equal(sum(x,v=>v),amount);assert.ok(x.every(v=>Number.isInteger(v)&&v>=0));
 }
});
test('les quatre saisons reprennent les dépenses existantes, sans mutation ni double charge',()=>{
 for(const r of ['paris','village'])for(const indexed of [false,true]){
  let s=E.create('Louise','f',r,'modeste');if(indexed)s=activateEconomy(s);
  s=until(s,1910);s=planHome(s,s.year,s.actorId,'budget',s.actorId,'half');
  const before=structuredClone(s),b=annualPlan(s).budget.bills,m=seasons(s,b);
  assert.deepEqual(s,before);assert.equal(sum(m.rows,x=>x.total),b.logement+b.alimentation);
  assert.equal(sum(m.rows,x=>x.heat+x.rent),b.logement);assert.equal(sum(m.rows,x=>x.food),b.alimentation);
  assert.equal(m.rows[2].heat,0);assert.ok(m.rows[0].heat>m.rows[3].heat);
  assert.equal(m.annual+m.other,sum(Object.values(b),v=>v));assert.equal(m.active,true);
  assert.deepEqual(annualPlan(s,choice(s)).budget,next(s).home.years.at(-1).budget);
 }
});
test('les choix locaux et les restrictions changent avec la date',()=>{
 for(const r of ['paris','village']){
  let s=E.create('Louise','f',r,'modeste'),m=seasons(s);
  assert.equal(m.active,false);assert.equal(m.annual,expenses(s).logement+expenses(s).alimentation);
  assert.equal(m.rows[1].activities.some(x=>x.id==='season-sow'),r==='village');
  assert.equal(m.rows[3].activities.some(x=>x.id==='season-swap'),r==='paris');
  assert.ok(m.rows[2].activities.some(x=>x.id==='season-river'));
  s=until(s,1917);m=seasons(s);assert.ok(!m.rows[2].activities.some(x=>x.id==='season-river'));
  assert.ok(m.rows[0].menu.noon.includes('arrivages'));
  s=until(s,1943);m=seasons(s);assert.ok(m.shortage);assert.match(m.rows[0].scene,/combustible manque/);
 }
});
test('préparer deux saisons, remplacer seulement l’hiver et sauvegarder',()=>{
 let s=E.create('Louise','f','village','aise');
 s=planLeisure(s,s.year,s.actorId,'season-knit');
 s=planLeisure(s,s.year,s.actorId,'season-harvest');
 s=planLeisure(s,s.year,s.actorId,'reading');
 const loaded=E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
 assert.deepEqual(seasons(loaded).plans.map(e=>e.id),['reading','season-harvest']);
 const t=next(loaded);assert.ok(E.validate(t));assert.deepEqual(t.leisure.history.map(e=>e.id),['reading','season-harvest']);
 assert.deepEqual(t.leisure.plans,[]);
});
