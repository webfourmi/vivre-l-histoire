import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';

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




test('les étapes de ma vie : aperçu, rythme de travail et journal',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','paris','aise');
 const step=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 while(state.year<1898)state=step(state);
 state=enroll(state,1898,'p0','vente');while(state.year<1939)state=step(state);
 const old=careerStatus(state).pay;
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();button('Les étapes de ma vie').click();
 assert.ok(root.walk().some(n=>n.textContent==='Seconde partie de la vie'));
 assert.equal(root.walk().filter(n=>n.className?.startsWith('life-stage-step ')).length,10);
 button('Ralentir mon activité').click();assert.equal(saved().lifeStages.work[0].mode,'reduced');assert.equal(careerStatus(saved()).pay,Math.round(old/2));
 button('Retour à ma vie').click();button('Mon parcours scolaire et professionnel').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('activité réduite')));
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='1939 · Louise · Ralentir mon activité'));
 assert.ok(E.validate(saved()));
});
