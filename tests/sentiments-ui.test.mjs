import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {loveState,loveLabels} from "../docs/sentiments.mjs";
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

test('rencontre, lettres, fiançailles, mariage et séparation depuis Ma vie',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1905)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 const year=state.year;
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();
 button('Faire une rencontre').click();
 const cards=root.walk().filter(n=>n.className==='love-card');
 assert.equal(cards.length,4);assert.ok(cards.every(c=>c.walk().some(n=>n.src?.includes('entourage/'))));
 button('Au marché couvert').click();
 assert.equal(saved().year,year);
 const contact=loveState(saved()).contact;
 assert.ok(root.walk().some(n=>n.textContent===contact.name));
 const advance=()=>{
  button('Retour à ma vie').click();
  root.walk().filter(n=>n.className==='choice'&&!n.disabled).at(-1).click();
  root.walk().find(n=>n.className==='advance-year').click();
  button('Vie sociale').click();
 };
 // The new progression requires enough reciprocal attraction rather than a fixed count of letters.
 for(let i=0;i<8&&(loveState(saved()).mine<55||loveState(saved()).theirs<60);i++){advance();button(loveLabels[contact.preference]).click();}
 assert.ok(loveState(saved()).theirs>=60);advance();button(loveLabels.declare).click();
 assert.equal(loveState(saved()).stage,'couple');
 for(let i=0;i<8&&loveState(saved()).theirs<75;i++){advance();button(loveLabels[contact.preference]).click();}
 assert.ok(loveState(saved()).theirs>=75);advance();button(loveLabels.engage).click();
 assert.equal(loveState(saved()).stage,'engaged');
 advance();button('Se marier').click();
 button('Annuler').click();assert.ok(!E.partnerOf(saved()));
 button('Se marier').click();button('Confirmer').click();
 assert.equal(E.partnerOf(saved()).name,contact.name);
 advance();button('Se séparer').click();button('Confirmer').click();
 assert.ok(!E.partnerOf(saved()));assert.ok(E.validate(saved()));
 button('Famille').click();assert.ok(root.walk().some(n=>n.textContent===contact.name));
});
