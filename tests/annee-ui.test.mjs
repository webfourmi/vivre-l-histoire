import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';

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


test('orientation, modification du choix et double validation sans saut d’année',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1897)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();
 const choices=()=>root.walk().filter(n=>n.className==='choice'&&!n.disabled);
 const before=saved();
 button('Mon parcours scolaire et professionnel').click();
 button('Définir mon projet professionnel').click();
 const field=root.walk().find(n=>n.className==='project-editor').walk().find(n=>n.tagName==='select');
 field.value='Santé';field.handlers.change();
 assert.ok(root.walk().some(n=>n.className==='missing'));
 button('Aller au choix d’orientation').click();
 assert.deepEqual(saved(),before);
 button('Choisir mon orientation').click();
 assert.ok(choices().length>=2);
 choices()[0].click();
 assert.deepEqual(saved(),before);
 assert.equal(choices()[0]['aria-pressed'],'true');
 const confirmation=root.walk().find(n=>n.className==='year-confirm');
 const stale=button('Passer en 1898');
 const sequence=confirmation.children.map(n=>n.className);
 assert.ok(sequence.indexOf('advance-year')>=0&&sequence.indexOf('advance-year')<sequence.indexOf('projected-effects'));
 assert.equal(root.walk().filter(n=>n.className==='advance-year').length,1);
 button('Modifier mon choix').click();
 stale.click();
 assert.deepEqual(saved(),before);
 assert.ok(!root.walk().some(n=>n.className==='advance-year'));
 choices()[1].click();
 const advance=button('Passer en 1898');
 advance.click();advance.click();
 assert.equal(saved().year,1898);
 assert.equal(saved().journal.length,before.journal.length+1);
 assert.ok(root.walk().some(n=>n.textContent==='Mon année 1898'));
 assert.ok(E.validate(saved()));
});
