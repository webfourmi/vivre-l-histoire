import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {planOrder} from '../docs/commerces.mjs';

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


test('préparer et modifier les travaux depuis Ma vie, puis les retrouver dans le journal',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','village','modeste');
 state=planOrder(state,state.year,state.actorId,'basket','reserve');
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
 button('Mon logement').click();
 assert.ok(get('interior village modeste'));
 assert.ok(get('evolving-house'));assert.equal(get('home-rooms').children.length,2);
 assert.ok(!get('home-rooms').walk().some(n=>n.textContent==='Panier en osier'));
 assert.ok(root.walk().some(n=>n.textContent==='Équiper mon logement à la boutique'));
 const project=name=>root.walk().find(n=>n.className==='house-project'&&n.children[0].textContent===name).lastChild;
 assert.ok(project('Faire venir l’eau dans la cuisine').disabled);
 project('Cultiver un potager').click();
 assert.equal(saved().dwelling.plan.id,'garden');
 button('Annuler le projet').click();
 assert.equal(saved().dwelling.plan,null);
 project('Installer un second lit').click();
 project('Aménager un coin pour écrire').click();
 assert.equal(saved().dwelling.plan.id,'desk');
 assert.equal(saved().stats.reserve,state.stats.reserve);
 button('Retour à ma vie').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('Projet · Aménager')));
 get('choice').click();
 assert.ok(get('year-confirm').walk().some(n=>n.textContent.includes('Logement · Aménager')));
 button('Passer en 1885').click();
 assert.equal(saved().year,1885);
 assert.equal(saved().dwelling.history.length,1);
 assert.ok(saved().journal[0].echoes.some(e=>e.includes('Aménager')));
 button('Mon foyer · enfants, temps et budget').click();
 button('Mon logement').click();
 assert.ok(root.walk().some(n=>n.textContent==='1884 · Aménager un coin pour écrire'));
 assert.ok(get('home-rooms').walk().some(n=>n.textContent==='Petit bureau'));
 assert.ok(get('home-rooms').walk().some(n=>n.textContent==='Panier en osier'));
 assert.ok(E.validate(saved()));
});
