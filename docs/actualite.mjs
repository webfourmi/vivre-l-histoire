import {historicalLeisureBonus} from './vie-quotidienne.mjs';
import {actualitesV0123} from './regles-v0123.mjs';
import {news} from './content.mjs';
import {scenes} from './actualite-data.mjs';

const observation={id:'observe',label:'Observer sans agir',reply:'Le foyer garde le souvenir de cette nouvelle.',delta:{}};
const optionsFor=year=>[...scenes[year].options.map((o,i)=>({...o,id:String(i+1)})),observation];
const archiveFor=(s,record)=>{
 const a=actualitesV0123[record.year],p=personAt(s,record.actorId,record.year);
 const choice=record.choiceId==='observe'?observation:a?.options[Number(record.choiceId)-1];
 if(!a||!p||!choice||!['1','2','observe'].includes(record.choiceId))return null;
 return {title:a.title,label:choice.label,reply:choice.reply,echo:'Actualité · '+a.title+' · '+p.name+' : '+a[s.region]+' '+choice.reply+' ('+choice.label+')',choice};
};
const personAt=(s,id,year)=>s.family.find(p=>p.id===id&&p.stats&&Number.isInteger(p.birthYear)&&p.birthYear<=year&&(p.id==='p0'||year-p.birthYear>=6)&&(p.deathYear===null||p.deathYear>=year));
export function actuality(s){
 if(s.ended||!scenes[s.year])return null;
 const plan=s.actualite?.plan??null,options=optionsFor(s.year);
 return {...news[s.year],scene:scenes[s.year][s.region],options,plan,selected:options.find(o=>o.id===plan?.choiceId)};
}
export function planActuality(s,year,actorId,choiceId){
 if(s.ended||s.year!==year||s.actorId!==actorId||!personAt(s,actorId,year)||!scenes[year]||(choiceId!==null&&!optionsFor(year).some(o=>o.id===choiceId)))throw Error('Choix d’actualité indisponible.');
 const n=structuredClone(s);n.actualite??={from:year,plan:null,history:[]};
 n.actualite.plan=choiceId===null?null:{year,actorId,choiceId};return n;
}
export function actualityRecord(s,record){
 if(record.year<s.year)return record.snapshot??archiveFor(s,record);
 const info=news[record.year],scene=scenes[record.year],choice=scene&&optionsFor(record.year).find(o=>o.id===record.choiceId),p=personAt(s,record.actorId,record.year);
 if(!info||!choice||!p)return null;
 return {title:info.title,label:choice.label,reply:choice.reply,echo:'Actualité · '+info.title+' · '+p.name+' : '+scene[s.region]+' '+choice.reply+' ('+choice.label+')',choice};
}
export function settleActuality(s,echoes,apply){
 s.actualite??={from:s.year,plan:null,history:[]};
 const record=s.actualite.plan??{year:s.year,actorId:s.actorId,choiceId:'observe'},info=actualityRecord(s,record);
 if(!info)throw Error('Événement d’actualité invalide.');
 apply(personAt(s,record.actorId,s.year),info.choice.delta);
 const bonus=historicalLeisureBonus(s,record);if(bonus){apply(personAt(s,record.actorId,s.year),{energie:bonus});echoes.push('Contexte · Les congés payés préparés avec l’actualité contribuent à la récupération (+3 énergie avant plafond).');}
 const prior=archiveFor(s,record);
 const snapshot=prior?.echo===info.echo?{}:{snapshot:{choiceId:record.choiceId,title:info.title,label:info.label,reply:info.reply,echo:info.echo}};
 s.actualite.history.push({...record,...snapshot});s.actualite.plan=null;
 echoes.push(info.echo);
}
export function validateActuality(s){
 if(!Object.hasOwn(s,'actualite'))return true;
 const a=s.actualite;if(!a||!Number.isInteger(a.from)||a.from<1884||a.from>Math.min(s.year,1945)||!Array.isArray(a.history)||a.history.length!==s.year-a.from)return false;
 const valid=(r,y)=>r&&r.year===y&&personAt(s,r.actorId,y)&&scenes[y]&&optionsFor(y).some(o=>o.id===r.choiceId);
 if(a.plan!==null&&(s.ended||!valid(a.plan,s.year)))return false;
 return a.history.every((r,i)=>{
  const y=a.from+i;if(!r||r.year!==y||!personAt(s,r.actorId,y))return false;
  const snapshot=r.snapshot;
  if(snapshot&&(!['1','2','observe'].includes(r.choiceId)||snapshot.choiceId!==r.choiceId||!['title','label','reply','echo'].every(k=>typeof snapshot[k]==='string'&&snapshot[k].length<=1000)||!snapshot.echo.startsWith('Actualité · '+snapshot.title+' · '+personAt(s,r.actorId,y).name+' : ')||!snapshot.echo.endsWith(snapshot.reply+' ('+snapshot.label+')')))return false;
  const echo=actualityRecord(s,r)?.echo;if(!echo)return false;
  const journal=s.journal[y-1884];return journal.echoes.filter(e=>e.startsWith('Actualité · ')).length===1&&journal.echoes.includes(echo);
 })&&s.journal.slice(0,a.from-1884).every(j=>!j.echoes.some(e=>e.startsWith('Actualité · ')));
}
