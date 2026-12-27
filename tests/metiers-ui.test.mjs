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

test('Études et métier depuis accueil et Ma vie, filtres, annulation et inscription',async()=>{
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
 const shortcut=root.walk().find(n=>n.tagName==='button'&&n.textContent.startsWith('Choisir un métier ·'));
 assert.ok(shortcut);shortcut.click();
 assert.equal(root.walk().filter(n=>n.className==='job-card').length,Number(shortcut.textContent.match(/\d+/)[0]));
 button('Accueil').click();
 button('Études et métier').click();
 const cards=()=>root.walk().filter(n=>n.className==='job-card');
 assert.equal(cards().length,50);
 const query=root.walk().find(n=>n.type==='search');query.value='DENTISTE';query.handlers.input();assert.equal(cards().length,1);
 query.value='vente';query.handlers.input();query.value='vendeur';query.handlers.input();assert.equal(cards().length,1);
 button('Choisir cette formation').click();button('Annuler').click();assert.equal(saved().vocations,undefined);
 button('Choisir cette formation').click();button('Confirmer mon choix').click();assert.equal(saved().year,year);assert.equal(saved().vocations[0].jobId,'vente');
 button('Ma vie').click();assert.ok(root.walk().some(n=>n.textContent.includes('Vendeuse')));button('Mon parcours scolaire et professionnel').click();
 const sector=root.walk().find(n=>n.tagName==='select'&&n.children.some(o=>o.value==='Santé'));sector.value='Santé';sector.handlers.change();assert.equal(cards().length,5);
 assert.ok(root.walk().some(n=>n.textContent.includes('Revenu de départ')));
 // Progression par les véritables contrôles annuels.
 button('Ma vie').click();
 for(let i=0;i<3;i++){const choice=root.walk().find(n=>n.className==='choice'&&!n.disabled);assert.ok(choice);choice.click();root.walk().find(n=>n.className==='advance-year').click()}
 assert.equal(saved().professional.entries.at(-1).amount,400);
 assert.ok(root.walk().some(n=>n.textContent.includes('Revenu professionnel')));
 button('Mon parcours scolaire et professionnel').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('1 an d’expérience')));
 assert.ok(root.walk().some(n=>n.textContent.includes('Historique des revenus professionnels')));

});
