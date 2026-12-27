// Fixed display scale: one stored integer is one simulated franc.
const number=new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2});
export const formatMoney=n=>number.format(n)+' F';
export const moneyText=text=>text.replace(/(\d(?:[\d\u202f\u00a0]*\d)?(?:[,.]\d+)?) u\b/g,(_,n)=>formatMoney(Math.round(Number(n.replace(/[\u202f\u00a0]/g,'').replace(',','.'))*100)));
const entries=[
 [1884,0,'1 F · Cérès','Une tête couronnée d’épis sur une pièce d’argent.',1173],
 [1884,6,'100 F · Bleu','Des figures allégoriques entourent le cadre imprimé en bleu.','https://www.citeco.fr/collection/100-francs-bleu'],
 [1889,7,'100 F · Bleu et rose','Un fond rose vient se mêler à la gravure bleue.',206057],
 [1898,1,'1 F · La Semeuse','La silhouette dessinée par Oscar Roty sème à contrevent sur une pièce d’argent.',682],
 [1918,8,'5 F · Violet','Une petite coupure violette à la tête casquée apparaît à la fin de la guerre.',206630],
 [1920,2,'1 F · Chambres de commerce','Sur ce bon en bronze-aluminium, Mercure tient son caducée.',705],
 [1928,9,'50 F · Luc Olivier Merson','Les couleurs et les figures allégoriques occupent toute la largeur du billet.',206527],
 [1931,3,'1 F · Morlon','Le profil de la République se détache sur le bronze-aluminium doré.',707],
 [1941,4,'1 F · Morlon en aluminium','Même profil, métal plus léger et teinte argentée.',18129],
 [1941,10,'50 F · Jacques Cœur','Le marchand médiéval écrit à la plume devant son palais.',206397],
 [1942,5,'1 F · État français','La gravure évoque le type à la francisque et aux épis, sous le régime de Vichy.',18132],
 [1942,11,'20 F · Pêcheur','Un marin breton et son cordage figurent sur cette coupure mise en circulation en décembre.',206539],
 [1944,4,'1 F · Retour du type Morlon','Le profil républicain revient sur les frappes de la Libération.',708]
].map(([year,index,title,story,source])=>({year,index,title,story,url:typeof source==='string'?source:'https://fr.numista.com/'+source}));
export function currency(year){
 const past=entries.filter(e=>e.year<=Math.min(year,1945));
 return {coin:past.findLast(e=>e.index<6),note:past.findLast(e=>e.index>=6),changes:past.filter(e=>e.year===year),past};
}
