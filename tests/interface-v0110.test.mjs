import {leisure} from '../docs/loisirs.mjs';
import {enableLivingRhythm} from '../docs/equilibre.mjs';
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
 scrollIntoView(){globalThis.lastScroll=this.className}
 focus(){}
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
import {setLifeGoal} from '../docs/bilan.mjs';
test('mobile : décision et scène réunies, saisons directes, objectif, retour sans saut, bilan concis',async()=>{
 let s=E.create('Louise','f','paris','aise');
 while(s.year<1890)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 s=setLifeGoal(s,s.year,s.actorId,'personal','saisons');
 const root=new Node('main'),data=new Map();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const get=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 const order=get('paper').children.map(n=>n.className);
 assert.ok(order.indexOf('annual-heading')<order.indexOf('story-spread')&&order.indexOf('story-spread')<order.indexOf('choice')&&order.indexOf('choice')<order.indexOf('daily-domains'));
 assert.equal(get('notebook-nav')['data-mobile-dock'],'true');
 assert.ok(get('calendar-progress').walk().some(n=>n.tagName==='progress'&&n.value===6));
 assert.ok(get('fold year-goals').walk().some(n=>n.textContent==='Vivre les quatre saisons'));
 assert.equal(get('season-strip').children.length,4);
 button('Voir la décision de 1890').click();assert.equal(globalThis.lastScroll,'annual-heading');
 get('choice').click();assert.equal(globalThis.lastScroll,'year-confirm');
 assert.ok(get('projected-effects'));
 assert.deepEqual(saved(),s);
 // Select summer from the home strip, not through an unrelated season.
 get('season-strip').children[2].click();
 assert.equal(get('season-plan-summary').children.find(n=>n.tagName==='button'&&n.textContent==='Été')['aria-pressed'],'true');
 assert.equal(get('fold season-budget').open,false);
 const summer=leisure(enableLivingRhythm(saved())).offers.find(o=>o.season==='Été'&&!o.blocked&&o.cost===0);assert.ok(summer);const action=root.walk().find(n=>n['aria-label']?.endsWith(' · '+summer.title));assert.ok(action);action.click();
 globalThis.lastScroll=null;button('Retour à ma vie').click();
 assert.equal(globalThis.lastScroll,null);assert.ok(get('year-confirm'));
 assert.ok(get('season-strip').children[2].className.includes('planned'));
 button('Revoir mon choix de 1890').click();assert.equal(globalThis.lastScroll,'year-confirm');
 button('Passer en 1891').click();
 assert.equal(saved().year,1891);assert.equal(saved().leisure.history.length,1);assert.ok(get('year-recap').walk().some(n=>n.textContent.includes(summer.title)));
 assert.equal(get('fold last').open,false);assert.equal(get('calendar-progress').walk().find(n=>n.tagName==='progress').value,7);assert.ok(E.validate(saved()));
});

test('le prénom saisi dans le brouillon de naissance survit à la navigation et à la confirmation',async()=>{
 let s=E.create('Louise','f','village','aise');
 while(s.year<1907)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));
 s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>c.familyAction==='partner'));
 const root=new Node('main'),data=new Map();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs?birth-draft');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const panel=()=>root.walk().find(n=>n.className==='branch-confirm');
 button('Reprendre ma vie').click();
 root.walk().find(n=>n.className==='choice'&&!n.disabled).click();
 const input=()=>panel().walk().find(n=>n.tagName==='input');
 input().value='Anne-Marie';input().handlers.input();
 button('Mon année au fil des saisons').click();button('Retour à ma vie').click();
 assert.equal(input().value,'Anne-Marie');assert.deepEqual(saved(),s);
 button('Revoir mon choix de 1908').click();assert.equal(globalThis.lastScroll,'branch-confirm');
 panel().walk().find(n=>n.tagName==='form').handlers.submit({preventDefault(){}});
 const n=saved();assert.equal(n.year,1909);assert.ok(E.childrenOf(n).some(c=>c.givenName==='Anne-Marie'));assert.ok(E.validate(n));
});
