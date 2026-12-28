import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {personalEventFor,contextReason,personalEvents,personalRecordText} from '../docs/personal-events.mjs';
import {planHome} from '../docs/foyer.mjs';
const go=(s,y)=>{while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));return s};
test('incidents du foyer suggérés par le déficit constaté, stables malgré les projets et les rechargements',()=>{
 let s=go(activateTreasury(E.create('Louise','f','paris','modeste')),1910);
 assert.ok(s.home.years.at(-1).budget.balance<0);
 let e;for(let i=0;i<1000;i++){s.sideStory.seed='incident-'+i;e=personalEventFor(s);if(e?.trigger==='debt')break}
 assert.equal(e.trigger,'debt');assert.equal(contextReason(s,e),'Les comptes du foyer ont laissé un déficit.');
 const n=planHome(s,s.year,s.actorId,'budget',s.actorId,'all');assert.equal(personalEventFor(n).id,e.id);
 assert.equal(personalEventFor(E.migrate(JSON.parse(JSON.stringify(n)))).id,e.id);
 const resolved=E.resolvePersonalEvent(n,n.year,n.actorId,e.id,1);
 assert.equal(resolved.year,n.year);assert.equal(personalEventFor(resolved),null);assert.ok(E.validate(resolved));
 assert.equal(personalRecordText(resolved.sideStory.entries.at(-1)).title,e.title);assert.throws(()=>E.resolvePersonalEvent(resolved,n.year,n.actorId,e.id,1));
});
test('les déclencheurs historiques ne confondent pas les circonstances ni le décor',()=>{
 const s=go(E.create('Louise','f','village','aise'),1895),lookup=id=>personalEvents.find(e=>e.id===id);
 assert.equal(contextReason(s,lookup('rue-familiere')),null);
 assert.ok(contextReason(s,lookup('volets-pluie')));assert.equal(contextReason(s,lookup('dette-carnet')),null);
 assert.equal(contextReason(s,lookup('premiers-gages')),null);
 const war=go(E.create('Paul','m','paris','aise'),1914);
 for(let i=0;i<100;i++){war.sideStory.seed='mobilisation-'+i;const e=personalEventFor(war);if(e)assert.equal(e.id,'guerre-lettre')}
});
