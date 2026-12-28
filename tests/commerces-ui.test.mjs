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


test('commerces, filtres, commande, confirmation et carnet des achats',async()=>{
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
 button('Les commerces').click();
 const offers=()=>get('shop-grid').children;
 assert.equal(offers().length,19);
 assert.equal(root.walk().filter(n=>n.className==='shop-art shop-art-new').length,6);
 const [store,category,funds]=get('shop-filter').walk().filter(x=>x.tagName==='select');
 funds.value='recent';funds.handlers.change();assert.equal(offers().length,0);
 funds.value='all';funds.handlers.change();assert.equal(offers().length,19);
 store.value='Échoppe du village';store.handlers.change();
 assert.equal(offers().length,5);
 funds.value='cash';funds.handlers.change();assert.equal(offers().length,0);
 funds.value='reserve';funds.handlers.change();assert.equal(offers().length,5);
 category.value='Maison';category.handlers.change();assert.equal(offers().length,0);
 category.value='Enfance';category.handlers.change();assert.equal(offers().length,5);
 const buy=()=>root.walk().find(n=>n['aria-label']?.startsWith('Prévoir · Toupie de bois · Réserves'));
 buy().click();
 assert.equal(saved().year,1884);assert.equal(saved().order.id,'top');
 assert.equal(saved().stats.reserve,state.stats.reserve);
 button('Annuler la commande').click();
 assert.equal(saved().order,undefined);
 buy().click();button('Retour à ma vie').click();
 get('choice').click();assert.ok(get('year-confirm').walk().some(n=>n.textContent.includes('Toupie de bois')));
 button('Passer en 1885').click();button('Les commerces').click();
 assert.equal(get('shop-receipt').walk().some(n=>n.textContent.includes('1884 · Toupie de bois')),true);
 assert.equal(offers().find(n=>n.walk().some(x=>x.textContent==='Toupie de bois')).walk().some(x=>x.tagName==='button'),false);
 const owned=get('shop-filter').walk().filter(x=>x.tagName==='select').at(-1);owned.value='owned';owned.handlers.change();assert.equal(offers().length,1);
 button('Voir les souvenirs et les transmettre').click();
 assert.ok(root.walk().some(n=>n.textContent==='Toupie de bois'));
 assert.ok(E.validate(saved()));
});
