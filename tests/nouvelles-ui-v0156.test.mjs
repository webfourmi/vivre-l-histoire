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

import {incoming} from '../docs/nouvelles.mjs';
test('une réponse depuis Ma vie se retrouve dans Vie sociale sans avancer le tour',async()=>{
 const root=new Node('main'),data=new Map();
 let s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed='inbox-ui';
 while(!incoming(s))s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 const m=incoming(s);
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?inbox-0156');
 root.walk().find(n=>n.textContent==='Reprendre ma vie').click();

 const click=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);b.click()};
 click(m.options[0].label);
 const a=JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 assert.equal(a.year,s.year);assert.equal(a.inbox.length,1);assert.ok(E.validate(a));
 click('Vie sociale');
 assert.ok(root.walk().some(n=>n.textContent.includes(m.options[0].reply)));
});

test('le journal montre la chaîne de décisions et les bénéficiaires de 1930',async()=>{
 const root=new Node('main'),data=new Map();
 let s=E.create('Louise','f','paris','aise');s.sideStory.seed=s.relations.seed='traces-ui';
 while(s.year<1930){
  const options=E.currentEvent(s).choices,preferred=options.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));
  s=E.choose(s,s.year,preferred>=0?preferred:options.findIndex(c=>!c.familyAction&&E.available(s,c)));
 }
 const child=E.childrenOf(s)[0];assert.ok(child);
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?traces-0157');
 root.walk().find(n=>n.textContent==='Reprendre ma vie').click();

 const click=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);b.click()};

 assert.ok(root.walk().some(n=>n.textContent.includes('1897 → 1930')));
 root.walk().find(n=>n.className==='choice'&&!n.disabled).click();
 click('Passer en 1931');click('Journal');
 const panel=root.walk().find(n=>n.className?.includes('family-traces'));
 assert.ok(panel);const has=t=>panel.walk().some(n=>n.textContent.includes(t));
 assert.ok(has('1897 → 1914 → 1930'));assert.ok(has(child.name));assert.ok(has(s.journal[13].choice));assert.ok(has(s.journal[30].choice));
});
