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


test('navigation réduite, fiche et retour à la même année',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1897)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 const stack=[null],listeners={};let cursor=0;
 const history={get state(){return stack[cursor]},replaceState(s){stack[cursor]=structuredClone(s)},pushState(s){stack.splice(++cursor);stack.push(structuredClone(s))},back(){if(cursor){cursor--;listeners.popstate({state:this.state})}},forward(){if(cursor<stack.length-1){cursor++;listeners.popstate({state:this.state})}}};
 globalThis.window={history,addEventListener(n,f){listeners[n]=f},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();
 const nav=()=>root.walk().find(n=>n.tagName==='nav');
 const more=()=>nav().children.find(n=>n.id==='nav-more');
 assert.deepEqual(nav().children.filter(n=>n.tagName==='button').map(n=>n.textContent),['Accueil','Ma vie','Famille','Journal','Plus']);
 assert.equal(button('Ma vie')['aria-current'],'page');
 assert.equal(more().hidden,true);
 assert.equal(more().children.length,7);
 assert.ok(root.walk().find(n=>n.className==='life-profile').walk().some(n=>n.className==='stats'));
 const before=saved();
 button('Plus').click();
 assert.equal(more().hidden,false);
 assert.equal(button('Plus')['aria-expanded'],'true');
 button('Plus').click();
 assert.equal(more().hidden,true);
 button('Plus').click();button('Vie sociale').click();
 assert.equal(button('Vie sociale')['aria-current'],'page');
 assert.equal(more().hidden,true);
 history.back();assert.equal(button('Ma vie')['aria-current'],'page');
 history.forward();assert.equal(button('Vie sociale')['aria-current'],'page');
 button('‹ Retour').click();assert.equal(button('Ma vie')['aria-current'],'page');
 const annual=root.walk().find(n=>n.className==='choice'&&!n.disabled);annual.click();
 assert.ok(root.walk().find(n=>n.className==='advance-year'));
 button('Famille').click();button('Mes enfants · éducation et avenir').click();
 history.back();assert.ok(root.walk().some(n=>n.textContent==='Carnet de famille'));
 history.back();assert.ok(root.walk().find(n=>n.className==='advance-year'));
 assert.deepEqual(saved(),before);
});
