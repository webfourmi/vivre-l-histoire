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



test('événements familiaux : navigation, choix gratuit, remplacement, journal et année',async()=>{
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
 button('Reprendre ma vie').click();button('Famille').click();button('Fêtes et événements familiaux').click();
 assert.ok(root.walk().some(n=>n.className?.includes('family-event-photo')));
 button('Adresser ses vœux').click();assert.equal(saved().familyEvents.plan.kind,'newyear');
 button('Fabriquer une petite surprise').click();assert.equal(saved().familyEvents.plan.kind,'christmas');
 button('Annuler l’événement prévu').click();assert.equal(saved().familyEvents.plan,null);
 button('Fabriquer une petite surprise').click();button('Retour à ma vie').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('Événement familial · La veillée de Noël')));
 root.walk().find(n=>n.className==='choice'&&!n.disabled).click();root.walk().find(n=>n.className==='advance-year').click();
 assert.equal(saved().year,1885);assert.equal(saved().familyEvents.history.length,1);
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='1884 · La veillée de Noël'));
 assert.ok(E.validate(saved()));
});
