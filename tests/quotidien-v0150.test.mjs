import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {riskEvent,setRiskMode} from '../docs/aleas.mjs';
class Node{
 constructor(tag){this.tagName=tag;this.children=[];this.handlers={};this.textContent='';this.value='';this.style={}}
 append(...nodes){for(const node of nodes){if(this.tagName==='select'&&node.tagName==='option'&&!this.children.length)this.value=node.value;this.children.push(node)}}
 get lastChild(){return this.children.at(-1)}
 replaceChildren(...nodes){this.children=[];this.append(...nodes)}
 addEventListener(name,fn){this.handlers[name]=fn}
 setAttribute(name,value){this[name]=value}
 scrollIntoView(){}
 click(){if(!this.disabled)this.handlers.click?.({preventDefault(){}})}
 walk(){return [this,...this.children.flatMap(n=>n.walk?.()??[])]}
}
import {dailyScene} from '../docs/scenes-vie.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {setBudgetPolicy} from '../docs/foyer.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {activateEconomy} from '../docs/economie.mjs';
const life=()=>enableLineage(setBudgetPolicy(activateTreasury(activateEconomy(E.create('Louise','f','paris','aise'))),'historical'));
test('scène 1910 · seuls des parents en vie peuvent héberger, pas de crue locale au village',()=>{
 const s=life();s.year=1910;s.age=26;
 for(const id of ['p1','p2']){
  const p=s.family.find(q=>q.id===id);
  assert.equal(dailyScene(s).choice.label,'Passer quelques nuits chez '+p.name);p.deathYear=1909;
 }
 assert.match(dailyScene(s).choice.label,/albums/);
 assert.match(dailyScene({...s,region:'village'}).choice.label,/linge/);
});
test('les réponses du quotidien entrent au journal, sans détourner l’orientation',()=>{
 let s=life();
 while(s.year<1897){
  const ev=E.currentEvent(s),c=ev.choices.at(-1);assert.ok(c.daily&&ev.scene.local);
  s=E.choose(s,s.year,ev.choices.length-1);assert.equal(s.journal.at(-1).choice,c.label);assert.ok(E.validate(s));
 }
 assert.ok(E.currentEvent(s).choices.every(c=>c.track));
});
test('accès mobile aux réponses, confirmation unique même en double appui',async()=>{
 const root=new Node('main'),data=new Map(),initial=life();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[initial],active:initial.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 const get=cl=>root.walk().find(n=>n.className===cl);
 root.querySelector=q=>get(q.slice(1));let target;Node.prototype.scrollIntoView=function(){target=this.className};
 await import('../docs/ui.mjs?ouverture-015');
 root.walk().find(n=>n.textContent==='Reprendre ma vie').click();
 assert.equal(get('opening-stats').children.length,4);get('year-dock').click();assert.equal(target,'choice-intro');
 get('choice').click();const confirm=get('year-dock');assert.equal(confirm.textContent,'Passer en 1885');
 confirm.click();confirm.click();const s=JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 assert.equal(s.year,1885);assert.ok(E.validate(s));
});
