// Fixed illustrative face bank. IDs, names and birth years keep the same series
// through reload, migration and JSON export/import (which changes the run ID).
export const ages=Object.freeze([
 {id:'bebe',min:0,label:'Petite enfance'},
 {id:'enfant',min:4,label:'Enfance'},
 {id:'ado',min:12,label:'Adolescence'},
 {id:'adulte',min:20,label:'Âge adulte'},
 {id:'mature',min:40,label:'Maturité'},
 {id:'aine',min:60,label:'Âge avancé'}
].map(Object.freeze));
export const portraitNotice='Portrait fictif illustratif ; visage partagé parmi une petite banque de modèles.';
export const portraitPaths=Object.freeze(['f','m'].flatMap(sex=>['a','b'].flatMap(series=>ages.map(age=>'portraits/'+sex+'-'+series+'-'+age.id+'.webp'))));
export function seriesFor(person,family){
 if(!person||!['f','m'].includes(person.sex))return null;
 const peers=Array.isArray(family)?family.filter(p=>p.sex===person.sex):[];
 const index=peers.findIndex(p=>p.id===person.id);
 const seed=index>=0?peers[0]:person;
 let hash=2166136261;
 for(const ch of [seed.id,seed.name,seed.birthYear??'inconnue'].join('|').normalize('NFC')){hash^=ch.codePointAt(0);hash=Math.imul(hash,16777619)}
 // The first two people of one sex receive distinct models. Existing identities
 // stay stable as the engine only appends family members, including on import.
 return person.sex+'-'+(((hash>>>0)+Math.max(index,0))%2?'b':'a');
}
export function portraitFor(person,year,family){
 if(Number.isInteger(person?.loveFace)){
  year=Math.min(year,person.deathYear??year);
  person={...person,family:false,face:person.loveFace};
 }
 if(person?.family===false&&Number.isInteger(person.face)&&person.face>=0&&person.face<3&&['f','m'].includes(person.sex)){
  const age=year-person.birthYear;
  if(!Number.isInteger(year)||!Number.isInteger(age)||age<4)return null;
  const stage=ages.slice(1,5).findLast(a=>age>=a.min),series=person.sex+'-'+person.face;
  return {src:'entourage/'+series+'-'+stage.id+'.webp',series,stage:stage.id,label:stage.label,age,year};
 }
 const series=seriesFor(person,family);
 if(!series||!Number.isInteger(year))return null;
 const unknown=person.birthYear===null;
 const effectiveYear=person.deathYear===null||person.deathYear===undefined?year:Math.min(year,person.deathYear);
 const age=unknown?null:effectiveYear-person.birthYear;
 if(!unknown&&(!Number.isInteger(age)||age<0))return null;
 const stage=unknown?ages[3]:ages.findLast(a=>age>=a.min);
 return {src:'portraits/'+series+'-'+stage.id+'.webp',series,stage:stage.id,label:unknown?'Âge non renseigné':stage.label,age,year:effectiveYear};
}
export function portraitTimeline(person,year,family){
 const current=portraitFor(person,year,family);
 if(!current)return [];
 if(current.age===null)return [current];
 const stages=Number.isInteger(person.loveFace)?ages.slice(1,5):ages;
 return stages.filter(a=>a.min<=current.age).map(a=>portraitFor(person,person.birthYear+a.min,family));
}
// Embed local assets in the exported SVG: no external image paths.
export async function collectPortraitData(people,year,loadImage){
 const map=new Map(),cache=new Map();
 for(const person of people){
  const card=portraitFor(person,year,people);if(!card)continue;
  if(!cache.has(card.src))cache.set(card.src,Promise.resolve().then(()=>loadImage(card.src)));
  try{const data=await cache.get(card.src);if(/^data:image\/png;base64,[A-Za-z0-9+/]+={0,2}$/.test(data))map.set(person.id,data)}catch{}
 }
 return map;
}
