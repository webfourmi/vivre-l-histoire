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


test('les activités des saisons se préparent et se retrouvent dans le carnet',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','village','modeste');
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
 button('Mes loisirs et mes vacances').click();
 const offers=()=>root.walk().filter(n=>n.className==='leisure-item');
 assert.ok(offers().some(n=>n.walk().some(x=>x.textContent==='Fête du village')));
 assert.ok(!offers().some(n=>n.walk().some(x=>x.textContent==='Une sortie à la guinguette')));
 const pick=label=>root.walk().find(n=>n['aria-label']?.endsWith(' · '+label)).click();
 assert.ok(get('fold festival-calendar'));
 assert.equal(offers().filter(n=>n.walk().some(x=>x.textContent==='Fête du village')).length,1);
 pick('Le bal du 14 Juillet');assert.deepEqual(saved().leisure.plans.map(e=>e.id),['july-ball']);
 pick('Promenade du dimanche');
 assert.deepEqual(saved().leisure.plans.map(e=>e.id),['walk','july-ball']);
 pick('Une soirée de lecture');
 assert.deepEqual(saved().leisure.plans.map(e=>e.id),['reading','walk','july-ball']);
 for(const season of ['Hiver','Printemps','Été'])button('Annuler le loisir · '+season).click();
 assert.deepEqual(saved().leisure.plans,[]);
 pick('Pique-nique en famille');
 assert.equal(saved().year,1884);assert.equal(saved().stats.reserve,state.stats.reserve);
 button('Retour à ma vie').click();
 get('choice').click();assert.ok(get('year-confirm').walk().some(n=>n.textContent.includes('Pique-nique en famille')));
 button('Passer en 1885').click();button('Mes loisirs et mes vacances').click();
 assert.equal(saved().leisure.history.length,1);
 assert.ok(root.walk().some(n=>n.textContent.includes('1884 · Louise · Pique-nique en famille')));
 assert.ok(E.validate(saved()));
});
