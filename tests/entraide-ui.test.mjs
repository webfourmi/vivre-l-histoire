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

test('entraide et suivi de la réputation dans Ma vie sociale',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','village','aise');
 while(state.year<1890)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const get=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 button('Explorer mon village').click();
 button('Observer le travail de la ferme').click();
 get('choice').click();button('Passer en 1891').click();
 button('Mon village').click();button('Mes connaissances du village · 1').click();
 assert.ok(button('Demander un coup de main').disabled);
 const offer=button('Ramasser les œufs');
 assert.match(offer.children[0].textContent,/Affinité 32 → 37/);
 offer.click();assert.equal(saved().relations.entries.at(-1).actionId,'offer');
 assert.ok(root.walk().some(n=>n.textContent.includes('Réputation locale · 55/100')));
 assert.ok(root.walk().some(n=>n.textContent.includes('Souvenirs de voisinage · 1')));
 assert.ok(E.validate(saved()));
});
