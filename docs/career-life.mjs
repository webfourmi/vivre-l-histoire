// Les nouveaux choix sont prospectifs. Une activité familiale ou éducative
// déjà préparée enregistre l'année courante selon les règles antérieures.
export const careerLife=(s,y=s.year)=>Number.isInteger(s.careerFrom)&&y>=s.careerFrom;
export function enableCareerLife(s){
 if(s.ended||Number.isInteger(s.careerFrom))return s;
 const prepared=s.home?.plans.some(e=>e.kind==='child')||s.education?.some(e=>e.year===s.year);
 return {...s,careerFrom:s.year+(prepared?1:0)};
}
export const validateCareerLife=s=>!Object.hasOwn(s,'careerFrom')||Number.isInteger(s.careerFrom)&&s.careerFrom>=1884&&s.careerFrom<=Math.min(s.year+1,1946);
// Annual simulation: compulsory instruction, legal limits for industrial work,
// and a conservative threshold (no exceptional early certificates modelled).
export function youthRules(y){
 const minimum=y>=1936?14:13;
 return {minimum,period:y<1892?'1882–1891':y<1936?'1892–1935':'1936–1945',
  note:y<1892?'Instruction obligatoire jusqu’à 13 ans. Un travail familial léger peut accompagner les leçons ; le jeu ne propose aucun emploi avant 13 ans.':y<1936?'La loi de 1892 encadre le travail industriel à partir de 13 ans. Les emplois proposés sont de jour et simplifiés ; l’exception historique à 12 ans n’est pas simulée.':'La loi de 1936 prolonge l’instruction obligatoire à 14 ans. Le jeu applique ce seuil à toute l’année, sans simuler les exceptions transitoires.'};
}
