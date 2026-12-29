import {houseHistory,homeKey,familyKey} from './lignees.mjs';
// Effets ludiques (non statistiques) de faits déjà documentés dans
// SOURCES-ACTUALITE.md et des acquisitions du catalogue. Aucun effet
// rétrospectif ; conserver les historiques de paie, budget et activités.
import {priceAt} from './economie.mjs';
import {balanced} from './equilibre.mjs';
const get=(s,id)=>s.family.find(p=>p.id===id);
const resident=p=>p&&p.deathYear===null&&p.residence!=='leave'&&!p.unionEnd;
export const householdHas=(s,id,p=null)=>s.objects.some(o=>{
 if(o.purchase?.id!==id||o.year>=s.year)return false;
 const owner=get(s,o.ownerId);
 if(!owner||owner.deathYear!==null)return false;
 if(s.lineage)return familyKey(s,owner)===(p?familyKey(s,p):homeKey(s));
 if(p?.id===owner.id)return true;
 return (!p||resident(p))&&resident(owner)&&(owner.role!=='Conjoint'||resident(get(s,owner.partnerId)));
});
const powered=(s,p)=>s.lineage&&p
 ?s.dwelling?.history.some(e=>(e.foyer??'p0')===familyKey(s,p)&&e.id==='power'&&e.year<s.year)
 :houseHistory(s,s.year).some(e=>e.id==='power'&&e.year<s.year);
export const equipmentDescriptions={
 sewing:'Machine à coudre : 2 points de temps domestique libérés chaque année.',
 washer:'Machine à laver : 4 points de temps domestique libérés, entretien courant simulé.',
 vacuum:'Aspirateur : 2 points de temps domestique libérés, entretien courant simulé.',
 fridge:'Réfrigérateur : moins de gaspillage dans le budget alimentaire, entretien simulé.'
};
export function equipment(s,p=null){
 if(!balanced(s)||p&&s.year-p.birthYear<18)return {time:0,maintenance:0,saving:0,items:[]};
 const has=id=>householdHas(s,id,p),items=[];
 let time=0,maintenance=0,saving=0;
 if(has('sewing')){time+=2;items.push('sewing')}
 if(powered(s,p)){
  if(has('washer')){time+=4;maintenance+=2;items.push('washer')}
  if(has('vacuum')){time+=2;maintenance+=2;items.push('vacuum')}
  if(has('fridge')){saving+=8;maintenance+=2;items.push('fridge')}
 }
 return {time:Math.min(8,time),maintenance:priceAt(s,maintenance),saving:priceAt(s,saving),items};
}
const picked=s=>s.actualite?.plan?.choiceId;
export function contextTime(s,p){
 if(!balanced(s)||s.year!==1910||s.region!=='paris'||s.travel?.plan?.actorId!==p.id)return 0;
 // A particular fictional outing is affected, not every Parisian home.
 return picked(s)==='1'||picked(s)==='2'?1:4;
}
export function contextSavings(s,unexpected){
 return balanced(s)&&s.year===1931&&picked(s)==='1'?Math.floor(unexpected*.2):0;
}
export function contextNotes(s){
 if(!balanced(s))return [];
 if(s.year===1910&&s.region==='paris')return ['Crue de Paris : un déplacement préparé peut prendre davantage de temps (+4 points ; +1 si tu prépares une réponse à l’actualité).'];
 if(s.year===1931)return ['Tenir les comptes (réponse 1) peut éviter 20 % de l’imprévu budgétaire de cette année, s’il survient.'];
 if(s.year===1936)return ['Imaginer une journée de congé (réponse 1) donne +3 énergie si des congés payés sont effectivement réalisés cette année.'];
 return [];
}
export function historicalLeisureBonus(s,record){
 return balanced(s)&&record.year===1936&&record.choiceId==='1'&&s.leisure?.history.some(e=>e.year===s.year&&e.id==='leave'&&e.actorId===record.actorId)?3:0;
}
