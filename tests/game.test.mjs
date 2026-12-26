import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {events,news} from '../docs/content.mjs';
test('valid birth and household differences',()=>{let a=E.create('Louise','f','paris','modeste'),b=E.create('Marie','f','village','aise');assert.equal(a.year,1884);assert.equal(a.age,0);assert.notEqual(a.stats.reserve,b.stats.reserve);assert.equal(a.family.length,3);});
test('all years and source references exist',()=>{assert.equal(events.length,56);for(let i=0;i<56;i++){assert.equal(events[i].year,1884+i);assert.ok(events[i].choices.length>=2)}for(const n of Object.values(news))assert.match(n.url,/^https:/);});
test('choice increments exactly once and never allows old event',()=>{let a=E.create('Louise','f','paris','modeste');let b=E.choose(a,1884,0);assert.equal(b.year,1885);assert.equal(a.year,1884);assert.equal(b.journal.length,1);assert.throws(()=>E.choose(b,1884,0));});
test('two paths differ',()=>{let a=E.create('Louise','f','paris','modeste');let b=E.choose(a,1884,0);let c=E.choose(a,1884,1);assert.notDeepEqual(b.stats,c.stats);});
test('long term effects apply only once',()=>{let a=E.create('Louise','f','paris','modeste');a=E.choose(a,1884,0);assert.equal(a.pending.length,1);for(let y=1885;y<=1887;y++)a=E.choose(a,y,0);assert.equal(a.pending.filter(x=>x.year===1887).length,0);assert.ok(a.journal.at(-1).echoes.length);});
test('choice costs and requirements enforced',()=>{let a=E.create('Louise','f','paris','modeste');a.stats.reserve=0;assert.equal(E.available(a,events[0].choices[1]),false);assert.throws(()=>E.choose(a,1884,1));});
test('all runs reach end with bounded stats and consistent age',()=>{for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(let seed=0;seed<8;seed++){let a=E.create('Louise','f',region,wealth);while(!a.ended){let opts=events[a.age].choices.map((c,i)=>E.available(a,c)?i:-1).filter(i=>i>=0);assert.ok(opts.length);a=E.choose(a,a.year,opts[(seed+a.age)%opts.length]);for(const x of Object.values(a.stats))assert.ok(Number.isInteger(x)&&x>=0&&x<=100);assert.equal(a.age,a.year-1884);}assert.equal(a.journal.length,56);assert.equal(a.year,1940);assert.throws(()=>E.choose(a,1940,0));assert.ok(E.validate(a));}});
test('save validation rejects broken age, invalid stats and false history',()=>{let a=E.create('Louise','f','paris','modeste');assert.ok(E.validate(a));assert.equal(E.validate({...a,age:10}),false);assert.equal(E.validate({...a,stats:{...a.stats,reserve:999}}),false);assert.equal(E.validate({...a,journal:[{year:1900}]}),false);assert.equal(E.validate({...a,year:2222}),false);});
test('import leaves prior saves untouched and allocates new id',()=>{let a=E.create('Louise','f','paris','modeste');let b=E.importRun([a],JSON.stringify(a));assert.equal(b.length,2);assert.notEqual(b[1].id,a.id);assert.equal(b[0],a);assert.throws(()=>E.importRun([a],'{broken'));assert.throws(()=>E.importRun([a],JSON.stringify({...a,stats:{}})));});

import fs from 'node:fs';
const legacy=JSON.parse(fs.readFileSync(new URL('./fixtures/v01-complete.json',import.meta.url),'utf8'));
const start=()=>E.create('Louise','f','paris','aise');
function until(s,year,picks={}){while(s.year<year){let e=E.currentEvent(s);let i=picks[s.year]??e.choices.findIndex(c=>E.available(s,c));s=E.choose(s,s.year,i);assert.ok(E.validate(s),'invalid after '+(s.year-1));}return s}
function familyRun(){return until(start(),1915,{1907:0,1908:0,1911:0,1912:0})}
test('real V0.1 completed save reopens at 1906 without mutating it',()=>{let s=E.migrate(legacy);assert.equal(s.year,1906);assert.equal(s.age,22);assert.equal(s.ended,false);assert.equal(s.id,legacy.id);assert.deepEqual(s.stats,legacy.stats);assert.equal(s.journal.length,22);assert.deepEqual(s.journal.map(j=>j.choice),legacy.journal.map(j=>j.choice));assert.equal(s.objects.length,legacy.objects.length);assert.equal(legacy.schema,1);assert.ok(legacy.ended);assert.ok(E.validate(E.choose(s,1906,0)));});
test('migration accepts early legacy save and preserves delayed effects',()=>{let s={...structuredClone(legacy),year:1884,age:0,ended:false,journal:[],objects:[],pending:[],track:'enfance'};s=E.migrate(s);let a=E.choose(s,1884,0);assert.equal(a.pending[0].actorId,'p0');a=until(a,1888);assert.ok(a.journal.at(-1).echoes.length);});
test('single person can play all 56 years, no forced childbirth',()=>{let s=until(start(),1940,{1907:1,1908:1,1911:1,1912:1,1930:1,1934:1});assert.equal(s.family.length,3);assert.equal(s.ended,true);assert.equal(s.age,56);});
test('spouse and two children have stable dates and parents',()=>{let s=familyRun();assert.equal(s.family.length,6);const a=s.family.find(p=>p.id==='child-1909'),b=s.family.find(p=>p.id==='child-1912');assert.deepEqual(a.parents,['p0','spouse']);assert.equal(E.personAge(s,a),6);assert.equal(E.personAge(s,b),3);assert.ok(E.canPlay(s,a));assert.ok(!E.canPlay(s,b));assert.throws(()=>E.switchPerson(s,b.id));assert.equal(s.family.find(p=>p.id==='spouse').war,'mobilise');});
test('child can be played from six, no duplicated turns, return to founder',()=>{let s=familyRun();const parentStats={...s.stats};let child=E.switchPerson(s,'child-1909');assert.equal(child.year,1915);assert.equal(child.age,6);assert.equal(child.journal.length,s.journal.length);assert.equal(child.stats.reserve,s.stats.reserve);assert.notEqual(child.stats.savoir,s.stats.savoir);assert.match(E.currentEvent(child).title,/lettre/i);child=E.choose(child,1915,0);assert.equal(child.journal.at(-1).actorId,'child-1909');assert.throws(()=>E.choose(child,1915,0));let back=E.switchPerson(child,'p0');assert.equal(back.year,1916);assert.equal(back.stats.savoir,parentStats.savoir);assert.ok(E.validate(back));});
test('teaching is age appropriate and not automatic inheritance',()=>{let s=until(start(),1912,{1907:0,1908:0,1911:0});let child=s.family.find(p=>p.id==='child-1909');let n=E.choose(s,1912,0),after=n.family.find(p=>p.id===child.id);assert.ok(after.stats.savoir>child.stats.savoir||after.stats.habilete>child.stats.habilete);assert.ok(after.stats.savoir<n.stats.savoir);assert.ok(n.journal.at(-1).echoes.length);});
test('transmission moves one object only and survives import, cannot replay',()=>{let s=familyRun();const o=s.objects.find(o=>o.ownerId==='p0');assert.ok(o);let n=E.transferObject(s,o.id,'child-1909');assert.equal(n.objects.length,s.objects.length);assert.equal(n.objects.find(x=>x.id===o.id).ownerId,'child-1909');assert.equal(s.objects.find(x=>x.id===o.id).ownerId,'p0');assert.throws(()=>E.transferObject(n,o.id,'child-1909'));const reloaded=E.importRun([],JSON.stringify(n))[0];assert.ok(E.validate(reloaded));assert.deepEqual(reloaded.objects,n.objects);assert.throws(()=>E.transferObject(reloaded,o.id,'child-1909'));});
test('war scenario appears for male founder in 1914, resolves at 1919 without automatic return',()=>{let s=until(E.create('Pierre','m','village','modeste'),1914);assert.equal(E.activePerson(s).war,'mobilise');assert.match(E.currentEvent(s).village,/mobilisé/);s=E.choose(s,1914,0);assert.ok(s.journal.at(-1).echoes.some(e=>e.includes('mobilisation')));s=until(s,1919);assert.equal(E.activePerson(s).war,'retour-attendu');});
test('invalid family graph, unknown actor, duplicate object and invalid transmission rejected',()=>{let s=familyRun();let n=structuredClone(s);n.family.find(p=>p.id==='p0').parents.push('child-1909');assert.equal(E.validate(n),false);n=structuredClone(s);n.actorId='???';assert.equal(E.validate(n),false);n=structuredClone(s);n.objects.push(n.objects[0]);assert.equal(E.validate(n),false);n=structuredClone(s);n.objects[0].ownerId='child-1909';assert.equal(E.validate(n),false);n=structuredClone(s);n.family[0]=null;assert.equal(E.validate(n),false);});
test('child paths in all regions and backgrounds survive reload to 1919',()=>{for(const region of ['paris','village'])for(const wealth of ['modeste','aise'])for(const sex of ['f','m']){let s=until(E.create('Camille',sex,region,wealth),1915,{1907:0,1908:0});s=E.switchPerson(s,'child-1909');while(s.year<1919){s=E.migrate(JSON.parse(JSON.stringify(s)));assert.ok(E.validate(s));s=E.choose(s,s.year,1);}assert.equal(s.year,1919);assert.equal(s.age,10);assert.ok(E.validate(s));}});

const v2=JSON.parse(fs.readFileSync(new URL('./fixtures/v02-complete.json',import.meta.url),'utf8'));
test('real V0.2 save resumes in 1919, actor, gift and data intact',()=>{const old=JSON.stringify(v2),s=E.migrate(v2);assert.equal(s.schema,3);assert.equal(s.year,1919);assert.equal(s.ended,false);assert.equal(s.actorId,v2.actorId);assert.deepEqual(s.stats,v2.stats);assert.equal(s.journal.length,35);assert.equal(s.objects[0].ownerId,v2.objects[0].ownerId);assert.equal(s.objects[0].transfers[0].kind,'don');assert.deepEqual(s.assets,[]);assert.equal(JSON.stringify(v2),old);assert.ok(E.validate(E.choose(s,1919,0)));});
test('second generation can grow, train, work, marry, and create a third generation',()=>{
 let s=E.migrate(v2);
 s=until(s,1924);assert.equal(s.age,15);assert.ok(E.currentEvent(s).choices.some(c=>c.career==='apprentissage'));
 s=E.choose(s,1924,1);assert.equal(E.activePerson(s).career,'apprentissage');
 s=until(s,1927);assert.equal(s.age,18);s=E.choose(s,1927,3);assert.equal(E.activePerson(s).career,'employe');assert.ok(E.activePerson(s).cash>0);
 s=until(s,1930);assert.equal(s.age,21);s=E.choose(s,1930,0);assert.ok(E.partnerOf(s));s=until(s,1932);s=E.choose(s,1932,0);
 const child=E.childrenOf(s)[0];assert.equal(child.birthYear,1933);assert.equal(E.generationOf(s,child),3);assert.deepEqual(child.parents,[s.actorId,E.partnerOf(s).id]);assert.ok(E.validate(s));
 s=until(s,1939);assert.equal(E.personAge(s,child),6);s=E.switchPerson(s,child.id);assert.equal(s.age,6);assert.ok(E.validate(E.choose(s,1939,0)));
});
test('purchase conserves value, credit creates matching debt, repayment reduces both',()=>{
 let s=until(start(),1921,{1907:1,1908:1,1911:1});
 let p=E.activePerson(s),n=E.choose(s,1921,0);assert.equal(E.activePerson(n).cash,p.cash-800);assert.equal(E.estateSummary(n,n.actorId).net,E.estateSummary(s,s.actorId).net);assert.equal(n.assets[0].value,800);
 n=until(n,1926);const before=E.estateSummary(n,n.actorId);n=E.choose(n,1926,1);const after=E.estateSummary(n,n.actorId);assert.equal(after.debt,before.debt+1000);assert.equal(after.net,before.net);assert.equal(after.assetValue,before.assetValue+1000);
 n=until(n,1931);const debt=E.activePerson(n).debt,cash=E.activePerson(n).cash;n=E.choose(n,1931,0);assert.equal(E.activePerson(n).debt,debt-Math.min(600,cash,debt));assert.equal(E.activePerson(n).cash,cash-Math.min(600,cash,debt));assert.ok(E.validate(n));
});
function estateRun(widow=true){
 let s=until(start(),1933,{1907:0,1908:0,1911:0,1921:0,1926:1,1931:0,1932:1});
 if(widow)s=E.choose(s,1933,3);else s=E.choose(s,1933,0);
 return until(s,1938,{1935:1});
}
test('documented simple succession divides cash and assets equally, one owner history per souvenir',()=>{
 let s=estateRun();const p=E.activePerson(s),before=E.estateSummary(s,p.id);assert.ok(before.holdings.length);assert.equal(E.partnerOf(s).deathYear,1933);
 const heirs=E.childrenOf(s,p).map(h=>({id:h.id,balance:E.estateSummary(s,h.id)}));const held=s.objects.filter(o=>o.ownerId===p.id).map(o=>o.id);
 assert.ok(E.available(s,E.currentEvent(s).choices[3]));const n=E.choose(s,1938,3),r=n.successions.find(r=>r.personId===p.id);
 assert.equal(r.status,'settled');assert.equal(r.heirs.length,2);assert.equal(r.paidDebt,before.debt);assert.equal(n.year,1939);assert.equal(E.activePerson(n).id,'child-1909');
 assert.equal(E.estateSummary(n,p.id).net,0);for(const h of heirs){const next=E.estateSummary(n,h.id);assert.equal(next.net-h.balance.net,before.net/2)}
 assert.ok(n.assets.every(a=>Object.values(a.shares).reduce((x,y)=>x+y,0)===10000));assert.equal(n.objects.length,s.objects.length);
 assert.ok(held.every(id=>n.objects.find(o=>o.id===id).transfers.at(-1).kind==='heritage'));
 const memory=n.longStory.records.find(x=>x.kind==='transmission'&&x.sourceYear===1938);assert.ok(memory);assert.equal(memory.dueYear,1940);assert.ok(heirs.some(h=>h.id===memory.targetId));assert.ok(held.includes(memory.sourceId));assert.equal(memory.outcome,null);
 assert.throws(()=>E.switchPerson(n,p.id));assert.throws(()=>E.choose(n,1938,3));assert.ok(E.validate(n));assert.ok(E.validate(E.migrate(JSON.parse(JSON.stringify(n)))));
});
test('surviving spouse: estate remains pending and other persons retain their assets',()=>{
 let s=estateRun(false);const root=E.activePerson(s),before=E.estateSummary(s,root.id),kids=E.childrenOf(s,root).map(p=>E.estateSummary(s,p.id));
 const n=E.choose(s,1938,3),r=n.successions.find(r=>r.personId===root.id);assert.equal(r.status,'pending');assert.match(r.reason,/Conjoint survivant/);assert.deepEqual(E.estateSummary(n,root.id),before);
 assert.deepEqual(E.childrenOf(n,root).map(p=>E.estateSummary(n,p.id)),kids);assert.ok(E.validate(n));
});
test('insufficient liquid funds leave a pending debt, not automatic liability for descendants',()=>{
 let s=estateRun();const root=E.activePerson(s);root.cash=0;root.debt=1000;assert.ok(E.validate(s));
 const n=E.choose(s,1938,3),r=n.successions.find(r=>r.personId===root.id);assert.equal(r.status,'pending');assert.match(r.reason,/Liquidités insuffisantes/);
 assert.equal(E.estateSummary(n,root.id).debt,1000);assert.ok(E.childrenOf(n,root).every(h=>h.debt===0));assert.ok(E.validate(n));
});
test('no descendant or successor: no forced death and no duplicated heritage',()=>{
 const s=until(start(),1938,{1907:1,1908:1,1911:1,1930:1,1934:1});
 assert.equal(s.family.length,3);assert.equal(E.available(s,E.currentEvent(s).choices[3]),false);
 assert.throws(()=>E.choose(s,1938,3));assert.ok(until(s,1940).ended);
});
test('tampered ownership, deceased actor, invalid generation and debt records are rejected',()=>{
 const s=E.choose(estateRun(),1938,3);let n=structuredClone(s);n.assets[0].shares[n.actorId]+=1;assert.equal(E.validate(n),false);
 n=structuredClone(s);n.successions[0].year=1939;assert.equal(E.validate(n),false);
 n=structuredClone(s);n.family.find(x=>x.id==='p0').deathYear=null;assert.equal(E.validate(n),false);
 n=structuredClone(s);n.family.find(x=>x.id==='child-1909').debt=-1;assert.equal(E.validate(n),false);
});
test('backup of all families imports atomically, legacy mixed imports and no ID collisions',()=>{
 const existing=[start()],s=E.migrate(v2),b=E.exportBackup([s,existing[0]]);
 const out=E.importBackup(existing,JSON.stringify(b));assert.equal(out.length,3);assert.equal(new Set(out.map(x=>x.id)).size,3);
 assert.deepEqual(out[1].journal,s.journal);assert.equal(out[0],existing[0]);
 assert.throws(()=>E.importBackup(existing,JSON.stringify({...b,runs:[s,{broken:true}]})));assert.equal(existing.length,1);
 const mixed=E.importBackup(existing,JSON.stringify({...b,runs:[v2,legacy]}));assert.equal(mixed[1].year,1919);assert.equal(mixed[2].year,1906);
});
test('a gift earlier in the same year as a narrative death is still valid',()=>{
 let s=estateRun();const o=s.objects.find(o=>o.ownerId==='p0');assert.ok(o);s=E.transferObject(s,o.id,'child-1909');const n=E.choose(s,1938,3);assert.ok(E.validate(n));assert.equal(n.objects.find(x=>x.id===o.id).transfers.filter(t=>t.year===1938).length,1);
});
