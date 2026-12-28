import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
class Node {
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.style={};}
 append(...nodes){for(const node of nodes){if(this.tagName==='select'&&node.tagName==='option'&&!this.children.length)this.value=node.value;this.children.push(node)}}
 get lastChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(name,value){this[name]=value}
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
test('autonomie accessible depuis les soins, aide modifiable et affichée dans la prévision annuelle',async()=>{
 let s=E.create('Louise','f','paris','aise');
 while(s.year<1939)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 const root=new Node('main'),data=new Map();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();button('Hygiène et soins').click();button('Autonomie et aide aux proches').click();
 assert.ok(root.walk().some(n=>n.textContent==='Louise · 55 ans'));
 button('Répartir mes tâches et préserver mon énergie').click();assert.equal(saved().autonomy.plan.id,'organize');
 button('Annuler l’aide').click();assert.equal(saved().autonomy.plan,null);
 button('Répartir mes tâches et préserver mon énergie').click();button('Retour à ma vie').click();
 root.walk().find(n=>n.className==='choice').click();assert.ok(root.walk().some(n=>n.className==='year-confirm'&&n.walk().some(b=>b.textContent.includes('Répartir mes tâches'))));
 button('Terminer le chapitre de 1939').click();assert.equal(saved().autonomy.history.length,1);assert.ok(E.validate(saved()));
});
