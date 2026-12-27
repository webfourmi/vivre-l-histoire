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

test('garde-robe, modification et confirmation annuelle',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','paris','aise');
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
 button('La garde-robe familiale').click();
 const sew=()=>root.walk().find(n=>n['aria-label']?.includes('Confectionner un vêtement')).click();
 sew();assert.equal(saved().clothes.plan.id,'make');
 button('Annuler le projet vestimentaire').click();assert.equal(saved().clothes.plan,null);
 sew();button('Retour à ma vie').click();get('choice').click();
 assert.ok(get('year-confirm').walk().some(n=>n.textContent.includes('Garde-robe · Confectionner')));
 button('Revoir la garde-robe').click();button('Retour à ma vie').click();
 button('Passer en 1885').click();button('La garde-robe familiale').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('Brassière de laine (1884) · bon état')));
 assert.equal(saved().clothes.history.length,1);assert.ok(E.validate(saved()));
});
