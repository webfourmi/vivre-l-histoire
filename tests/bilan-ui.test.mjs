import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {goalProgress} from '../docs/bilan.mjs';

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


test('bilan accessible depuis Ma vie et Famille, objectif sauvegardé, chronologie filtrable',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1920){const c=E.currentEvent(state).choices,i=c.findIndex(x=>['partner','child'].includes(x.familyAction)&&E.available(state,x));state=E.choose(state,state.year,i<0?c.findIndex(x=>E.available(state,x)):i)}
 const child=E.childrenOf(state)[0];assert.ok(child);
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();button('Mes objectifs et mon bilan').click();
 assert.ok(root.walk().some(n=>n.textContent==='Chronologie illustrée de la lignée'));
 const goal=root.walk().find(n=>n.tagName==='select'&&n.children.some(o=>o.value==='qualification'));goal.value='relations';goal.handlers.change();
 button('Enregistrer mon objectif personnel').click();assert.equal(saved().year,state.year);assert.equal(goalProgress(saved())[0].goal.id,'relations');assert.ok(root.walk().some(n=>n.tagName==='progress'));
 const kind=root.walk().find(n=>n.tagName==='select'&&n.children.some(o=>o.value==='Souvenirs et patrimoine'));kind.value='Famille';kind.handlers.change();
 const rows=root.walk().filter(n=>n.className==='timeline-entry');assert.ok(rows.length>0);assert.ok(rows.every(n=>n.walk().some(x=>x.textContent==='Famille')));
 assert.ok(root.walk().some(n=>n.className==='timeline-card'&&n.src.startsWith('cartes/')));
 button('Famille').click();button('Bilan de '+child.name).click();assert.ok(root.walk().some(n=>n.tagName==='h3'&&n.textContent===child.name));
 assert.equal(saved().actorId,'p0');assert.ok(!root.walk().some(n=>n.textContent==='Enregistrer mon objectif personnel'));
});
