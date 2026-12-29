import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {relationTargets,relationQuota,resolveRelation} from '../docs/relations.mjs';
import {loveChoice,loveState} from '../docs/sentiments.mjs';
import {answerMessage,incoming} from '../docs/nouvelles.mjs';
function start(seed='messages'){
 let s=E.create('Louise','f','village','aise');
 s.sideStory.seed=s.relations.seed=seed;return s;
}
function step(s,family=false){
 const choices=E.currentEvent(s).choices;
 const i=family?choices.findIndex(c=>['partner','child','expand'].includes(c.familyAction)&&E.available(s,c)):-1;
 return E.choose(s,s.year,i>=0?i:choices.findIndex(c=>!c.familyAction&&E.available(s,c)));
}
function until(s,y){while(s.year<y)s=step(s);return s}
const reload=s=>E.importRun([],JSON.stringify(s))[0];
test('courrier stable, facultatif, visible après import, quotas et affinité',()=>{
 let s=until(start(),1890);while(!incoming(s))s=step(s);
 const m=incoming(s);assert.deepEqual(incoming(reload(s)),m);
 const no=answerMessage(s,m,2);assert.deepEqual(no.stats,s.stats);
 const yes=answerMessage(s,m,0);assert.equal(yes.year,s.year);assert.deepEqual(relationQuota(yes),relationQuota(s));
 assert.throws(()=>answerMessage(yes,m,0));assert.throws(()=>answerMessage(step(s),m,0));
 assert.ok(!s.inbox);assert.equal(incoming(reload(yes)).answer.label,m.options[0].label);
 const a=step(yes),b=step(s);
 const score=r=>relationTargets(r).find(t=>t.id===m.targetId).score;
 assert.equal(score(a)-score(b),m.options[0].bond);
 assert.ok(a.journal.at(-1).echoes.some(t=>t.includes(m.title)));
 assert.ok(E.validate(reload(resolveRelation(a,a.year,a.actorId,m.targetId,'news'))));
 for(const edit of [r=>r.inbox.push(r.inbox[0]),r=>r.inbox[0].cost++,r=>r.inbox[0].targetId='absent',r=>r.inbox[0].bond++]){
  const n=structuredClone(a);edit(n);assert.equal(E.validate(n),false);
 }
});
test('les fiançailles peuvent aboutir à une vraie demande, sans mariage imposé',()=>{
 let s=until(start(),1905);
 const act=(a,place)=>{s=loveChoice(s,s.year,s.actorId,a,place);s=step(s)};
 act('meet','amis');const pref=loveState(s).contact.preference;
 act(pref);act(pref);act('declare');act('engage');
 const m=incoming(s);assert.equal(m.kind,'proposal');
 const wait=answerMessage(s,m,1);assert.equal(loveState(wait).stage,'engaged');assert.ok(E.validate(wait));
 const yes=answerMessage(s,m,0);assert.equal(loveState(yes).partner.id,m.targetId);assert.ok(E.validate(reload(step(yes))));
 assert.throws(()=>answerMessage(yes,m,0));
});
test('dispute suivie d’une réconciliation et conseils à un enfant',()=>{
 const seen=new Set();
 for(let i=0;i<4;i++){
  let s=start('vie'+i);
  while(!s.ended){
   const m=incoming(s);
   if(m){
    seen.add(m.kind);
    const n=answerMessage(s,m,m.kind==='tension'?1:0);
    if(m.kind==='advice'){
     const stat=x=>x.family.find(q=>q.id===m.targetId).stats.savoir;
     assert.ok(stat(n)>=stat(s));
    }
    assert.ok(E.validate(n),s.year+' '+m.kind);s=n;
   }
   s=step(s,true);
  }
  assert.ok(E.validate(reload(s)));
 }
 for(const k of ['parent','advice','news','invite','peace'])assert.ok(seen.has(k),k);
});
test('aide entre frère et sœur, contrôle du paiement personnel et du refus',()=>{
 let s=start('fratrie');
 while(s.year<1928)s=step(s,true);
 const kids=E.childrenOf(s);
 assert.ok(kids.length>=2);
 s=E.switchPerson(s,kids[0].id);
 while(!s.ended&&incoming(s)?.kind!=='support')s=step(s);
 const m=incoming(s);assert.equal(m?.kind,'support');
 E.activePerson(s).cash=0;assert.throws(()=>answerMessage(s,m,0));
 E.activePerson(s).cash=100;
 const receiver=x=>x.family.find(p=>p.id===m.targetId).cash;
 const n=answerMessage(s,m,0);
 assert.equal(100-E.activePerson(n).cash,receiver(n)-receiver(s));
 assert.ok(E.validate(reload(step(n))));
});
