import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {market,planOrder} from '../docs/commerces.mjs';
import {planHousing} from '../docs/logement.mjs';
import {planHome} from '../docs/foyer.mjs';
const actor=E.activePerson;
const create=(region='paris')=>E.create('Louise','f',region,'aise');
function step(s,want){
 const choices=E.currentEvent(s).choices;
 const i=choices.findIndex(c=>c.familyAction===want&&E.available(s,c));
 const n=E.choose(s,s.year,i<0?choices.findIndex(c=>E.available(s,c)):i);
 assert.ok(E.validate(n),'année '+s.year);return n;
}
function until(s,y){while(s.year<y)s=step(s);return s}
const plan=(s,id,mode='reserve')=>planOrder(s,s.year,s.actorId,id,mode);
const restore=s=>E.importBackup([],JSON.stringify(E.exportBackup([s])))[0];
const item=(s,id)=>market(s).stock.find(x=>x.id===id);
test('ancienne partie, deux circuits de vente, années d’arrivée et ruptures',()=>{
 const s=create(),v=create('village'),old=structuredClone(s);
 assert.equal(item(s,'radio'),undefined);assert.equal(item(s,'bike'),undefined);
 assert.ok(item(v,'sewing').price>item(s,'sewing').price);
 assert.equal(item(s,'book').weeks,null);assert.deepEqual(s,old);
 assert.throws(()=>plan(s,'radio'));assert.throws(()=>plan(s,'top','cash'));
 const n=until(s,1930);assert.equal(market(n).stock.filter(x=>x.index<16).length,16);
 const w=until(E.continue1940(until(n,1940)),1941);
 assert.ok(item(w,'boots').missing);assert.throws(()=>plan(w,'boots'));
 assert.equal(item(w,'book').missing,false);
});
test('commande modifiable et annulable, aucun débit préalable, objet et effet uniques',()=>{
 const s=create(),t=plan(s,'coat'),n=plan(t,'book');
 assert.equal(n.stats.reserve,s.stats.reserve);assert.equal(s.order,undefined);
 assert.deepEqual(plan(n,null),s);
 assert.throws(()=>planOrder(s,s.year-1,s.actorId,'book','reserve'));
 const a=step(s),b=step(restore(n));
 assert.equal(b.stats.reserve,a.stats.reserve-item(s,'book').reserve);
 assert.equal(b.stats.savoir,a.stats.savoir+4);
 assert.equal(b.objects.filter(o=>o.purchase).length,1);
 assert.equal(b.order,undefined);assert.throws(()=>plan(b,'book'));
 assert.equal(step(b).objects.filter(o=>o.purchase).length,1);
 assert.ok(b.journal.at(-1).echoes.some(t=>t.includes('Livre illustré')));
});
test('prix en semaines de métier et paiement individuel après la mise en commun',()=>{
 const s=until(create(),1905);
 for(const k of ['energie','savoir','habilete'])s.stats[k]=actor(s).stats[k]=85;
 let n=until(enroll(s,s.year,s.actorId,'vente'),1910);
 n=planHome(n,n.year,n.actorId,'budget',n.actorId,'half');
 const x=item(n,'bike'),a=step(n),b=step(plan(n,'bike','cash'));
 assert.ok(x.weeks>0);assert.equal(x.weeks,52*x.price/market(n).salary);
 assert.equal(actor(a).cash-actor(b).cash,x.price);
 assert.deepEqual(a.home.years.at(-1).budget,b.home.years.at(-1).budget);
 assert.equal(a.stats.reserve,b.stats.reserve);
});
test('une commande ne prive pas le logement de ses réserves et ne bascule pas sur une autre caisse',()=>{
 const s=create();s.stats.reserve=12;
 const p=planHousing(s,s.year,'move');
 assert.equal(market(p).available,0);assert.throws(()=>plan(p,'book'));
 const t=planHousing(plan(s,'book'),s.year,'move');
 const a=step(p),b=step(t);
 assert.equal(a.stats.reserve,b.stats.reserve);assert.equal(actor(a).cash,actor(b).cash);
 assert.equal(b.objects.filter(o=>o.purchase).length,0);
 assert.ok(b.journal.at(-1).echoes.some(t=>t.includes('Aucun débit')));
});
test('le changement de personnage conserve le bénéficiaire et la transmission unique',()=>{
 let s=until(step(step(until(create(),1907),'partner'),'child'),1920);
 const child=s.family.at(-1).id;actor(s).cash=300;
 const p=E.switchPerson(plan(s,'watch','cash'),child);
 assert.equal(market(p).order.actorId,'p0');
 const n=step(restore(p)),obj=n.objects.find(o=>o.purchase);
 assert.equal(obj.ownerId,'p0');
 const b=restore(E.transferObject(E.switchPerson(n,'p0'),obj.id,child));
 assert.equal(b.objects.filter(o=>o.purchase).length,1);
 assert.equal(b.objects.find(o=>o.purchase).ownerId,child);
 assert.throws(()=>plan(b,'watch'));
});
test('les imports rejettent prix falsifié, doublon, date impossible et paiement inconnu',()=>{
 const s=step(plan(create(),'hat'));
 for(const change of [o=>o.purchase.cost++,o=>o.purchase.mode='free',o=>o.purchase.id='radio',o=>o.label='autre',o=>delete o.purchase]){
  const n=structuredClone(s);change(n.objects.find(o=>o.purchase));assert.equal(E.validate(n),false);
 }
 const n=plan(s,'book');n.order.id='hat';assert.equal(E.validate(n),false);
 n.order.id='book';n.order.year++;assert.equal(E.validate(n),false);
});
test('deux fins de chapitre, musée des achats et export en 1946',()=>{
 const s=until(step(plan(create(),'book')),1940);assert.throws(()=>plan(s,'mill'));
 const t=until(E.continue1940(restore(s)),1945);t.stats.reserve=100;
 const end=restore(step(plan(t,'top')));
 assert.equal(end.year,1946);assert.throws(()=>plan(end,'book'));
 assert.equal(market(end).stock.filter(x=>x.owner).length,2);
});
