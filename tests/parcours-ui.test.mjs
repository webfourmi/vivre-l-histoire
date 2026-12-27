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

import {enroll} from '../docs/metiers.mjs';
const pick=(s,id)=>enroll(s,s.year,s.actorId,id);
function advance(s,y){while(s.year<y){const choices=E.currentEvent(s).choices;const wanted=choices.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));s=E.choose(s,s.year,wanted<0?choices.findIndex(c=>E.available(s,c)):wanted)}return s}
function adult(sex='f',region='paris'){const s=advance(E.create('Camille',sex,region,'aise'),1906);for(const k of ['savoir','habilete','liens'])s.stats[k]=E.activePerson(s).stats[k]=80;return s}
test('parcours distincts, reconversion, dépliage sans effet sur la sauvegarde',async()=>{
 const root=new Node('main'),data=new Map();
 let state=pick(adult(),'medecine');
 state=pick(advance(state,1907),'vente');
 state=pick(advance(state,1909),'dentiste');
 state=advance(state,1910);
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];

 const read=()=>root.walk();
 const has=label=>read().some(n=>n.textContent.includes(label));
 const get=cl=>read().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 const before=saved();
 button('Déplier les infos').click();
 assert.equal(get('life-profile').open,true);
 assert.equal(get('fold optional-list').open,true);
 button('Replier les infos').click();
 assert.equal(get('life-profile').open,false);
 assert.equal(get('fold optional-list').open,false);
 assert.ok(get('annual-link'));
 button('Mon parcours scolaire et professionnel').click();
 const logs=read().filter(n=>n.className==='fold path-history');
 assert.equal(logs.length,2);
 assert.ok(logs[0].walk().some(n=>n.textContent.includes('Approfondir la lecture et le calcul')));
 assert.ok(logs[1].walk().some(n=>n.textContent.includes('Formation interrompue')));
 assert.ok(has('Métier conservé pendant la reconversion · Vendeuse'));
 assert.ok(has('Début du métier · Vendeuse'));
 assert.ok(!has('Début du métier · Chirurgienne-dentiste'));
 assert.equal(get('course-progress').value,1);
 assert.equal(get('course-progress').max,4);
 assert.equal(get('fold catalogue').open,false);
 button('Voir les métiers de mon projet').click();
 assert.ok(!read().some(n=>n.textContent==='Choisir cette formation'));
 assert.equal(read().filter(n=>n.className==='job-card').length,5);
 assert.equal(get('fold catalogue').open,true);
 button('Déplier les infos').click();
 assert.ok(logs.every(l=>l.open));
 button('Replier les infos').click();
 assert.ok(logs.every(l=>!l.open));
 assert.deepEqual(saved(),before);
 button('Ma vie').click();
 assert.ok(!read().some(n=>n.textContent.startsWith('Choisir un métier')));
 assert.ok(has('Formation en cours · Chirurgienne-dentiste'));
 button('Mon parcours scolaire et professionnel').click();
 button('Changer de parcours professionnel').click();
 const area=get('project-editor').walk().find(n=>n.tagName==='select');
 area.value='Artisanat';area.handlers.change();
 button('Choisir cette formation').click();
 assert.ok(has('Cette inscription interrompt ta formation de Chirurgienne-dentiste'));
 button('Annuler').click();
 assert.deepEqual(saved(),before);
 button('Choisir cette formation').click();button('Confirmer la réorientation').click();
 assert.equal(saved().year,1910);assert.equal(saved().vocations.length,4);
 assert.equal(E.activePerson(saved()).careerSector,'Artisanat');
 assert.ok(has('Métier conservé pendant la reconversion · Vendeuse'));
 assert.ok(E.validate(saved()));
});
