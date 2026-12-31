import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableSocial} from '../docs/social-rules.mjs';
import {relationTargets,actionsFor} from '../docs/relations.mjs';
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

test('relation UI: contacts, action, saved outcome, journal and annual choice',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1905)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 const year=state.year,friend=relationTargets(state).find(t=>t.id==='npc:friend');
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();button('Vie sociale').click();
 assert.ok(root.walk().some(n=>n.textContent===friend.name));
 const cards=root.walk().filter(n=>n.className==='relation-card');assert.equal(cards.length,5);
 const faces=root.walk().filter(n=>n.className?.includes('contact-face'));assert.equal(faces.length,5);assert.equal(faces.filter(n=>n.src.startsWith('entourage/')).length,3);
 const friendCard=cards.find(c=>c.walk().some(n=>n.textContent===friend.name));const action=friendCard.walk().find(n=>n.textContent==='Échanger des nouvelles');assert.ok(action);
 action.click();assert.equal(saved().year,year);assert.equal(saved().relations.entries.length,1);assert.equal(saved().relations.entries[0].targetId,'npc:friend');
 action.click();assert.equal(saved().relations.entries.length,1);
 assert.ok(root.walk().some(n=>n.textContent==='Interactions de cette année (1)'));
 const familyCard=root.walk().filter(n=>n.className==='relation-card').find(c=>c.walk().some(n=>n.textContent==='Mère'));
 const upgraded=enableSocial(state),parent=relationTargets(upgraded).find(t=>t.id==='p1');
 const labels=actionsFor(parent,upgraded).map(a=>a.label);assert.ok(familyCard.walk().some(n=>labels.includes(n.textContent)&&!n.disabled));
 assert.ok(root.walk().some(n=>n.textContent==='Famille et conjoint'));
 assert.ok(root.walk().some(n=>n.textContent==='Quartier et entourage'));
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='Relations et rencontres (1)'));assert.ok(root.walk().some(n=>n.textContent.includes(year+' · Louise et '+friend.name)));
 assert.equal(root.walk().find(n=>n.className?.includes('contact-memory')).src,friendCard.walk().find(n=>n.className?.includes('contact-face')).src);
 button('Ma vie').click();const annual=root.walk().find(n=>n.className==='choice'&&!n.disabled);assert.ok(annual);annual.click();root.walk().find(n=>n.className==='advance-year').click();assert.equal(saved().year,year+1);
 button('Vie sociale').click();assert.ok(root.walk().some(n=>n.className==='relation-actions'));
});
