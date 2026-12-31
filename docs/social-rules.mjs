// Prospective upgrade: older relationship and inbox receipts keep their original rules.
export const socialRules=(s,y=s.year)=>Number.isInteger(s.socialFrom)&&y>=s.socialFrom;
export const enableSocial=s=>{
 if(s.ended||Number.isInteger(s.socialFrom))return s;
 const played=s.clothes?.plan?.id==='pass'||[...(s.relations?.entries??[]),...(s.inbox??[]),...(s.love??[])].some(e=>e.year===s.year);
 return {...s,socialFrom:s.year+(played?1:0)};
};
export const validateSocial=s=>!Object.hasOwn(s,'socialFrom')||Number.isInteger(s.socialFrom)&&s.socialFrom>=1884&&s.socialFrom<=Math.min(s.year+1,1946);
export function bondGain(s,year,before,delta){
 if(!socialRules(s,year)||delta<=0)return delta;
 return Math.max(0,Math.round(delta*(before>=90?.10:before>=75?.20:before>=55?.30:.40)));
}
export const romanceAge=(s,y=s.year)=>socialRules(s,y)?16:21;
