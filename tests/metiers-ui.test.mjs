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
 const cards=()=>root.walk().filter(n=>n.className==='job-card');
 const shortcut=()=>root.walk().find(n=>n.tagName==='button'&&n.textContent.startsWith('Choisir un métier ·'));
 const edit=()=>root.walk().find(n=>n.className==='project-editor');
 function preview(area){
  const sector=edit().walk().find(n=>n.tagName==='select');sector.value=area;sector.handlers.change();
 }
 assert.ok(!shortcut());
 button('Définir mon projet professionnel').click();
 assert.equal(cards().length,0);
 preview('Commerce');assert.equal(cards().length,5);
 button('Enregistrer ce projet').click();assert.equal(saved().year,year);
 button('Ma vie').click();
 const first=shortcut();assert.ok(first);first.click();
 assert.equal(cards().length,Number(first.textContent.match(/\d+/)[0]));
 button('Accueil').click();button('Études et métier').click();
 assert.equal(cards().length,5);assert.ok(edit().hidden);
 assert.ok(cards().every(n=>n.walk().some(t=>t.textContent.startsWith('Commerce ·'))));
 assert.ok(cards().every(n=>n.walk().some(t=>t.tagName==='img'&&t.src.startsWith('cartes/metiers/'))));
 const query=root.walk().find(n=>n.type==='search');query.value='DENTISTE';query.handlers.input();assert.equal(cards().length,0);
 query.value='vendeur';query.handlers.input();assert.equal(cards().length,1);
 button('Choisir cette formation').click();button('Annuler').click();assert.equal(saved().vocations,undefined);
 button('Choisir cette formation').click();button('Confirmer mon choix').click();assert.equal(saved().year,year);assert.equal(saved().vocations[0].jobId,'vente');
 button('Ma vie').click();assert.ok(!shortcut());assert.ok(root.walk().some(n=>n.textContent.includes('Vendeuse')));
 button('Mon parcours scolaire et professionnel').click();
 const before=saved();
 button('Changer de parcours professionnel').click();preview('Santé');assert.equal(cards().length,5);
 assert.ok(root.walk().some(n=>n.textContent.includes('Revenu de départ')));
 button('Annuler le changement').click();assert.deepEqual(saved(),before);
 assert.ok(cards().every(n=>n.walk().some(t=>t.textContent.startsWith('Commerce ·'))));
 assert.ok(cards().every(n=>n.walk().some(t=>t.tagName==='img'&&t.src.startsWith('cartes/metiers/'))));
 // Progression par les véritables contrôles annuels.
 button('Ma vie').click();
 for(let i=0;i<3;i++){const choice=root.walk().find(n=>n.className==='choice'&&!n.disabled);assert.ok(choice);choice.click();root.walk().find(n=>n.className==='advance-year').click()}
 assert.equal(saved().professional.entries.at(-1).amount,400);assert.ok(!shortcut());
 assert.ok(root.walk().some(n=>n.textContent.includes('Revenu professionnel')));
 button('Mon parcours scolaire et professionnel').click();
 assert.ok(root.walk().some(n=>n.textContent.includes('1 an d’expérience')));
 assert.ok(root.walk().some(n=>n.className?.includes('job-state-image')&&n.src==='cartes/metiers/vente.webp'));
 assert.ok(root.walk().some(n=>n.textContent.includes('Historique des revenus professionnels')));
 assert.ok(root.walk().some(n=>n.textContent.includes('Perfectionnement dans ce métier')));
 assert.ok(root.walk().some(n=>n.textContent==='Projet actuel · Commerce'));
 const previousYear=saved().year;button('S’exercer à la vente et aux stocks').click();
 assert.equal(saved().education.at(-1).action,'career-practice');assert.equal(saved().education.at(-1).jobId,'vente');
 assert.equal(saved().year,previousYear);assert.ok(E.validate(saved()));

});
