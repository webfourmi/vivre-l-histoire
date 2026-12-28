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
test('activation volontaire, repères repliables, choix annuel sans spoiler, bilan et journal',async()=>{
 const s=E.create('Louise','f','paris','aise');
 for(let i=0;i<1000;i++){s.sideStory.seed='ui-alea-'+i;if(riskEvent(setRiskMode(s,'historical')))break}
 const event=riskEvent(setRiskMode(s,'historical'));assert.ok(event);
 const root=new Node('main'),data=new Map([['vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id})]]);
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();
 const panel=root.walk().find(n=>n.className==='fold risk-panel');assert.ok(panel);assert.equal(panel.open,false);
 assert.equal(saved().risks,undefined);assert.ok(panel.walk().some(n=>n.textContent==='16,25 %'));
 const select=panel.walk().find(n=>n.tagName==='select');select.value='historical';select.handlers.change();
 button('Appliquer le mode').click();assert.equal(saved().risks.mode,'historical');assert.equal(saved().year,1884);
 const choice=root.walk().find(n=>n.className==='choice'&&!n.disabled);
 choice.click();assert.ok(root.walk().some(n=>n.textContent.includes('Hors aléas imprévisibles')));
 assert.equal(saved().risks.history.length,0);
 button('Passer en 1885').click();assert.deepEqual(saved().risks.history,[event]);assert.ok(E.validate(saved()));
 assert.ok(root.walk().some(n=>n.textContent.includes('Aléa · ')));
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='Aléas de vie · 1'));
});
