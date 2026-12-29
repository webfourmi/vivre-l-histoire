import test from 'node:test';
import assert from 'node:assert/strict';
import * as E from '../docs/engine.mjs';
import {enableBalance,vitalityPercent} from '../docs/equilibre.mjs';
import {activateTreasury} from '../docs/ressources.mjs';
import {jobs,enroll,access} from '../docs/metiers.mjs';
import {careerStatus} from '../docs/carrieres.mjs';
import {timeUse,planHome} from '../docs/foyer.mjs';
import {annualPlan} from '../docs/annual-plan.mjs';
const go=(s,y)=>{while(s.year<y)s=E.choose(s,s.year,E.currentEvent(s).choices.findIndex(c=>E.available(s,c)));return s};
test('jauges nulles : rémunération réduite, repos gratuit et état valide',()=>{
 let s=go(enableBalance(activateTreasury(E.create('Louise','f','paris','aise'))),1902);
 s=enroll(s,s.year,s.actorId,jobs.find(x=>x.id==='vente'&&!access(s,x).errors.length).id);s=go(s,1905);
 for(const k of ['energie','sante'])s.stats[k]=E.activePerson(s).stats[k]=0;
 const c=careerStatus(s);assert.equal(c.capacity,40);assert.ok(c.pay<c.normalPay);
 s=planHome(s,s.year,s.actorId,'time',s.actorId,'rest');
 const i=E.currentEvent(s).choices.findIndex(c=>E.available(s,c)),preview=annualPlan(s,i),n=E.choose(s,s.year,i);
 assert.equal(n.professional.entries.at(-1).capacity,40);assert.ok(n.stats.energie>0&&n.stats.sante>0);assert.equal(n.treasury.cash,preview.balance);assert.ok(E.validate(n));
});
