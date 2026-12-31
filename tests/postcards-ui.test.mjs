import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {portraitFor} from '../docs/portraits.mjs';
import {historicalIllustration} from '../docs/illustrations-histoire.mjs';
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
test('real UI handlers: gallery filters, region preview, period scene, historical album',async()=>{
 const root=new Node('main'),data=new Map(),fixture=E.create('Louise','f','paris','aise');
 let state=fixture;
 while(state.year<1919){const i=E.currentEvent(state).choices.findIndex(c=>E.available(state,c));state=E.choose(state,state.year,i)}
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const images=()=>root.walk().filter(n=>n.tagName==='img'&&n.src?.startsWith('cartes/'));
 assert.deepEqual(images().map(n=>n.src),['cartes/paris-1920.webp','cartes/paris-1884.webp']);
 const region=root.walk().find(n=>n.tagName==='select'&&n.children.some(q=>q.value==='village'));region.value='village';region.handlers.change();
 assert.deepEqual(images().map(n=>n.src),['cartes/paris-1920.webp','cartes/village-1884.webp']);
 button('Cartes postales').click();assert.equal(images().length,42);
 const filter=root.walk().find(n=>n.tagName==='select');filter.value='famille';filter.handlers.change();assert.equal(images().length,8);
 filter.value='village';filter.handlers.change();assert.equal(images().length,17);
 button('Ma vie').click();assert.deepEqual(images().map(n=>n.src),[historicalIllustration(1919).src,'cartes/paris-1920.webp',historicalIllustration(1919).src]);
 assert.equal(root.walk().find(n=>n.className?.includes('hero-portrait')).src,portraitFor(E.activePerson(state),state.year,state.family).src);
 button('Journal').click();const grid=root.walk().find(n=>n.className==='postcard-grid');assert.deepEqual(grid.walk().filter(n=>n.tagName==='img').map(n=>n.src),['paris-1884','paris-1889','famille-1890','paris-1895','famille-1897','paris-1900','famille-1903','paris-1906','famille-1908','paris-1913','paris-1916','famille-1916'].map(id=>'cartes/'+id+'.webp'));
 const journalPortraits=root.walk().filter(n=>n.className?.includes('journal-portrait')&&n.tagName==='img');assert.equal(journalPortraits.length,state.journal.length);assert.equal(journalPortraits.at(-1).src,portraitFor(state.family.find(p=>p.id===state.journal[0].actorId),state.journal[0].year,state.family).src);
 button('Famille').click();assert.equal(root.walk().filter(n=>n.className?.includes('family-portrait')).length,state.family.length);assert.equal(root.walk().filter(n=>n.className==='portrait-history').length,state.family.length);
 assert.equal(data.get('vivre-histoire-v01'),JSON.stringify({runs:[state],active:state.id}));
});
