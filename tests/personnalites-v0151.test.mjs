import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {affinity,personality,responses} from '../docs/personnalites.mjs';
import {childProfile,setBudgetPolicy} from '../docs/foyer.mjs';
import {activateEconomy} from '../docs/economie.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {enableLineage} from '../docs/lignees.mjs';
import {loveState,loveChoice,romanticProfile} from '../docs/sentiments.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
function life(){
 const s=E.create('Louise','f','paris','aise');
 s.sideStory.seed=s.relations.seed='vie-0151';
 return enableLineage(setBudgetPolicy(activateTreasury(activateEconomy(s)),'historical'));
}
const year=s=>E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)&&!c.familyAction));
function until(y){let s=life();while(s.year<y)s=year(s);return s}
test('personnalité stable à la lecture, évolutive et propre à chacun',()=>{
 const s=until(1890),p=E.activePerson(s),birth=personality(s,p);
 const other=s.family[0],before=personality(s,other);
 const learned=birth.trait==='Curiosité'?'Patience':'Curiosité';
 const last=s.journal.slice(-3);last.forEach(j=>j.tendency=learned);
 assert.equal(personality(s,p).learned,learned);
 assert.equal(personality(s,p).taste,birth.taste);
 assert.deepEqual(personality(s,other),before);
 delete last[0].tendency;assert.equal(personality(s,p).trait,birth.trait);
 last[0].tendency='trait inventé';assert.ok(!E.validate(s));
});
test('les goûts et le souhait éducatif de l’enfant restent les mêmes',()=>{
 const s=life(),child={id:'f12',role:'Enfant'};
 const a=personality(s,child),b=childProfile(s,child);
 assert.deepEqual([a.birth,a.taste,a.wish],[b.trait,b.taste,b.wish]);
});
test('réserve du conjoint, effet mesuré et refus de modifier le choix initial',()=>{
 const s=until(1906),c={delta:{energie:-6,habilete:6}},mate={name:'René',id:'test'};
 const [r]=responses(s,[c],mate);
 assert.equal(r.delta.liens,-1);assert.match(r.notes.join(' '),/René/);assert.equal(c.delta.liens,undefined);
 assert.ok(!responses(s,[c],null)[0].delta.liens);
});
test('attirance, rencontre ancienne, mariage et import sans changement de personnalité',()=>{
 let s=until(1905);
 const act=(a,place)=>{s=loveChoice(s,s.year,s.actorId,a,place);assert.ok(E.validate(s))};
 act('meet','marche');const c=loveState(s).contact;s=year(s);
 const base=loveState(s).theirs,bond=affinity(s,E.activePerson(s),c);
 act('letter');assert.equal(loveState(s).theirs,base+(c.preference==='letter'?27:16)+bond.bonus);
 const old=structuredClone(s);delete old.love.at(-1).affinityVersion;
 assert.equal(loveState(old).theirs,loveState(s).theirs-bond.bonus);assert.ok(E.validate(old));
 old.love[0].affinityVersion=1;assert.ok(!E.validate(old));
 while(loveState(s).theirs<75){s=year(s);act('date')}
 for(const a of ['declare','engage','marry']){s=year(s);act(a)}
 const copy=E.importRun([],JSON.stringify(s))[0];
 assert.deepEqual(personality(copy,romanticProfile(copy,E.partnerOf(copy))),personality(s,c));
 assert.equal(loveState(copy).theirs,loveState(s).theirs);
});
test('le bilan applique les réactions une seule fois et l’album en garde la trace',()=>{
 let s=until(1890),found=false;
 while(s.year<1905){
  const i=E.currentEvent(s).choices.findIndex(c=>c.notes?.length&&E.available(s,c));
  if(i<0){s=year(s);continue}
  const choice=E.currentEvent(s).choices[i],before=JSON.stringify(s),preview=annualPlan(s,i);
  assert.equal(JSON.stringify(s),before);
  const next=E.choose(s,s.year,i),j=next.journal.at(-1);
  assert.equal(j.tendency,choice.tendency);assert.equal(j.echoes.filter(t=>t===choice.notes[0]).length,1);
  assert.equal(preview.changes.bienetre,next.stats.bienetre-s.stats.bienetre);found=true;break;
 }
 assert.ok(found);
});
