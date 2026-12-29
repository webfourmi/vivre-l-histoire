import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {riskEvent,setRiskMode} from '../docs/aleas.mjs';
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.style={}}
 append(...nodes){for(const node of nodes){if(this.tagName==='select'&&node.tagName==='option'&&!this.children.length)this.value=node.value;this.children.push(node)}}
 get lastChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(name,value){this[name]=value}
 scrollIntoView(){}
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
import {enableLineage} from '../docs/lignees.mjs';
import {setBudgetPolicy} from '../docs/foyer.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
test('envies accessibles dans Ma vie et raccourci vers la bonne saison',async()=>{
 const root=new Node('main'),data=new Map();
 let s=enableLineage(setBudgetPolicy(activateTreasury(activateEconomy(E.create('Louise','f','paris','aise'))),'historical'));
 while(s.year<1890)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?envies-0152');
 root.walk().find(n=>n.textContent==='Reprendre ma vie').click();
 const panel=root.walk().find(n=>n.className==='fold desire-panel');
 assert.ok(panel);assert.ok(panel.open);assert.ok(panel.walk().some(n=>n.tagName==='progress'));
 const wish=panel.walk().find(n=>n.textContent==='Mon envie de cette année');
 assert.ok(wish);panel.walk().find(n=>n.tagName==='button'&&/ · (Hiver|Printemps|Été|Automne)$/.test(n.textContent)).click();
 assert.ok(root.walk().some(n=>n.textContent.includes('saisons')||n.textContent.includes('Saison')));
 assert.equal(JSON.parse(data.get('vivre-histoire-v01')).runs[0].year,1890);
});

import {enableBalance} from '../docs/equilibre.mjs';
test('Gérer les ressources · changer de difficulté, emprunter et contrôler la caisse sans changer d’année',async()=>{
 const root=new Node('main'),data=new Map();
 let s=enableLineage(setBudgetPolicy(enableBalance(activateTreasury(activateEconomy(E.create('Louise','f','paris','aise')))),'historical'));
 s.sideStory.seed=s.relations.seed='budget-ui';
 while(s.year<1904)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?budget-0154');
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const click=text=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===text);assert.ok(b,text);b.click()};
 click('Reprendre ma vie');click('Gérer les ressources');
 const select=root.walk().find(n=>n.tagName==='select'&&n.children.some(o=>o.value==='strict'));
 select.value='soft';select.handlers.change();
 assert.equal(saved().difficulty,'soft');click('Emprunter');
 const after=saved(),debt=E.activePerson(after).debt;
 assert.ok(debt>0);assert.equal(after.treasury.cash,s.treasury.cash+debt);
 assert.equal(after.year,1904);assert.ok(E.validate(after));
 assert.ok(!root.walk().some(n=>n.textContent==='Emprunter'));
});
