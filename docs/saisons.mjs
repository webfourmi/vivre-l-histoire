import {expenses,budgetMode} from './foyer.mjs';
import {housing} from './logement.mjs';
import {food} from './alimentation.mjs';
import {leisure} from './loisirs.mjs';

export const seasonSources=[
 ['Musée de la Résistance en ligne · Carte de charbon (La Rochelle, 1943)','https://www.museedelaresistanceenligne.org/media8282-Carte-de-charbon'],
 ['Musée de la Résistance en ligne · Restrictions et contraintes','https://museedelaresistanceenligne.org/expo.php?expo=2&sstheme=56&stheme=25&theme=6'],
 ['Musée de la Résistance en ligne · Ravitaillement après la Libération','https://museedelaresistanceenligne.org/expo.php?expo=95&sstheme=1763&stheme=479&theme=238']
];
export const seasonNames=['Hiver','Printemps','Été','Automne'];
// Whole francs with deterministic largest-remainder rounding.
export function distribute(amount,weights){
 const exact=weights.map(w=>amount*w/100),parts=exact.map(Math.floor);
 const order=exact.map((v,i)=>[i,v-parts[i]]).sort((a,b)=>b[1]-a[1]||a[0]-b[0]);
 const remaining=amount-parts.reduce((a,b)=>a+b,0);
 for(let i=0;i<remaining;i++)parts[order[i][0]]++;
 return parts;
}
export function seasons(s,bills=expenses(s)){
 const house=housing(s),meals=food(s),outings=leisure(s),city=house.city,year=s.year;
 const shortage=year>=1940&&year<=1945,war=year>=1914&&year<=1918||year>=1939&&year<=1945;
 const heat=Math.round(bills.logement*(shortage ? .30 : .20));
 const heating=distribute(heat,[60,10,0,30]);
 const rent=distribute(bills.logement-heat,[25,25,25,25]);
 const foodCosts=distribute(bills.alimentation,city?[27,25,23,25]:[30,25,20,25]);
 const scenes=[
  (house.items.has('stove')?'Le poêle rassemble le foyer. ':'On rapproche les chaises de la cheminée. ')+(shortage?'Le combustible manque ; la famille garde ses vêtements chauds à l’intérieur.':'On surveille le combustible et les couvertures.'),
  city?'Les fenêtres s’ouvrent ; on nettoie le linge et on prépare les jardinières.':house.items.has('garden')?'Le potager reprend vie ; la famille prépare les semis.':'Les semis occupent les jardins du village. Le marché se remplit de jeunes plants.',
  (city?'Les enfants cherchent l’ombre dans la cour. ':'Les travaux des champs rythment les journées. ')+(war?'Les sorties restent tributaires des restrictions et des ressources.':year>=1936?'Les loisirs et les vacances dépendent des moyens et des congés du foyer.':'Les promenades et les repas en plein air changent le quotidien.'),
  city?'Les étals se garnissent de légumes de garde ; on prépare les habits chauds.':house.items.has('garden')?'Le potager fournit les derniers légumes ; le foyer prépare les provisions.':'Les récoltes et les marchés fournissent les provisions, selon les moyens.'
 ];
 const actions=[['dwelling','Chauffage et logement'],['food','Marché et repas'],['leisure','Sorties et vacances'],['clothes','Habits et raccommodage']];
 const rows=seasonNames.map((name,i)=>({name,months:['Janvier, février et décembre','Mars à mai','Juin à août','Septembre à novembre'][i],scene:scenes[i],
  heat:heating[i],rent:rent[i],food:foodCosts[i],total:heating[i]+rent[i]+foodCosts[i],
  menu:meals.examples.find(m=>m.season===name),
  activities:outings.offers.filter(o=>o.season===name).sort((a,b)=>Number(b.id.startsWith('season-'))-Number(a.id.startsWith('season-'))),
  plan:outings.plans.find(p=>p.season===name)??null,action:actions[i]}));
 return {year,rows,active:budgetMode(s)!=='off',annual:bills.logement+bills.alimentation,other:Object.entries(bills).filter(([k])=>!['logement','alimentation'].includes(k)).reduce((n,[,v])=>n+v,0),plans:outings.plans,plannedCost:outings.plannedCost,shortage,war};
}
