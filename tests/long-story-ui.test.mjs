import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';

// Minimal DOM harness exercising the actual UI event handlers, not layout rendering.
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.style={};}
 append(...nodes){for(const node of nodes){if(this.tagName==='select'&&node.tagName==='option'&&!this.children.length)this.value=node.value;this.children.push(node)}}
 get lastChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(name,value){this[name]=value}
 click(){this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}


test('actual UI: choice hint, deferred record, journal and completed echo',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1896)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();
 assert.ok(root.walk().some(n=>n.className==='memory-hint'));
 const annual=()=>root.walk().find(n=>n.className==='choice'&&!n.disabled);
 annual().click();button('Passer en 1897').click();assert.equal(saved().year,1897);assert.equal(saved().longStory.records[0].dueYear,1900);
 button('Voir les échos du passé').click();
 assert.ok(root.walk().some(n=>n.textContent==='Mémoire et conséquences (1)'));
 assert.ok(root.walk().some(n=>n.textContent==='Prévu : 1900 · Louise'));assert.ok(root.walk().some(n=>n.textContent.includes('Approfondir la lecture et le calcul')));
 button('Ma vie').click();
 while(saved().year<=1900){annual().click();root.walk().find(n=>n.className==='advance-year').click()};
 assert.equal(saved().longStory.records[0].outcome.year,1900);
 assert.ok(root.walk().some(n=>n.textContent.includes('Écho de 1896')));
 button('Voir les échos du passé').click();
 assert.ok(root.walk().some(n=>n.textContent==='Réalisé'));assert.ok(root.walk().some(n=>n.textContent==='Échéance : 1900 · Louise'));
});
