import {risquesV0123} from './regles-v0123.mjs';
import {elderQuotients} from './aines-data.mjs';
import {historicalQuotients} from './mortalite-data.mjs';
import {seededRandom} from './names.mjs';
import {occupation} from './metiers.mjs';
import {workMode} from './etapes-vie.mjs';
import {sideSeed} from './personal-events.mjs';

export const riskSources=[
 ['INED · Publication des tables de mortalité françaises (2001)','https://www.ined.fr/fr/publications/editions/donnees-statistiques/tables-de-mortalite-francaises-cdrom'],
 ['INED · Vallin et Meslé, tables françaises de mortalité (annexe I)','https://www.lifetable.de/File/GetDocument/data/FRA/FRA000018061997CU1.pdf'],
 ['INSEE · Mortalité infantile depuis 1901','https://www.insee.fr/fr/statistiques/3560308'],
 ['Institut Pasteur · Épidémies et pandémies, dont 1918','https://www.pasteur.fr/fr/en-ce-moment/nos-actualites/dossiers/epidemies-pandemies-une-histoire-sans-fin-une-question-pour-la-recherche-les-citoyens-et-la-societe'],
 ['Institut Pasteur · BCG en 1921','https://www.pasteur.fr/fr/en-ce-moment/nos-actualites/actualites/vaccin-bcg-il-y-100-ans-la-premiere-vaccination-contre-la-tuberculose'],
 ['Institut Pasteur · Anatoxine diphtérique en 1923','https://www.pasteur.fr/fr/en-ce-moment/nos-actualites/actualites/diphterie-il-y-100-ans-le-premier-vaccin-base-danatoxines-bacteriennes'],
 ['Vie publique · Loi du 9 avril 1898 sur les accidents du travail','https://www.vie-publique.fr/eclairage/19409-chronologie-evolution-du-regard-sur-les-personnes-handicapees']
];
export const riskModes={gentle:'Aléas sans décès',historical:'Aléas avec décès possibles'};
export const riskLabels={infant:'Maladie de la petite enfance',infection:'Maladie infectieuse',flu:'Grippe de 1918',tb:'Tuberculose',diphtheria:'Diphtérie',accident:'Accident domestique',work:'Accident lié au travail',street:'Accident de déplacement',shortage:'Affaiblissement en période de pénuries',fatal:'Décès inattendu',protected:'Épreuve grave · lignée protégée'};
export function historicalMortality(year,sex,age){
 if(!Number.isInteger(year)||year<1884||year>1945||!['m','f'].includes(sex)||!Number.isInteger(age)||age<0||age>92)return null;
 const n=age===0?1:age<5?4:5;
 const q=age<50?historicalQuotients[sex][year-1884][age<5?(age===0?0:1):Math.floor(age/5)+1]:elderQuotients[sex][year-1884][Math.floor((age-50)/5)];
 return {probability:1-(1-q)**(1/n),quotient:q,years:n,ageGroup:age===0?'Moins d’un an':age<5?'1–4 ans':Math.floor(age/5)*5+'–'+(Math.floor(age/5)*5+4)+' ans'};
}
export function riskMembers(s){
 return s.family.filter(p=>p.deathYear===null&&Number.isInteger(p.birthYear)&&p.birthYear<=s.year&&
 (p.stats||p.role==='Conjoint'&&p.unionEnd===undefined&&p.joinedYear<s.year&&s.family.some(q=>q.id===p.partnerId&&q.deathYear===null))).sort((a,b)=>a.id.localeCompare(b.id));
}
export function canRiskSwitch(s){return !s.ended;}
export function setRiskMode(s,mode){
 if(!canRiskSwitch(s)||!Object.hasOwn(riskModes,mode))throw Error('Réglage des aléas indisponible.');
 const n=structuredClone(s);
 if(!n.risks)n.risks={from:s.year,seed:sideSeed(s),mode,history:[]};
 else n.risks.mode=mode;
 return n;
}
export function riskProfile(s,p){
 const age=s.year-p.birthYear,ref=historicalMortality(s.year,p.sex,age);
 if(!ref)return null;
 const job=occupation(s,p.id).work?.job,physical=p.stats&&workMode(s,p.id)!=='retired'&&['Agriculture','Industrie','Artisanat','Marine'].includes(job?.sector);
 const weak=p.stats?.sante<35, tired=p.stats?.energie<30;
 const illness=Math.min(.32,(age<5?.14:age>=55?.13:.065)+(weak?.065:0)+(s.year===1918?.14:0)+(s.year>=1940&&s.year<=1944?.055:0));
 const accident=age<4?.015:physical?(tired?.09:.065):s.region==='paris'?.035:.025;
 const eligibleSuccessor=s.family.some(q=>q.id!==p.id&&q.stats&&q.deathYear===null&&q.birthYear<=s.year-6);
 const protectedLife=p.id===s.actorId&&!eligibleSuccessor;
 return {p,age,ref,illness,accident,physical,protectedLife,gameDeath:s.risks?.mode==='historical'&&!protectedLife?ref.probability:0};
}
// Separate seeded streams per member and year. Never redraw on preview or import.
function draw(s,p,key){return seededRandom(s.risks.seed+'|alea-v1|'+s.year+'|'+p.id+'|'+key)();}
export function riskEvent(s){
 if(!s.risks||s.year<s.risks.from||s.ended)return null;
 const candidates=[];
 for(const p of riskMembers(s)){
  const profile=riskProfile(s,p),{ref,age,illness,accident,physical,protectedLife}=profile;
  const priority=draw(s,p,'priority'),fatal=draw(s,p,'fatal')<ref.probability;
  let kind;
  if(fatal&&s.risks.mode==='historical')kind=protectedLife?'protected':'fatal';
  else if(draw(s,p,'illness')<illness){
   kind=s.year===1918?'flu':age<5?'infant':s.year>=1940&&s.year<=1944&&draw(s,p,'context')<.45?'shortage':age>=15&&draw(s,p,'context')<.25?'tb':age>=5&&age<15&&draw(s,p,'context')<(s.year<1923?.25:.12)?'diphtheria':'infection';
  }else if(draw(s,p,'accident')<accident)kind=physical?'work':age>=6&&s.region==='paris'?'street':'accident';
  if(kind)candidates.push({year:s.year,personId:p.id,kind,severity:kind==='fatal'?'fatal':['protected','tb','diphtheria'].includes(kind)||draw(s,p,'severity')<.25?'grave':'modere',priority,mode:s.risks.mode});
 }
 // Limit narrative load: one incident a year; fatal draws have priority.
 candidates.sort((a,b)=>Number(b.kind==='fatal')-Number(a.kind==='fatal')||a.priority-b.priority||a.personId.localeCompare(b.personId));
 if(!candidates.length)return null;
 const {priority,...record}=candidates[0];return record;
}
export function riskText(s,r){
 const name=s.family.find(p=>p.id===r.personId)?.name??'Un proche';
 const notes={infant:'Une maladie éprouve le jeune enfant. Le foyer doit s’adapter.',infection:'La maladie perturbe les activités et le repos.',flu:'La pandémie de grippe touche la vie quotidienne. Cet épisode particulier est fictif.',tb:'Dans cet épisode fictif, une tuberculose perturbe durablement le quotidien. '+(r.year>=1921?'Le BCG est utilisé pour la première fois en 1921 ; cela ne signifie pas que tous les habitants sont protégés.':'La vaccination BCG n’existe pas encore.'),diphtheria:'Dans cette fiction, la diphtérie éprouve un enfant. '+(r.year>=1923?'La découverte de l’anatoxine diphtérique en 1923 ouvre une nouvelle étape de la prévention.':'L’anatoxine diphtérique n’est pas encore découverte.'),accident:'Un accident survient dans les gestes de tous les jours.',work:'Une blessure interrompt le travail. '+(r.year>=1898?'La loi de 1898 organise la réparation des accidents du travail, selon ses conditions.':'La protection des travailleurs reste limitée avant la loi de 1898.'),street:'Un accident survient lors d’un déplacement.',shortage:'Les restrictions de la période fragilisent la vie du foyer.',fatal:'Le décès est fictif, tiré à partir de la mortalité toutes causes. La cause précise n’est pas déterminée.',protected:'L’épreuve est non mortelle : aucun autre proche jouable ne peut assurer la continuité de la saga.'};
 return {title:riskLabels[r.kind],name,description:notes[r.kind],severity:r.severity==='grave'?'Grave':r.severity==='fatal'?'Décès':'Modéré'};
}
export function validateRisks(s){
 if(!Object.hasOwn(s,'risks'))return true;
 const r=s.risks;
 if(!r||!Number.isInteger(r.from)||r.from<1884||r.from>Math.min(s.year,1945)||typeof r.seed!=='string'||!r.seed||r.seed.length>300||!Object.hasOwn(riskModes,r.mode)||!Array.isArray(r.history)||r.history.length>62)return false;
 let previous=r.from-1;
 for(const e of r.history){
  const p=s.family.find(q=>q.id===e?.personId);
  if(!p||!Number.isInteger(e.year)||e.year<=previous||e.year>=s.year||!Number.isInteger(p.birthYear)||p.birthYear>e.year||p.deathYear!==null&&p.deathYear<e.year||!Object.hasOwn(riskLabels,e.kind)||!Object.hasOwn(riskModes,e.mode)||!['modere','grave','fatal'].includes(e.severity))return false;
  if((e.kind==='fatal')!==(e.severity==='fatal')||e.kind==='fatal'&&(e.mode!=='historical'||p.deathYear!==e.year)||e.kind==='protected'&&(e.mode!=='historical'||e.severity!=='grave')||e.kind==='flu'&&e.year!==1918||e.kind==='shortage'&&(e.year<1940||e.year>1944))return false;
  if(!s.journal[e.year-1884]?.echoes.includes('Aléa · '+(risquesV0123[e.kind]??riskLabels[e.kind])+' · '+p.name+'.'))return false;
  previous=e.year;
 }
 return true;
}
