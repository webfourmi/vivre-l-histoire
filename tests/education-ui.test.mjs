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


test('famille : accompagnement et conseil; descendant : aspiration et filtre métier; journal',async()=>{
 const root=new Node('main'),data=new Map();let state=E.create('Louise','f','paris','aise');
 while(state.year<1920){const c=E.currentEvent(state).choices,i=c.findIndex(x=>['partner','child'].includes(x.familyAction)&&E.available(state,x));state=E.choose(state,state.year,i<0?c.findIndex(x=>E.available(state,x)):i)}
 const kid=E.childrenOf(state)[0];assert.ok(kid);state.stats.reserve=50;
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=(t,scope=root)=>{const b=scope.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 button('Reprendre ma vie').click();button('Famille').click();
 assert.equal(root.walk().filter(n=>n.className==='album-cards education-panel').length,0);
 button('Mes enfants · éducation et avenir').click();
 assert.ok(root.walk().some(n=>n.textContent==='Activité annuelle'));
 button('Mon foyer').click();assert.equal(root.walk().filter(n=>n.className==='album-cards education-panel').length,0);
 button('Mes enfants · éducation et avenir').click();
 const panel=()=>root.walk().find(n=>n.className==='album-cards education-panel'&&n.children[0]?.textContent.startsWith(kid.name+' ·'));
 button('Lire et étudier',panel()).click();assert.equal(saved().education[0].targetId,kid.id);assert.equal(saved().year,state.year);
 let select=panel().walk().find(n=>n.tagName==='select');select.value='Santé';button('Conseiller cette orientation',panel()).click();
 assert.equal(saved().education[1].value,'Santé');button('Suivre '+kid.name).click();button('Mon parcours scolaire et professionnel').click();
 assert.ok(!root.walk().find(n=>n.className==='fold path-history').walk().some(n=>n.textContent.includes('Approfondir la lecture et le calcul')));
 button('Mes choix scolaires').click();
 const selfPanel=root.walk().find(n=>n.className==='album-cards education-panel');assert.ok(selfPanel);
 select=selfPanel.walk().find(n=>n.tagName==='select');select.value='Artisanat';button('Enregistrer mon aspiration',selfPanel).click();
 assert.equal(saved().education[2].actorId,kid.id);button('Voir les métiers de mon projet').click();assert.equal(root.walk().filter(n=>n.className==='job-card').length,5);
 button('Journal').click();assert.ok(root.walk().some(n=>n.textContent==='Éducation et aspirations (3)'));
 assert.ok(E.validate(saved()));
});
