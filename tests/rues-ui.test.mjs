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

test('La rue au fil des années, consultation sans dépense',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','village','aise');
 while(state.year<1936)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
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
 const before=saved();
 button('Explorer mon village').click();
 const img=()=>get('street-diagram');
 assert.match(get('street-picture').src,/rues\/village-1935.webp$/);
 assert.match(img().alt,/1936.*autocar.*électriques/);
 const selector=get('street-controls').walk().find(n=>n.tagName==='select');
 selector.value='1884';selector.handlers.change();
 assert.match(get('street-picture').src,/rues\/village-1884.webp$/);
 assert.match(img().alt,/1884.*carriole/);assert.doesNotMatch(img().alt,/électriques/);
 assert.equal(get('street-view').walk().filter(n=>n.tagName==='button').length,0);
 button('Revenir en 1936').click();
 assert.match(img().alt,/1936/);assert.match(get('street-picture').src,/rues\/village-1935.webp$/);
 button('Voir le projet électrique').click();
 assert.ok(root.walk().some(n=>n.textContent==='Installer la lumière électrique'));
 assert.deepEqual(saved(),before);
});
