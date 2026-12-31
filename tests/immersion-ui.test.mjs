import {enableCareerLife} from '../docs/career-life.mjs';
import {enableSocial} from '../docs/social-rules.mjs';
import {enableLivingRhythm} from '../docs/equilibre.mjs';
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


import {historicalIllustration} from '../docs/illustrations-histoire.mjs';
test('une année immersive présente le tableau annuel, le décor, les activités repliables et la décision',async()=>{
 const root=new Node('main'),data=new Map();
 let state=E.create('Louise','f','paris','aise');
 while(state.year<1936)state=E.choose(state,state.year,E.currentEvent(state).choices.findIndex(c=>E.available(state,c)));
 data.set('vivre-histoire-v01',JSON.stringify({runs:[state],active:state.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const get=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 const before=saved();
 const page=get('paper'),order=page.children.map(n=>n.className);
 assert.ok(order.indexOf('year-guide')<order.indexOf('story-spread'));
 assert.ok(order.indexOf('historical')<order.indexOf('daily-domains'));
 assert.ok(order.indexOf('annual-heading')<order.indexOf('life-profile'));
 assert.equal(get('opening-story').walk().find(n=>n.tagName==='img').src,historicalIllustration(1936).src);
 assert.ok(get('story-spread').walk().some(n=>n.textContent===E.currentEvent(before).title));
 const groups=get('daily-grid').children;
 assert.equal(groups.length,4);
 assert.ok(groups.every(n=>n.tagName==='details'&&!n.open));
 assert.equal(get('daily-grid').walk().filter(n=>n.className==='daily-tile').length,18);
 assert.equal(get('annual-metrics').children.length,3);
 button('Déplier les infos').click();
 assert.ok(groups.every(n=>n.open));
 button('Les nouvelles de 1936').click();
 assert.equal(get('historical').open,true);
 assert.equal(get('historical').walk().find(n=>n.tagName==='img').src,historicalIllustration(1936).src);
 for(const label of ['Mon quartier','La garde-robe familiale','Information et communication','Mes déplacements','Hygiène et soins','À table !','Mes loisirs et mes vacances','Les commerces','Mon logement','Mon foyer · enfants, temps et budget','Mon parcours scolaire et professionnel','Ma famille','Les étapes de ma vie','Fêtes et événements familiaux','Ma vie sociale','Mes biens et souvenirs','Cartes postales de l’époque']){
  button(label).click();
  assert.ok(!get('daily-grid'),label);
  button('Ma vie').click();
  assert.ok(get('daily-grid'),label);
 }
 assert.deepEqual(saved(),before);
 button('Replier les infos').click();
 assert.ok(get('story-spread')&&get('daily-grid'));
 assert.equal(get('historical').open,false);
 assert.ok(get('daily-grid').children.every(n=>!n.open));
 button('Vivre l’actualité de 1936').click();
 assert.equal(get('historical').open,true);
 button('Imaginer une journée de congé accessible').click();
 assert.equal(saved().actualite.plan.choiceId,'1');
 assert.ok(get('historical').open);
 button('Annuler la réponse prévue').click();
 assert.equal(saved().actualite.plan,null);
 button('Voir la décision de 1936').click();
 const choice=root.walk().find(n=>n.className==='choice'&&!n.disabled);
 choice.click();
 assert.deepEqual(saved(),enableCareerLife(enableSocial(enableLivingRhythm(before))));
 button('Passer en 1937').click();
 assert.equal(saved().year,1937);
 assert.equal(get('opening-story').walk().find(n=>n.tagName==='img').src,historicalIllustration(1937).src);
 assert.ok(E.validate(saved()));
 button('Journal').click();
 const album=root.walk().find(n=>n.className?.includes('historical-album'));assert.ok(album);
 assert.ok(album.walk().some(n=>n.tagName==='img'&&n.src===historicalIllustration(1936).src));
 assert.ok(!album.walk().some(n=>n.tagName==='h3'&&n.textContent.startsWith('1937 ·')));
});
