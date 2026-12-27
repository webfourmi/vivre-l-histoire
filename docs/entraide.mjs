// Fictional rules. Local standing belongs to one player character and is
// reconstructed from the interaction log, even after a shop changes hands.
export const neighbourActions=[
 {id:'offer',label:'Rendre service',delta:12,min:20,energy:-3,standing:5},
 {id:'ask',label:'Demander un coup de main',delta:-4,min:0,energy:6,standing:0},
 {id:'dispute',label:'Se disputer en public',delta:-22,min:20,energy:0,standing:-8},
 {id:'peace',label:'Faire la paix',delta:20,min:0,energy:-1,standing:3}
].map(a=>Object.freeze({...a,local:true}));
const clamp=n=>Math.min(100,Math.max(0,n));
export function reputation(entries,actor){
 let score=50;
 for(const e of entries){
  if(e.actorId!==actor)continue;
  const a=neighbourActions.find(x=>x.id===e.actionId);
  if(a)score=clamp(score+a.standing);
 }
 return score;
}
export function localReason(entries,actor,year,target,action,score){
 if(!target.visits)return 'Réservé aux habitants rencontrés.';
 if(score<action.min)return 'Une réconciliation est nécessaire.';
 if(action.id==='peace'&&score>=20)return 'Aucune rivalité en cours.';
 if(action.id!=='ask')return '';
 const last=entries.findLast(e=>e.actorId===actor&&e.targetId===target.id&&['offer','ask'].includes(e.actionId));
 if(last?.actionId==='ask'&&year-last.year<3)return 'Nouvelle demande possible en '+(last.year+3)+' ou après un service rendu.';
 const minimum=last?.actionId==='offer'?20:reputation(entries,actor)>=60?45:60;
 return score<minimum?'Affinité requise · '+minimum+'/100.':'';
}
const tasks={
 bread:'Plier les sacs à pain',shop:'Préparer des cornets de papier',cafe:'Ranger les chaises',
 water:'Étendre le linge',school:'Classer les cahiers',market:'Rassembler les paniers',
 store:'Enrouler les rubans',station:'Guider les voyageurs',metro:'Orienter les voyageurs',
 garden:'Ramasser les feuilles',stage:'Trier les costumes',farm:'Ramasser les œufs',
 church:'Distribuer les paniers',forge:'Trier les fers',mill:'Plier les sacs de farine',fair:'Remplir les seaux d’eau'
};
export function serviceLabel(target,action){
 return action.id==='offer'?tasks[target.place]:action.label;
}
export function serviceStory(target,entry){
 switch(entry.actionId){
  case 'offer':return '« Merci pour le coup de main. À mon tour la prochaine fois ! »';
  case 'ask':return target.name+' se charge de quelques courses. Tu peux reprendre ton souffle.';
  case 'dispute':return entry.after<20?'Après une dispute devant les voisins, vous ne vous saluez plus.':'Le ton monte devant les voisins. Vous vous quittez en froid.';
  case 'peace':return 'Vous reprenez la conversation à l’écart. Une poignée de main met fin à la querelle.';
 }
}
