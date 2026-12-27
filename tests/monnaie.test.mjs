import test from 'node:test';
import assert from 'node:assert/strict';
import {formatMoney,currency,moneyText} from '../docs/monnaie.mjs';
import * as E from '../docs/engine.mjs';
import {planOrder} from '../docs/commerces.mjs';
test('anciens montants français, déficits, fractions et absence de double conversion',()=>{
 assert.equal(formatMoney(125),'125 F');assert.equal(E.formatMoney(-25),'-25 F');
 assert.equal(formatMoney(1.25),'1,25 F');
 assert.equal(moneyText('Solde -0,30 u, appoint +1 u.'),'Solde -30 F, appoint +100 F.');
 assert.equal(moneyText('1 234,56 u'),formatMoney(123456));
 assert.equal(moneyText('125 F et 40 réserves'),'125 F et 40 réserves');
});
test('les six pièces et six billets sont découverts sans afficher de modèle futur',()=>{
 for(let y=1884;y<=1945;y++){
  const m=currency(y);
  assert.ok(m.coin.index<6&&m.note.index>=6);
  assert.ok(m.past.every(e=>e.year<=y));
  assert.ok(m.changes.every(e=>e.year===y));
 }
 assert.equal(currency(1884).past.length,2);
 assert.equal(currency(1888).note.index,6);assert.equal(currency(1889).note.index,7);
 assert.equal(currency(1898).coin.index,1);assert.equal(currency(1918).note.index,8);
 assert.equal(currency(1920).coin.index,2);assert.equal(currency(1928).note.index,9);
 assert.equal(currency(1931).coin.index,3);assert.equal(currency(1941).changes.length,2);
 assert.equal(currency(1942).changes.length,2);assert.equal(currency(1944).coin.index,4);
 assert.equal(new Set(currency(1945).past.map(x=>x.index)).size,12);
});
test('épargne et prix utilisent la même échelle sans changer la sauvegarde',()=>{
 const s=E.create('Louise','f','paris','aise');E.activePerson(s).cash=500;
 const before=structuredClone(s);
 const n=E.choose(planOrder(s,1884,'p0','top','cash'),1884,0);
 const cost=n.objects.find(x=>x.purchase).purchase.cost;
 assert.equal(E.activePerson(n).cash,500-cost);
 assert.ok(n.journal[0].echoes.some(x=>x.includes(formatMoney(cost))));
 assert.deepEqual(s,before);
 n.journal[0].echoes.push('Dette remboursée : 1,25 u.');
 const raw=JSON.stringify(E.exportBackup([n])),restored=E.importBackup([],raw)[0];
 assert.equal(moneyText(restored.journal[0].echoes.at(-1)),'Dette remboursée : 125 F.');
 assert.equal(restored.journal[0].echoes.at(-1),'Dette remboursée : 1,25 u.');
});
