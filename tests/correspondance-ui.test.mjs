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


test('correspondance depuis Ma vie, réponse, album et retrouvailles',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(!state.ended)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();assert.equal(saved().ended,true);button('Poursuivre en 1940').click();
 const next=()=>{root.walk().find(n=>n.className==='choice'&&!n.disabled).click();root.walk().find(n=>n.className==='advance-year').click()};
 const replies=()=>root.walk().filter(n=>n.className==='mail-reply');
 button('Raconter la séparation').click();
 next();
 button('Écrire un souvenir de la maison').click();
 assert.equal(replies().length,0);
 next();
 assert.equal(replies().length,1);
 button('Relire la correspondance').click();
 assert.equal(replies().length,1);
 button('Ma vie').click();
 next();next();
 button('Organiser les retrouvailles').click();
 next();
 button('Raconter les années de séparation').click();
 next();
 assert.equal(saved().journal.length,62);assert.ok(saved().ended);assert.ok(E.validate(saved()));
 assert.ok(saved().objects.some(o=>o.id==='courrier-1945'));
});
