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


test('Mes déplacements : motif, changement, annulation, confirmation et carnet',async()=>{
 const root=new Node('main'),data=new Map();
 const state=E.create('Louise','f','village','modeste');
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const get=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();button('Mes déplacements').click();
 assert.ok(root.walk().some(n=>n.textContent==='Organiser un déplacement'));
 const picker=root.walk().find(n=>n.tagName==='select');assert.equal(picker.value,'daily');
 picker.value='visit';picker.handlers.change();
 const pick=t=>{const b=root.walk().find(n=>n['aria-label']?.endsWith(' · '+t));assert.ok(b,t);b.click()};
 pick('En train');assert.equal(saved().travel.plan.id,'train');assert.equal(saved().travel.plan.purpose,'visit');
 pick('En carriole');assert.equal(saved().travel.plan.id,'cart');
 button('Annuler le déplacement').click();assert.equal(saved().travel.plan,null);
 pick('À pied');assert.equal(saved().travel.plan.purpose,'visit');
 button('Retour à ma vie').click();get('choice').click();
 assert.ok(get('year-confirm').walk().some(n=>n.textContent.includes('Rendre visite à des proches')));
 button('Passer en 1885').click();button('Mes déplacements').click();
 assert.equal(saved().travel.plan,null);assert.equal(saved().travel.history.length,1);
 assert.ok(root.walk().some(n=>n.textContent.includes('1884 · Louise · À pied')));
 assert.ok(E.validate(saved()));
});
