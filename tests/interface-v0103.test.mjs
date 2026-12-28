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
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
test('préparer une succession, annuler, sélectionner le second enfant, confirmer et relire le bilan',async()=>{
 let s=E.create('Louise','f','paris','aise');
 const step=(s,want)=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want)));
 while(s.year<1907)s=step(s);s=step(step(s,'partner'),'child');while(s.year<1911)s=step(s);s=step(s,'child');while(s.year<1933)s=step(s);s=step(s,'widow');while(s.year<1938)s=step(s);
 const [first,second]=E.successorCandidates(s);assert.ok(second);const root=new Node('main'),data=new Map();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const find=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 button('Patrimoine').click();
 assert.ok(root.walk().some(n=>n.textContent==='Préparer la transmission'));
 assert.ok(root.walk().some(n=>n.textContent==='Poursuivre avec une autre génération'));
 assert.deepEqual(saved(),s);
 button('Ma vie').click();
 const branch=()=>root.walk().find(n=>n.className==='choice branch'&&!n.disabled);
 branch().click();assert.ok(find('branch-confirm'));assert.ok(find('succession-card'));
 const chooser=()=>find('branch-confirm').walk().find(n=>n.tagName==='select');
 assert.equal(chooser().value,first.id);chooser().value=second.id;chooser().handlers.change();
 button('Annuler').click();assert.deepEqual(saved(),s);assert.ok(!find('branch-confirm'));
 branch().click();chooser().value=second.id;chooser().handlers.change();
 button('Patrimoine').click();button('Ma vie').click();assert.equal(chooser().value,second.id);
 button('Confirmer la branche').click();
 const n=saved();assert.equal(n.year,1939);assert.equal(n.actorId,second.id);assert.equal(n.successions.at(-1).successorId,second.id);assert.ok(E.validate(n));
 button('Consulter le bilan de Louise').click();
 assert.ok(root.walk().some(n=>n.textContent==='Le récit s’est poursuivi avec '+second.name+'.'));
 button('Voir les successions').click();
 assert.ok(root.walk().some(n=>n.textContent==='Successions enregistrées'));
});
