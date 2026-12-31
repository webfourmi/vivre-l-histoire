// Fictional family demography: calibrated against broad French fertility trends,
// not a claim that each household follows the period total fertility rate.
import {seededRandom,generateGiven,makeIdentity} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {parentBirth} from './proches.mjs';
import {socialRules} from './social-rules.mjs';
import {lastYear} from './calendrier.mjs';
const get=(s,id)=>s.family.find(p=>p.id===id);
export function periodFamilySize(y){
 return y<1900?3.38:y<1914?2.89:y<1930?2.38:y<1940?2.06:2.05;
}
export function siblingProposal(s,actorId=s.actorId,y=s.year){
 const p=get(s,actorId);
 if(!socialRules(s,y)||y>=lastYear(s)||!p?.stats||y-p.birthYear>=18||p.parents.length!==2)return null;
 const parents=p.parents.map(id=>get(s,id)),mother=parents.find(q=>q?.sex==='f'),father=parents.find(q=>q?.sex==='m');
 if(!mother||!father||parents.some(q=>q.deathYear!==null&&q.deathYear<=y||q.unionEnd!==undefined&&q.unionEnd<y+1))return null;
 const birth=q=>q.birthYear??parentBirth(s,q.id),age=y-birth(mother);
 if(age<21||age>=44)return null;
 const kids=s.family.filter(q=>q.birthYear!==null&&q.birthYear<=y&&p.parents.every(id=>q.parents.includes(id)));
 const first=Math.min(...kids.map(q=>q.birthYear)),last=Math.max(...kids.map(q=>q.birthYear));
 if(y+1-last<2)return null;
 const seed=sideSeed(s)+'|fratrie|'+p.parents.slice().sort().join('|');
 const avg=periodFamilySize(first),draw=seededRandom(seed)();
 // Variability around a declining mean; explicitly permits only children.
 const target=Math.max(1,Math.min(6,Math.round(avg+(draw-.5)*5+(s.region==='village'?.25:0))));
 if(kids.length>=target)return null;
 const chance=(y>=1914&&y<=1918?.18:y>=1940?.24:.58)*(age>=39?.45:age>=35?.75:1);
 const rng=seededRandom(seed+'|'+y);
 if(rng()>=chance)return null;
 const sex=rng()<.5?'f':'m',year=y+1;
 const identity=makeIdentity(generateGiven(sex,Math.min(year,1939),s.region,rng),father.surname??p.surname??'');
 return {id:'fratrie-'+p.parents[0]+'-'+year,...identity,sex,birthYear:year,parents:[...p.parents]};
}
export function validSibling(s,p){
 if(p.demographic!==true||p.additional!==undefined||p.role!=='Enfant'||!p.stats||p.parents.length!==2)return false;
 const j=s.journal[p.birthYear-1885];
 if(!j||!j.echoes.includes('Naissance familiale · '+p.name+'.'))return false;
 const proposal=siblingProposal(s,j.actorId,p.birthYear-1);
 return !!proposal&&['id','name','sex','birthYear'].every(k=>p[k]===proposal[k])&&p.parents.join('|')===proposal.parents.join('|')&&
 !s.family.some(q=>q.id!==p.id&&q.birthYear===p.birthYear&&p.parents.every(id=>q.parents.includes(id)));
}
