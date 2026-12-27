import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {streetView,streetYears} from '../docs/rues.mjs';
import {streetSVG} from '../docs/rue-svg.mjs';
import {planHousing,housing} from '../docs/logement.mjs';
import {travel} from '../docs/transports.mjs';
import {information} from '../docs/information.mjs';
import {district,planVisit} from '../docs/quartier.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const create=region=>E.create('Louise','f',region,'aise');
const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
const until=(s,y)=>{while(s.year<y){if(s.ended)s=E.continue1940(s);s=step(s)}return s};
test('124 vues cohérentes avec les actions du jeu, sans modifier la partie',()=>{
 for(const region of ['paris','village']){
  let s=create(region);
  for(let y=1884;y<=1945;y++){
   if(s.ended)s=E.continue1940(s);
   const before=JSON.stringify(s),v=streetView(s),art=streetSVG(v);
   assert.deepEqual(v.traffic,travel(s).offers.filter(o=>o.id!=='bike').map(o=>o.id));
   assert.equal(v.media.phone,information(s).offers.some(o=>o.id==='phone'));
   assert.equal(v.power,!housing(s).projects.find(o=>o.id==='power').locked);
   assert.equal(v.metro,region==='paris'&&y>=1900);
   assert.equal(v.tram,region==='paris'&&y<1937);
   assert.equal(v.bus,y>=(region==='paris'?1906:1925));
   assert.equal(v.auto,y>=(region==='paris'?1910:1925)&&(y<1940||y===1945));
   assert.equal(art.includes('MÉTRO'),v.metro);assert.ok(art.includes('>'+y+'<'));
   assert.doesNotMatch(art,/NaN|undefined|<script|href=/);
   assert.equal(streetYears(s).at(-1)[0],v.since);
   assert.throws(()=>streetView(s,y+1));assert.equal(JSON.stringify(s),before);
   s=step(s);
  }
  assert.equal(streetView(s).year,1945);
 }
});
test('le réseau ne raccorde pas automatiquement le foyer et la vue ancienne reste fidèle',()=>{
 const s=until(create('village'),1928);s.stats.reserve=80;
 const n=planHousing(s,s.year,'power');
 assert.equal(streetView(n).networks[0].planned,true);
 assert.equal(streetView(n).networks[0].installed,undefined);
 const after=step(n);
 assert.equal(streetView(after,1927).power,false);
 assert.equal(streetView(after,1928).networks[0].installed,undefined);
 assert.equal(streetView(after).networks[0].installed,1928);
 assert.equal(streetView(after,1928).networks[0].planned,false);
 assert.ok(E.validate(after));
});
test('les découvertes en visite suivent les réseaux, les restrictions et le calendrier',()=>{
 const s=until(create('village'),1927);
 const visit=(r,id)=>planVisit(r,r.year,r.actorId,id,2);
 assert.throws(()=>visit(s,'school'));assert.throws(()=>visit(s,'water'));
 const n=visit(step(s),'school');
 assert.ok(annualPlan(n).rows[0].detail.includes('−1 énergie'));
 const t=step(n);assert.ok(E.validate(t));
 assert.match(district(t).history[0].scene,/ampoule/);
 assert.ok(E.validate(E.importBackup([],JSON.stringify(E.exportBackup([t])))[0]));
 assert.ok(E.validate(visit(until(t,1935),'water')));
 assert.throws(()=>visit(until(t,1942),'market'));
 assert.ok(E.validate(visit(until(t,1945),'market')));
 const bad=structuredClone(t);bad.visits.history[0].year=1927;assert.ok(!E.validate(bad));
});
