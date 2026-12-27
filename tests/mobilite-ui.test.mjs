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


test('comparer deux logements et rejoindre le nouveau secteur',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','village','aise');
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
 const panel=()=>get('fold moving-panel');
 const select=address=>panel().walk().find(n=>n['aria-label']?.endsWith(' · '+address)).click();
 assert.ok(panel().walk().some(n=>n.textContent.includes('70 F → 110 F')));
 select('Chemin des Prés');assert.equal(saved().dwelling.plan.id,'economy');
 select('Place de la Mairie');assert.equal(saved().dwelling.plan.id,'comfort');
 assert.equal(saved().stats.reserve,state.stats.reserve);
 button('Retour à ma vie').click();get('choice').click();button('Passer en 1885').click();
 button('Mon logement').click();
 assert.ok(get('fold standard-panel').walk().some(n=>n.textContent.includes('Adresse actuelle · Place de la Mairie')));
 assert.ok(!panel().walk().some(n=>n['aria-label']?.endsWith(' · Place de la Mairie')));
 button('Loisir · Recevoir les voisins au salon').click();
 assert.ok(root.walk().some(n=>n.textContent==='Recevoir les voisins au salon'));
 assert.ok(E.validate(saved()));
});
