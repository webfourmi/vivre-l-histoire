import {lastYear} from './calendrier.mjs';
import {personalEventById} from './personal-events.mjs';

// Narrative rules, not historical probabilities or inherited biological skills.
const rules=Object.freeze({
 learning:{title:'Un apprentissage qui porte ses fruits',delay:4,delta:{savoir:4},text:'Tu réutilises une notion acquise autrefois.'},
 craft:{title:'Un geste devenu familier',delay:4,delta:{habilete:4},text:'Le temps a donné de l’aisance aux gestes que tu avais pratiqués.'},
 solidarity:{title:'Le souvenir de l’entraide',delay:3,delta:{liens:4,bienetre:2},text:'Le souvenir des services échangés te rappelle l’importance de tes liens.'},
 thrift:{title:'Une marge de précaution',delay:3,delta:{reserve:4},text:'Une habitude de prudence aide le foyer à préserver ses ressources.'},
 strain:{title:'L’écho d’une période exigeante',delay:3,delta:{energie:-3,savoir:2},text:'Tu retiens des leçons de ces efforts, même si les longues journées laissent une fatigue.'},
 rest:{title:'Une habitude de récupération',delay:3,delta:{energie:4,bienetre:2},text:'Tu te rappelles combien il est utile de préserver des moments de repos.'},
 trust:{title:'Une confiance dont tu te souviens',delay:3,delta:{bienetre:3,liens:2},text:'Un ancien échange de confiance reste un point de repère personnel.'},
 distance:{title:'Le souvenir d’un lien distendu',delay:2,delta:{energie:2,liens:-2},text:'Cette ancienne prise de distance t’amène à réfléchir à la place des liens dans ta vie.'},
 inheritance:{title:'Un souvenir transmis reprend vie',delay:2,delta:{savoir:3,bienetre:3},text:'Tu repenses à l’objet reçu et à ce qu’il raconte de ton foyer.'}
});
// Frozen source signatures: future editorial changes must not invalidate previously saved echoes.
const annualGroups={
 1896:{"title":"Apprendre à choisir","choices":{"Approfondir la lecture et le calcul":"learning","Observer un artisan pendant ton temps libre":"craft","Écouter les conseils de plusieurs proches":"solidarity"}},
 1897:{"title":"Après les années d'instruction obligatoire","choices":{"Chercher un moyen de poursuivre les études":"strain","Apprendre un métier auprès d'un artisan":"craft","Participer aux tâches du foyer tout en étudiant chez toi":"solidarity"}},
 1901:{"title":"S'associer","choices":{"Contribuer à un cercle de lecture":"learning","Proposer une activité pratique":"craft","Conserver du temps pour les tiens":"rest"}},
 1902:{"title":"Faire ses premiers pas","choices":{"Approfondir une formation":"strain","Chercher du travail dans ton domaine":"craft","Miser sur le réseau familial":"solidarity"}},
 1906:{"title":"Prendre sa place","choices":{"Consolider une activité et des revenus":"thrift","T'instruire pour ouvrir d'autres portes":"learning","Retrouver un rythme plus équilibré":"rest"}},
 1910:{"title":"Faire face aux imprévus","choices":{"Organiser l'entraide avec le voisinage":"solidarity","Limiter les dépenses évitables":"thrift"}},
 1912:{"title":"Ce que l'on peut apprendre","choices":{"Développer une compétence nouvelle":"craft"}},
 1916:{"title":"Une longue attente","choices":{"Préserver la santé et le moral":"rest","Soutenir les proches isolés":"solidarity"}},
 1923:{"title":"Les perspectives de métier","choices":{"Développer une activité pratique":"craft","Reprendre des cours ou apprendre par les livres":"learning","Cultiver un réseau de confiance":"solidarity"}},
 1924:{"title":"Étudier et transmettre","choices":{"Poursuivre une formation accessible":"learning","Préparer financièrement l'avenir":"thrift"}},
 1926:{"title":"Un bien durable","choices":{"Attendre en épargnant":"thrift"}},
 1929:{"title":"Des projets et des incertitudes","choices":{"Épargner plutôt que risquer un investissement":"thrift","Consolider ton activité":"craft","Prendre du temps avec tes proches":"rest"}},
 1931:{"title":"Face au ralentissement","choices":{"Réduire les dépenses et rembourser une dette si possible":"thrift","Compter sur l'entraide":"solidarity"}},
 1934:{"title":"Un avenir à construire","choices":{"Développer une activité adaptée à tes savoir-faire":"craft","Continuer de t'instruire":"learning"}},
 1936:{"title":"Le temps retrouvé","choices":{"Découvrir les possibilités de loisirs et de culture":"rest","Poursuivre ton activité et préparer les dépenses":"thrift"}},
 1937:{"title":"Ce que nous laisserons","choices":{"Conserver des liquidités":"thrift"}},
};
const personalGroups={
 'lecture':['learning',null],'atelier-ado':['craft',null],'formation':['strain','learning'],
 'repos':['rest',null],'voisin':['solidarity',null],'crise-budget':['thrift',null],
 'experience':['craft',null],'souvenir':['solidarity','learning']
};
const get=(s,id)=>s.family.find(p=>p.id===id);
const ruleAt=(year,title,label)=>{
 const base=annualGroups[year];if(!base||base.title!==title||!Object.hasOwn(base.choices,label))return null;
 return base.choices[label];
};
const relationshipRule=e=>e.actionId==='trust'&&e.before<80&&e.after>=80?'trust':e.actionId==='distance'&&e.before>=20&&e.after<20?'distance':null;
const key=r=>[r.kind,r.sourceYear,r.originId,r.targetId,r.sourceId].join('|');
const record=(kind,sourceYear,originId,targetId,sourceId,ruleId,dueYear)=>({kind,sourceYear,originId,targetId,sourceId,ruleId,dueYear,outcome:null});
function add(s,r){
 s.longStory??={records:[]};
 if(!s.longStory.records.some(x=>key(x)===key(r)))s.longStory.records.push(r);
}
export function annualLongRule(year,title,label){return ruleAt(year,title,label)}
export function registerAnnual(s,event,choice){
 const ruleId=ruleAt(s.year,event.title,choice.label);if(!ruleId)return;
 add(s,record('annual',s.year,s.actorId,s.actorId,String(s.year),ruleId,s.year+rules[ruleId].delay));
}
export function registerPersonal(s,entry){
 const ruleId=personalGroups[entry.eventId]?.[entry.choice]??null;if(!ruleId)return;
 add(s,record('personal',entry.year,entry.actorId,entry.actorId,entry.eventId,ruleId,entry.year+rules[ruleId].delay));
}
export function registerRelationship(s,entry){
 const ruleId=relationshipRule(entry);if(!ruleId)return;
 if(s.longStory?.records.some(r=>r.kind==='relation'&&r.originId===entry.actorId&&r.sourceId===entry.targetId&&r.ruleId===ruleId))return;
 add(s,record('relation',entry.year,entry.actorId,entry.actorId,entry.targetId,ruleId,entry.year+rules[ruleId].delay));
}
export function registerTransmission(s,object,transfer){
 // First transmitted object in a family-year is the one highlighted: no gift-spamming bonus.
 if(s.longStory?.records.some(r=>r.kind==='transmission'&&r.sourceYear===transfer.year))return;
 const target=get(s,transfer.to);if(!target?.stats)return;
 const due=Math.max(transfer.year+rules.inheritance.delay,target.birthYear+6);
 add(s,record('transmission',transfer.year,transfer.from,transfer.to,object.id,'inheritance',due));
}
export function resolveLongStory(s,year,apply){
 const result=[];
 for(const r of s.longStory?.records??[]){
  if(r.outcome!==null||r.dueYear!==year)continue;
  const target=get(s,r.targetId),rule=rules[r.ruleId];
  if(!target||target.deathYear!==null&&target.deathYear<year){
   r.outcome={year,status:'missed',changes:{}};result.push('Écho de '+r.sourceYear+' · '+rule.title+' : ce souvenir ne peut plus être vécu par '+(target?.name??'ce personnage')+'.');
  }else{
   const changes=apply(target,rule.delta);
   r.outcome={year,status:'applied',changes};
   const origin=get(s,r.originId);
   result.push('Écho de '+r.sourceYear+' · '+target.name+' : '+rule.text+(r.kind==='transmission'?' Souvenir reçu de '+origin.name+'.':''));
  }
 }
 return result;
}
export function longStoryText(s,r){
 const rule=rules[r.ruleId],origin=get(s,r.originId),target=get(s,r.targetId);
 let source='';
 if(r.kind==='annual')source=s.journal.find(j=>j.year===r.sourceYear)?.choice??'Décision annuelle';
 else if(r.kind==='personal')source=personalEventById(r.sourceId)?.title??'Épisode personnel';
 else if(r.kind==='relation')source=r.ruleId==='trust'?'Un échange de confiance':'Un lien distendu';
 else source=s.objects.find(o=>o.id===r.sourceId)?.label??'Souvenir familial';
 return {title:rule.title,text:rule.text,source,origin:origin.name,target:target.name};
}
export function longStoryStatus(r,end=1939){
 if(r.outcome?.status==='applied')return 'Réalisé';
 if(r.outcome?.status==='missed')return 'Non réalisé';
 return r.dueYear>end?'Après ce chapitre':'À venir';
}
export function validateLongStory(s){
 if(!Object.hasOwn(s,'longStory'))return true;
 const story=s.longStory;
 if(!story||!Array.isArray(story.records)||story.records.length>(s.relations?.multiFrom===undefined?204:512))return false;
 const seen=new Set(),relationSeen=new Set(),transmissionYears=new Set();let previous=1883;
 for(const r of story.records){
  if(!r||!Number.isInteger(r.sourceYear)||r.sourceYear<1884||r.sourceYear<previous||r.sourceYear>Math.min(s.year,lastYear(s)))return false;
  const origin=get(s,r.originId),target=get(s,r.targetId);
  if(!origin?.stats||!target?.stats||origin.birthYear>r.sourceYear||(origin.deathYear!==null&&origin.deathYear<r.sourceYear)||target.birthYear>r.sourceYear||(target.deathYear!==null&&target.deathYear<r.sourceYear))return false;
  let expected=null,due=null;
  if(r.kind==='annual'){
   const source=s.journal.find(j=>j.year===r.sourceYear&&j.actorId===r.originId);
   if(!source||r.sourceId!==String(r.sourceYear)||r.originId!==r.targetId)return false;
   expected=ruleAt(source.year,source.title,source.choice);
  }else if(r.kind==='personal'){
   const e=s.sideStory?.entries.find(e=>e.year===r.sourceYear&&e.actorId===r.originId&&e.eventId===r.sourceId);
   if(!e||r.originId!==r.targetId)return false;
   expected=personalGroups[e.eventId]?.[e.choice]??null;
  }else if(r.kind==='relation'){
   const e=s.relations?.entries.find(e=>e.year===r.sourceYear&&e.actorId===r.originId&&e.targetId===r.sourceId);
   if(!e||r.originId!==r.targetId)return false;
   expected=relationshipRule(e);
   const k=[r.originId,r.sourceId,expected].join('|');if(relationSeen.has(k))return false;relationSeen.add(k);
  }else if(r.kind==='transmission'){
   const object=s.objects.find(o=>o.id===r.sourceId);
   if(!object?.transfers.some(t=>t.year===r.sourceYear&&t.from===r.originId&&t.to===r.targetId)||transmissionYears.has(r.sourceYear))return false;
   transmissionYears.add(r.sourceYear);expected='inheritance';due=Math.max(r.sourceYear+rules.inheritance.delay,target.birthYear+6);
  }else return false;
  if(!expected||r.ruleId!==expected||!Object.hasOwn(rules,expected))return false;
  const d=rules[expected];due??=r.sourceYear+d.delay;
  if(r.dueYear!==due||seen.has(key(r)))return false;seen.add(key(r));previous=r.sourceYear;
  if(due>=s.year||due>lastYear(s)){if(r.outcome!==null)return false;continue}
  const out=r.outcome,missed=target.deathYear!==null&&target.deathYear<due;
  if(!out||out.year!==due||out.status!==(missed?'missed':'applied')||!out.changes||typeof out.changes!=='object'||Array.isArray(out.changes))return false;
  const entries=Object.entries(out.changes);
  if(missed){if(entries.length)return false}
  else if(entries.length!==Object.keys(d.delta).length||!Object.entries(d.delta).every(([k,v])=>Number.isInteger(out.changes[k])&&out.changes[k]>=Math.min(0,v)&&out.changes[k]<=Math.max(0,v)))return false;
 }
 return true;
}
