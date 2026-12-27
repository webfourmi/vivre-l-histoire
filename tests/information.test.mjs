import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {information,planInfo,infoCommitment,infoMessage} from '../docs/information.mjs';
import {planOrder} from '../docs/commerces.mjs';
import {planHousing} from '../docs/logement.mjs';
import {planCare} from '../docs/hygiene.mjs';
import {planFood} from '../docs/alimentation.mjs';
import {planTravel} from '../docs/transports.mjs';
import {leisure,planLeisure} from '../docs/loisirs.mjs';
import {mailState} from '../docs/correspondance.mjs';
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s){const c=E.currentEvent(s).choices;const i=c.findIndex(o=>!o.familyAction&&E.available(s,o));const n=E.choose(s,s.year,i<0?c.findIndex(o=>E.available(s,o)):i);assert.ok(E.validate(n),'année '+n.year);return n;}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id,topic='give')=>planInfo(s,s.year,s.actorId,id,topic);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const offer=(s,id)=>information(s).offers.find(o=>o.id===id);
test('téléphone, presse et radio apparaissent selon époque et lieu',()=>{
 let p=create(),v=create('village');assert.ok(offer(p,'press')&&offer(p,'telegram')&&offer(p,'letter'));
 assert.ok(!offer(p,'phone')&&!offer(p,'guestRadio'));
 p=until(p,1900);assert.ok(offer(p,'phone'));v=until(v,1919);assert.ok(!offer(v,'phone'));
 v=step(v);assert.ok(offer(v,'phone'));assert.ok(!offer(v,'guestRadio'));
 p=until(p,1921);assert.ok(information(p).milestones.some(x=>x.year===1921)&&!offer(p,'guestRadio'));
 p=step(p);assert.ok(offer(p,'guestRadio'));v=until(v,1930);assert.ok(offer(v,'guestRadio'));
});
test('guerres, censure et maintien du récit de correspondance existant',()=>{
 let s=until(create(),1914);
 assert.ok(information(s).war&&offer(s,'compare'));assert.equal(offer(s,'press').cost,2);
 s=until(s,1919);assert.ok(!offer(s,'compare')&&offer(s,'letter'));
 s=E.continue1940(until(s,1940));assert.ok(information(s).warMail&&!offer(s,'letter')&&!offer(s,'postcard'));
 assert.ok(!offer(s,'phone')&&!offer(s,'telegram'));
 s=E.chooseMail(s,s.year,s.actorId,'p1','depart');
 s=step(plan(s,'compare'));assert.ok(mailState(s).waiting);
 s=E.chooseMail(s,s.year,s.actorId,'p1','lettre');s=step(plan(s,'press'));
 assert.equal(mailState(s).received.length,1);assert.equal(s.info.history.length,2);
 s=until(s,1945);assert.ok(offer(s,'phone')&&!offer(s,'letter')&&!offer(s,'compare'));
});
test('radio achetée réutilise le loisir existant, historique d’écoute valide',()=>{
 let s=until(create(),1930);s.stats.reserve=100;
 const a=step(plan(s,'guestRadio'));assert.equal(a.info.history[0].id,'guestRadio');
 a.stats.reserve=100;const q=planOrder(a,a.year,a.actorId,'radio','reserve');
 assert.ok(offer(q,'guestRadio')&&!information(q).radio);
 s=step(q);assert.ok(information(s).radio&&!offer(s,'guestRadio'));
 assert.ok(leisure(s).offers.some(x=>x.id==='radio'));assert.ok(E.validate(restore(s)));
 const l=planLeisure(s,s.year,s.actorId,'radio');assert.equal(step(l).leisure.history.at(-1).id,'radio');
});
test('messages fictifs par canal, remplacement, annulation et règlement unique',()=>{
 const s=create();const p=plan(s,'letter','ask');assert.equal(p.stats.reserve,s.stats.reserve);
 assert.equal(plan(p,null).info.plan,null);assert.throws(()=>plan(s,'phone','ask'));assert.throws(()=>plan(s,'letter','bad'));
 assert.notEqual(infoMessage(offer(s,'letter'),'ask'),infoMessage(offer(s,'telegram'),'ask'));
 const base=step(s),n=step(restore(plan(p,'postcard','practical')));
 assert.equal(n.stats.reserve,base.stats.reserve-1);assert.equal(n.stats.liens,base.stats.liens+3);
 assert.equal(n.info.history.length,1);assert.equal(n.info.plan,null);assert.equal(step(n).info.history.length,1);
 assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Affaire pratique')));
 const press=plan(s,'press','ask');assert.equal(press.info.plan.topic,null);
});
test('budget après les dépenses précédentes et avant les loisirs',()=>{
 let s=create();s.stats.reserve=12;
 const a=planCare(s,s.year,s.actorId,'doctor');
 const b=planFood(a,s.year,s.actorId,'market');const t=planTravel(b,s.year,s.actorId,'tram','visit');
 assert.equal(information(t).reserve,0);assert.throws(()=>plan(t,'telegram'));
 const q=plan(s,'telegram','give');assert.equal(infoCommitment(q),4);assert.equal(leisure(q).reserve,8);
 assert.throws(()=>planLeisure(q,q.year,q.actorId,'holiday'));
 const more=planHousing(q,s.year,'move');const n=step(more);
 assert.equal(n.info.history.length,0);assert.ok(n.journal.at(-1).echoes.some(x=>x.includes('Information')&&x.includes('aucun débit')));
});
test('validation du sujet, coût, anciennes sauvegardes et fin de chapitre',()=>{
 const s=create(),n=step(plan(s,'letter','ask'));
 assert.ok(E.validate(restore(s)));assert.ok(E.validate(restore(n)));
 const bad=structuredClone(n);bad.info.history[0].cost=0;assert.equal(E.validate(bad),false);
 const wrong=structuredClone(n);wrong.info.history[0].topic='x';assert.equal(E.validate(wrong),false);
 const stale=plan(n,'press');stale.info.plan.year--;assert.equal(E.validate(stale),false);
 let end=until(n,1940);assert.throws(()=>plan(end,'press'));
 end=until(E.continue1940(end),1946);assert.ok(E.validate(restore(end)));assert.throws(()=>plan(end,'press'));
});
