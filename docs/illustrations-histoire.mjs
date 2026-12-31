// Reconstitutions thématiques, jamais des photographies d'archives.
// La notice historique (content.mjs) reste la source du fait et de sa date.
import {news} from './content.mjs';
const themes={
 laboratoire:['laboratoire','Un laboratoire de recherche médicale de la fin du XIXe siècle'],
 syndicat:['syndicat','Une réunion de travailleurs et de représentants associatifs'],
 ecole:['ecole','Une classe publique de la fin du XIXe siècle'],
 justice:['justice','Une salle de justice et des documents de procédure'],
 cinema:['cinema','Une séance de projection des débuts du cinéma'],
 exposition:['exposition','Un pavillon d’exposition et ses visiteurs vers 1900'],
 aviation:['aviation','Un avion des débuts de l’aviation sur un terrain français'],
 crue:['crue','Une rue parisienne inondée, évocation de la crue de 1910'],
 lettres:['lettres','Un foyer français lit des lettres pendant la Grande Guerre'],
 paix:['paix','Des civils célèbrent le retour de la paix'],
 radio:['radio','Un foyer écoute un poste de TSF des années vingt'],
 deco:['deco','Des meubles et objets dans une exposition d’arts décoratifs'],
 banque:['banque','Des clients inquiets devant le guichet d’une banque des années trente'],
 conges:['conges','Des familles pique-niquent au bord de l’eau dans les années trente'],
 rationnement:['rationnement','Des civils font leurs courses en période de restrictions'],
 reconstruction:['reconstruction','Des habitants réparent les devantures dans l’après-guerre']
};
// Les images d'ambiance existantes sont réutilisées si le sujet le justifie.
const existing={
 chantier:['metiers/charpente','Un atelier de construction, évocation des travaux de l’époque'],
 eiffel:['paris-1889','La tour Eiffel et la Seine vers 1889'],
 cycle:['transports','Évocation des moyens de déplacement au fil de la période'],
 atelier:['metiers/textile','Un atelier textile de la période'],
 soins:['metiers/medecine','Une consultation médicale d’autrefois'],
 sport:['loisirs','Activités sportives et loisirs de la période'],
 theatre:['metiers/theatre','Une troupe de théâtre en représentation'],
 presse:['metiers/journal','Le travail de la presse écrite'],
 eglise:['village-1884','Un bourg français aux maisons de pierre'],
 foyer:['famille-1908','Une famille française au début du XXe siècle'],
 commerce:['metiers/vente','Une boutique et son personnel'],
 menage:['interieurs','Les équipements et intérieurs domestiques de l’époque'],
 classe:['metiers/instituteur','Un enseignement à l’école'],
 travail:['metiers/forge','Un artisan dans son atelier'],
 argent:['monnaie','Évocation de l’évolution de la monnaie française'],
 poste:['metiers/poste','Le travail du bureau de poste'],
 marche:['village-1935','La vie commerçante d’un bourg dans les années trente'],
 exode:['paris-1940','Des voyageurs dans une gare en 1940'],
 solidarite:['famille-1916','Un foyer prépare un colis familial'],
 liberation:['paris-1944','Des drapeaux aux fenêtres à Paris en 1944']
};
const assignments={
 1884:'syndicat',1885:'laboratoire',1886:'ecole',1887:'chantier',1888:'laboratoire',1889:'eiffel',1890:'syndicat',1891:'cycle',1892:'atelier',1893:'soins',1894:'justice',1895:'cinema',1896:'sport',1897:'theatre',1898:'travail',1899:'justice',1900:'exposition',1901:'syndicat',1902:'laboratoire',1903:'cycle',1904:'presse',1905:'eglise',1906:'atelier',1907:'commerce',1908:'aviation',1909:'aviation',1910:'crue',1911:'laboratoire',1912:'commerce',1913:'presse',1914:'lettres',1915:'atelier',1916:'lettres',1917:'presse',1918:'paix',1919:'paix',1920:'syndicat',1921:'laboratoire',1922:'radio',1923:'menage',1924:'classe',1925:'deco',1926:'argent',1927:'aviation',1928:'soins',1929:'banque',1930:'banque',1931:'banque',1932:'foyer',1933:'cycle',1934:'presse',1935:'radio',1936:'conges',1937:'deco',1938:'justice',1939:'presse',1940:'exode',1941:'rationnement',1942:'presse',1943:'presse',1944:'liberation',1945:'reconstruction'
};
// Aucun événement violent n'est reconstitué ; le fait est présenté par sa notice sourcée.
// Les illustrations génériques sont explicitement nommées pour éviter de les prendre pour le fait lui-même.
export function historicalIllustration(year){
 if(!Number.isInteger(year)||!news[year]||!assignments[year])return null;
 const key=assignments[year],fresh=themes[key],[id,alt]=fresh??existing[key];
 return Object.freeze({year,key,src:'cartes/'+(fresh?'histoire/':'')+id+'.webp',alt,title:news[year].title,caption:'Illustration thématique fictive · pas une photographie d’archives.'});
}
export const historicalAssets=Object.freeze([...new Set(Object.keys(assignments).map(y=>historicalIllustration(Number(y)).src))]);
