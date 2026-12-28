import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {relationTargets,resolveRelation,relationQuota} from '../docs/relations.mjs';
import {chronicleOffer} from '../docs/chroniques.mjs';
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.style={}}
 append(...nodes){for(const node of nodes){if(this.tagName==='select'&&node.tagName==='option'&&!this.children.length)this.value=node.value;this.children.push(node)}}
 get lastChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(name,value){this[name]=value}
 scrollIntoView(){}
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
test('parcours mobile : histoire dans activités facultatives, choix social, attente et journal',async()=>{
 let s=E.create('Louise','f','paris','aise');
 const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 while(s.year<1893)s=step(s);
 s=step(resolveRelation(s,s.year,s.actorId,'npc:friend','news'));
 const story=chronicleOffer(s);assert.ok(story);
 const data=new Map([['vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id})]]),root=new Node('main');
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();assert.ok(root.walk().some(n=>n.textContent==='Une histoire à poursuivre'));
 button('Une histoire à poursuivre').click();
 assert.ok(root.walk().some(n=>n.className==='chronicle-panel'));
 assert.ok(root.walk().some(n=>n.textContent===story.name));
 button(story.choices[0][0]).click();
 assert.equal(saved().chronicles.length,1);assert.equal(saved().year,s.year);assert.deepEqual(saved().stats,s.stats);assert.deepEqual(relationQuota(saved()),relationQuota(s));
 assert.ok(root.walk().some(n=>n.textContent==='Suite possible à partir de '+(s.year+2)+'.'));
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='Histoires des rencontres · 1'));
 assert.ok(root.walk().some(n=>n.textContent===story.choices[0][1]));assert.ok(E.validate(saved()));
 button('Ma vie').click();assert.ok(root.walk().some(n=>n.textContent.includes('Histoire de rencontre racontée')));assert.ok(!root.walk().some(n=>n.textContent==='Une histoire à poursuivre'));
});
