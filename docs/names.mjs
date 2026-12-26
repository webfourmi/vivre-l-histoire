// Small editorial shortlist; no claim of measured frequencies. See SOURCES-NOMS.md.
export const nameSources=Object.freeze({
 given:'https://www.insee.fr/fr/statistiques/8595130',
 surnames:'https://www.insee.fr/fr/statistiques/3536630',
 archives:'https://archives.paris.fr/archives-numerisees/etat-civil-de-paris/etat-civil-a-partir-de-1860/tables-decennales'
});
const groups=[
 {until:1870,f:'Marie Anne Marguerite Jeanne Louise Catherine Françoise Élisabeth Pauline Joséphine Eugénie Adèle Rosalie Victorine Augustine Mélanie',m:'Jean Pierre Joseph Louis François Antoine Charles Auguste Étienne Victor Jules Émile Henri Nicolas Baptiste François-Xavier'},
 {until:1900,f:'Marie Jeanne Louise Marguerite Augustine Lucie Madeleine Alice Berthe Léonie Blanche Marthe Cécile Eugénie Germaine Yvonne Hélène Juliette Rose Émilie',m:'Jean Louis Joseph Pierre Henri Jules Émile Charles Marcel Victor Georges Auguste Paul Lucien Ernest Léon Albert Eugène André Maurice'},
 {until:1920,f:'Marie Jeanne Marguerite Madeleine Yvonne Germaine Suzanne Marcelle Louise Renée Hélène Simone Lucienne Odette Andrée Alice Juliette Paulette',m:'Jean Pierre Louis Marcel André René Georges Joseph Paul Henri Maurice Roger Raymond Robert Albert Lucien Gaston Émile Jacques Fernand'},
 {until:1930,f:'Marie Jeanne Madeleine Yvonne Suzanne Simone Jacqueline Renée Jeannine Denise Paulette Hélène Marcelle Odette Andrée Lucienne Geneviève Solange',m:'Jean Pierre André René Marcel Roger Robert Raymond Maurice Jacques Paul Louis Henri Georges Albert Bernard Claude Gérard'},
 {until:1940,f:'Marie Jacqueline Monique Jeanne Denise Jeannine Simone Madeleine Suzanne Nicole Yvette Françoise Geneviève Colette Josette Micheline Janine Huguette',m:'Jean Pierre Michel Jacques André Bernard Robert René Claude Roger Marcel Gérard Daniel Raymond Maurice Louis Henri Christian'}
];
const common='Martin Bernard Thomas Petit Robert Richard Durand Dubois Moreau Laurent Simon Michel Lefebvre Roux David Bertrand Morel Fournier Girard Bonnet Dupont Lambert Fontaine Rousseau Vincent Muller Leroy Faure Garnier Mercier Blanc Guérin Chevalier François Legrand Gauthier Perrin Robin Clément Morin Nicolas Henry Roussel Marchand Dufour Aubert Renard Duval Leclerc Colin Arnaud Charpentier'.split(' ');
// More variety for the two settings; this is not a region-by-region frequency table.
const local={paris:'Boucher Delorme Lemaire Caron Picard Paris Leduc Lecomte Lejeune Denis Dumas Barbier'.split(' '),village:[...'Benoît Millet Bouvier Texier Berger Renaud Perrot Brunet Pichon Roy Basset Tessier'.split(' '),'Le Gall']};
const txt=s=>typeof s==='string'?s.normalize('NFC').trim().replace(/\s+/gu,' '):'';
export function makeIdentity(first,last=''){
 first=txt(first);last=txt(last);
 const valid=/^[\p{L}\p{M}][\p{L}\p{M} ’'-]*$/u;
 if(!valid.test(first)||(last&&!valid.test(last))||first.length>40||last.length>24||[first,last].filter(Boolean).join(' ').length>40)throw Error('Prénom ou nom invalide (nom de 24 caractères maximum, 40 au total).');
 return {givenName:first,surname:last,name:[first,last].filter(Boolean).join(' ')};
}
export function generateGiven(sex,year,region='paris',rng=Math.random){
 if(!['f','m'].includes(sex)||!Number.isInteger(year)||year<1800||year>=1940||!Object.hasOwn(local,region))throw Error('Époque ou personnage non pris en charge.');
 const group=groups.find(g=>year<g.until);
 const names=group[sex].split(' ');
 // The region affects surnames, not invented local first-name statistics.
 return pick(names,rng);
}
function pick(list,rng){const n=rng();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Tirage invalide.');return list[Math.floor(n*list.length)]}
export function generateSurname(region='paris',rng=Math.random){
 if(!Object.hasOwn(local,region))throw Error('Lieu non pris en charge.');
 return pick([...common,...local[region]],rng);
}
export function generateIdentity(sex,year,region='paris',rng=Math.random){
 return makeIdentity(generateGiven(sex,year,region,rng),generateSurname(region,rng));
}
export function seededRandom(seed){
 let x=2166136261;for(const c of String(seed)){x^=c.codePointAt(0);x=Math.imul(x,16777619)}
 return ()=>{x=(Math.imul(x,1664525)+1013904223)|0;return (x>>>0)/4294967296};
}
