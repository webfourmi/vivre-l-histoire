import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enroll} from '../docs/metiers.mjs';
import {careerEventFor} from '../docs/evenements-metiers.mjs';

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


test('offre professionnelle dans Ma vie et Études, choix enregistré, journal consultable',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','paris','aise');state.sideStory.seed='ui-metiers-057';
 const advance=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 while(state.year<1905)state=advance(state);
 state=enroll(state,state.year,state.actorId,'vente');
 while(!careerEventFor(state)&&state.year<1939)state=advance(state);
 const event=careerEventFor(state);assert.ok(event);
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Études et métier').click();assert.ok(root.walk().some(n=>n.textContent==='Événement professionnel · '+event.title));
 button('Ma vie').click();assert.ok(root.walk().some(n=>n.textContent==='Événement professionnel · '+event.title));
 button(event.choices[1].label).click();assert.equal(saved().careerEvents.entries[0].choice,1);
 assert.equal(saved().year,state.year);assert.ok(root.walk().some(n=>n.textContent==='Événement professionnel · enregistré'));
 button('Mon parcours scolaire et professionnel').click();assert.ok(root.walk().some(n=>n.textContent===event.choices[1].reply));
 assert.ok(root.walk().some(n=>n['aria-label']==='Réputation professionnelle'));
 button('Accepter la mission').click();
 assert.equal(saved().trade[0].action,'extra');assert.equal(saved().year,state.year);assert.ok(E.validate(saved()));
 assert.ok(!root.walk().some(n=>n.textContent==='Accepter la mission'));
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='Événements professionnels (1)'));
});
