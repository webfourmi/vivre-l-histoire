import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {relatives,mailOptions,mailState,mailText} from '../docs/correspondance.mjs';
import {lineageTimeline,lifeSummary} from '../docs/bilan.mjs';
function step(s){
 const opts=E.currentEvent(s).choices;
 const i=opts.findIndex(c=>['partner','child'].includes(c.familyAction)&&E.available(s,c));
 return E.choose(s,s.year,i<0?opts.findIndex(c=>E.available(s,c)):i);
}
function advance(s,y){while(s.year<y)s=step(s);return s}
const base=region=>E.continue1940(advance(E.create('Louise','f',region??'paris','aise'),1940));
const act=(s,target,action)=>E.chooseMail(s,s.year,s.actorId,target,action);
test('aucune modification forcée, reprise tardive et verrous de date',()=>{
 const old=base(),before=structuredClone(old);
 assert.deepEqual(E.migrate(old),before);assert.equal(old.mail,undefined);
 assert.ok(relatives(old).some(p=>p.id==='spouse'));
 const n=act(old,'spouse','depart');assert.deepEqual(old,before);assert.equal(n.year,1940);assert.deepEqual(n.journal,old.journal);
 assert.throws(()=>act(n,'p1','depart'));assert.throws(()=>act(n,'spouse','carte'));
 assert.throws(()=>E.chooseMail(n,1941,'p0','spouse','lettre'));assert.throws(()=>act(old,'p0','depart'));
 assert.throws(()=>act(old,'absent','depart'));assert.ok(E.validate(n));
 const later=advance(old,1943);assert.ok(E.validate(act(later,'p1','depart')));assert.throws(()=>act(step(later),'p1','depart'));
 const done=advance(old,1946);assert.ok(E.validate(done));assert.equal(done.mail,undefined);assert.equal(done.objects.some(o=>o.id==='courrier-1945'),false);
});
test('réponse au tour suivant, retrouvailles, récit, souvenir unique et transmissible',()=>{
 let s=base('village');const kid=E.childrenOf(s)[0];s=step(act(s,kid.id,'depart'));
 s=act(s,kid.id,'lettre');const letter=s.mail.at(-1);
 assert.equal(mailText(s,letter).reply,null);assert.ok(E.validate(s));
 s=step(s);assert.match(mailText(s,letter).reply,/mûres/);assert.equal(mailState(s).received.length,1);
 assert.throws(()=>act(s,kid.id,'retour'));s=advance(s,1944);
 assert.equal(mailOptions(s,kid.id).find(c=>c.id==='retour').delta.bienetre,6);
 s=step(act(s,kid.id,'retour'));assert.equal(mailState(s).reunion.year,1944);
 assert.throws(()=>act(s,kid.id,'lettre'));s=step(act(s,kid.id,'memoire'));
 assert.ok(s.ended);assert.ok(E.validate(s));assert.equal(s.objects.filter(o=>o.id==='courrier-1945').length,1);
 assert.ok(lineageTimeline(s,kid.id,'Famille').some(e=>e.id==='reponse-1941'&&e.year===1942));
 s=E.transferObject(s,'courrier-1945',kid.id);assert.ok(E.validate(s));assert.ok(lifeSummary(s,kid.id).received.some(t=>t.objectId==='courrier-1945'));
 assert.deepEqual(E.importBackup([],JSON.stringify(E.exportBackup([s])))[0].mail,s.mail);
});
test('le changement de personnage ne double pas les actions, le destinataire peut répondre',()=>{
 let s=base();const [a,b]=E.childrenOf(s);s=act(s,a.id,'depart');s=E.switchPerson(s,a.id);
 assert.throws(()=>act(s,'p0','lettre'));s=step(s);
 const other=E.switchPerson(s,b.id);assert.equal(mailOptions(other,a.id).length,0);assert.equal(mailOptions(other,'p0').length,0);
 s=act(s,'p0','carte');s=E.switchPerson(s,b.id);s=step(s);assert.ok(E.validate(s));
 assert.equal(mailState(s).received[0].actorId,a.id);assert.equal(mailState(s).received[0].targetId,'p0');
 s=advance(s,1946);assert.ok(E.validate(s));assert.equal(s.objects.find(o=>o.id==='courrier-1945').ownerId,'p0');assert.ok(s.journal.at(-1).echoes.some(x=>x.includes('séparément')));
});
test('aucun courrier inventé si les proches attendent et aucune réunion obligatoire',()=>{
 let s=advance(act(base(),'p1','depart'),1944);s=step(act(s,'p1','attendre'));
 assert.equal(mailOptions(s,'p1').find(c=>c.id==='retour').delta.bienetre,3);
 assert.throws(()=>act(s,'p1','lettre'));s=step(act(s,'p1','attendre'));assert.ok(mailState(s).waiting);
 assert.equal(s.objects.some(o=>o.id==='courrier-1945'),false);assert.ok(E.validate(s));
});
test('validation des actions, des personnes et du souvenir à l’import',()=>{
 let s=step(act(base(),'spouse','depart'));s=advance(act(s,'spouse','carte'),1946);
 assert.ok(E.validate(s));
 for(const edit of [n=>n.mail.push(n.mail[0]),n=>n.mail[1].action='retour',n=>n.mail[0].year=1939,n=>n.mail[0].targetId='p0',n=>n.mail[1].targetId='p1',n=>n.mail[1].changes.liens=99,n=>n.objects.pop(),n=>delete n.mail]){
  const n=structuredClone(s);edit(n);assert.equal(E.validate(n),false);assert.throws(()=>E.importRun([],JSON.stringify(n)));
 }
});
test('24 lignées, choix variés et sauvegarde annuelle sans tour supplémentaire',()=>{
 for(let i=0;i<24;i++){
  let s=base(i%2?'paris':'village');const id=relatives(s)[i%relatives(s).length].id;
  while(!s.ended){
   const choices=mailOptions(s,id);
   if(choices.length)s=act(s,id,choices[(s.year+i)%choices.length].id);
   assert.ok(E.validate(s));s=step(s);assert.ok(E.validate(s));s=E.importRun([],JSON.stringify(s))[0];
  }
  assert.equal(s.journal.length,62);assert.equal(new Set(s.mail.map(e=>e.year)).size,s.mail.length);
 }
});
test('quatre envois successifs, quatre échanges distincts conservés à la reprise',()=>{
 for(const action of ['carte','lettre']){
  let s=base();const target=relatives(s)[0].id;
  s=step(act(s,target,'depart'));
  while(s.year<1945)s=step(act(s,target,action));
  const saved=JSON.parse(JSON.stringify(s));
  assert.ok(E.validate(saved));
  const lines=mailState(saved).received.map(e=>mailText(saved,e));
  for(const key of ['body','reply'])assert.equal(new Set(lines.map(l=>l[key])).size,4);
 }
});
