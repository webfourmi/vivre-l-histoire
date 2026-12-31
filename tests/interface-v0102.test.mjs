import {leisure} from '../docs/loisirs.mjs';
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
test('accueil sans doublon, saison et confirmation actualisées, quatre groupes sociaux et conjoint unique',async()=>{
 let s=E.create('Louise','f','paris','aise');
 const step=(s,want)=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&(!want||c.familyAction===want)));
 while(s.year<1907)s=step(s);s=step(step(s,'partner'),'child');while(s.year<1920)s=step(s);
 s.stats.liens=E.activePerson(s).stats.liens=80;s.stats.reserve=100;
 const spouse=E.partnerOf(s),child=E.childrenOf(s)[0],root=new Node('main'),data=new Map();
 data.set('vivre-histoire-v01',JSON.stringify({runs:[s],active:s.id}));
 globalThis.localStorage={getItem:k=>data.get(k)??null,setItem:(k,v)=>data.set(k,v)};
 globalThis.document={querySelector:q=>root,createElement:t=>new Node(t),addEventListener(){},createTextNode:t=>Object.assign(new Node('#text'),{textContent:t})};
 globalThis.window={addEventListener(){},scrollTo(){}};
 Object.defineProperty(globalThis,'navigator',{configurable:true,value:{onLine:false}});
 await import('../docs/ui.mjs');
 const button=t=>{const b=root.walk().find(n=>n.tagName==='button'&&n.textContent===t);assert.ok(b,t);return b};
 const saved=()=>JSON.parse(data.get('vivre-histoire-v01')).runs[0];
 const get=cl=>root.walk().find(n=>n.className===cl);
 button('Reprendre ma vie').click();
 const guide=get('year-guide'),children=guide.children;
 const pos=f=>children.findIndex(f),decision=pos(n=>n.className==='annual-link'),budget=pos(n=>n.className==='annual-budget'),resources=pos(n=>n.textContent==='Gérer les ressources'),season=pos(n=>n.textContent==='Mon année au fil des saisons'),plans=pos(n=>n.className==='fold annual-plan');
 assert.ok(decision<budget&&budget<resources&&resources<season&&season<plans);
 assert.ok(!get('resource-panel'));assert.equal(root.walk().filter(n=>n.className==='annual-budget').length,1);
 get('choice').click();button('Mon année au fil des saisons').click();
 const action=t=>{const b=root.walk().find(n=>n['aria-label']?.endsWith(' · '+t));assert.ok(b,t);b.click()};
 for(const name of ['Hiver','Printemps','Été','Automne']){button(name).click();const o=leisure(saved()).offers.find(x=>x.season===name&&!x.blocked&&x.cost===0);assert.ok(o,name);action(o.title);}
 assert.ok(root.walk().some(n=>n.textContent==='4/4 activités prévues'));
 button('Retour à ma vie').click();assert.ok(get('year-confirm'));assert.equal(get('year-confirm').walk().filter(n=>n.className==='plan-row').length,4);
 const optional=get('fold optional-list');optional.open=true;
 button('Vie sociale').click();const groups=()=>root.walk().filter(n=>n.className==='fold social-group');
 assert.equal(groups().length,4);assert.ok(groups().every(n=>n.tagName==='details'));
 const partner=()=>groups().find(n=>n.children[0].textContent.startsWith('Conjoint'));
 const kid=groups().find(n=>n.children[0].textContent.startsWith('Enfants'));
 assert.ok(kid.walk().some(n=>n.textContent===child.name));
 assert.equal(root.walk().filter(n=>n.className==='relation-card'&&n['data-relation-id']===spouse.id).length,1);
 assert.ok(partner().walk().some(n=>n.textContent==='Se séparer'));
 const moment=partner().walk().find(n=>n.textContent==='Passer un moment à deux');assert.ok(moment);partner().open=true;moment.click();
 assert.equal(saved().relations.entries.length,1);assert.equal(partner().open,true);
 assert.ok(partner().walk().some(n=>n.textContent==='Échange déjà réalisé cette année.'));
 button('Retour à ma vie').click();assert.ok(get('fold optional-list').open);assert.ok(get('fold optional-list').walk().some(n=>n.textContent.includes('1 famille / 0 entourage')));
 assert.ok(get('year-confirm'));button('Passer en 1921').click();assert.equal(saved().leisure.history.length,4);assert.deepEqual(saved().leisure.plans,[]);assert.ok(E.validate(saved()));
 assert.ok(root.walk().some(n=>n.textContent==='0/4 activités saisonnières prévues'));
});
