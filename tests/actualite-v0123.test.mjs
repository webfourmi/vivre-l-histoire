import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {news} from '../docs/content.mjs';
import {scenes} from '../docs/actualite-data.mjs';
import {actuality,planActuality,actualityRecord} from '../docs/actualite.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
import {lastYearHighlights} from '../docs/carnet.mjs';
const index=s=>E.currentEvent(s).choices.findIndex(c=>E.available(s,c));
const turn=s=>E.choose(s,s.year,index(s));
test('62 faits historiques sourcés, 124 situations locales et 124 réponses distinctes',()=>{
 const years=Array.from({length:62},(_,i)=>1884+i);
 assert.deepEqual(Object.keys(news).map(Number),years);assert.deepEqual(Object.keys(scenes).map(Number),years);
 assert.equal(new Set(years.map(y=>news[y].title)).size,62);
 for(const y of years){const n=news[y],s=scenes[y];assert.match(n.url,/^https:\/\//);assert.ok(n.text);assert.notEqual(s.paris,s.village);assert.equal(s.options.length,2);assert.notEqual(s.options[0].label,s.options[1].label);
 for(const o of s.options){assert.ok(o.reply);assert.ok(Object.entries(o.delta).every(([k,v])=>['liens','savoir','habilete','bienetre'].includes(k)&&v===2));}}
});
test('les deux régions parcourent toutes les années, avec et sans réponse',()=>{
 for(const region of ['paris','village']){
  let s=E.create('Louise','f',region,'aise');
  for(let y=1884;y<=1945;y++){
   if(s.ended)s=E.continue1940(s);
   assert.equal(s.year,y);const a=actuality(s);assert.equal(a.scene,scenes[y][region]);assert.equal(a.options.length,3);
   const id=y%3===0?null:y%3===1?'1':'2';
   if(id)s=planActuality(s,y,s.actorId,id);
   const old=structuredClone(s),i=index(s),preview=annualPlan(s,i);
   assert.deepEqual(s,old);
   if(id)assert.equal(preview.rows.find(r=>r.category==='Actualité').cancelled,undefined);
   s=turn(s);assert.ok(E.validate(s),region+' '+y);assert.equal(s.actualite.history.length,y-1883);
   const row=s.actualite.history.at(-1);assert.equal(row.choiceId,id??'observe');
   assert.equal(s.journal.at(-1).echoes.filter(e=>e.startsWith('Actualité · ')).length,1);
   assert.ok(s.journal.at(-1).echoes.includes(actualityRecord(s,row).echo));
   assert.equal(lastYearHighlights(s).items[0].type,'Actualité');
   assert.deepEqual(E.migrate(JSON.parse(JSON.stringify(s))),s);
  }
  assert.ok(s.ended);assert.equal(actuality(s),null);
 }
});
test('ancienne sauvegarde, remplacement, annulation et garde-fous sans retroactivité',()=>{
 let s=E.create('Louise','f','village','modeste');
 for(let y=1884;y<1900;y++)s=turn(s);
 delete s.actualite;for(const j of s.journal)j.echoes=j.echoes.filter(e=>!e.startsWith('Actualité · '));
 assert.ok(E.validate(s));assert.equal(E.migrate(s),s);const before=structuredClone(s);
 assert.throws(()=>planActuality(s,1899,'p0','1'));assert.throws(()=>planActuality(s,1900,'p0','bogus'));assert.throws(()=>planActuality(s,1900,'p1','1'));
 let next=planActuality(s,1900,'p0','1');assert.deepEqual(s,before);
 next=planActuality(next,1900,'p0','2');assert.equal(next.actualite.plan.choiceId,'2');assert.ok(E.validate(next));
 next=planActuality(next,1900,'p0',null);assert.equal(next.actualite.plan,null);
 const passive=turn(next);assert.equal(passive.actualite.from,1900);assert.equal(passive.actualite.history.length,1);assert.equal(passive.actualite.history[0].choiceId,'observe');assert.deepEqual(passive.journal.slice(0,16),before.journal);
 const malformed=structuredClone(passive);malformed.actualite.history[0].choiceId='3';assert.equal(E.validate(malformed),false);
 const mismatch=structuredClone(passive);mismatch.actualite.history[0].choiceId='1';assert.equal(E.validate(mismatch),false);
});
test('un effet personnel au moment de la clôture, sans effet monétaire ni double gain',()=>{
 const s=E.create('Louise','f','paris','aise'),i=index(s);
 const base=E.choose(s,s.year,i),plan=planActuality(s,1884,'p0','1');
 assert.deepEqual(plan.stats,s.stats);
 const effect=E.choose(plan,plan.year,i);
 assert.equal(effect.stats.savoir,base.stats.savoir+2);assert.equal(effect.stats.reserve,base.stats.reserve);
 assert.equal(effect.actualite.plan,null);assert.throws(()=>E.choose(effect,1884,i));
});
