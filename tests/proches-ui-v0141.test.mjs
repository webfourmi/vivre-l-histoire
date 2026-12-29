import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {riskEvent,setRiskMode} from '../docs/aleas.mjs';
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
for(const mode of ['gentle','historical'])test('nouvelle vie · choix obligatoire et sans présélection · '+mode,async()=>{
 const root=new Node('main'),data=new Map();
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?mode='+mode);
 const form=root.walk().find(n=>n.tagName==='form'),radios=form.walk().filter(n=>n.name==='life-risk');
 assert.equal(radios.length,2);assert.ok(radios.every(n=>n.required&&!n.checked));
 const submit=()=>form.handlers.submit({preventDefault(){}});
 submit();assert.ok(form.walk().some(n=>n.textContent.includes('Choisis un mode')));
 radios.find(n=>n.value===mode).checked=true;submit();
 const s=JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 assert.equal(s.risks.mode,mode);assert.equal(s.circle.from,1884);assert.ok(E.validate(s));
});
