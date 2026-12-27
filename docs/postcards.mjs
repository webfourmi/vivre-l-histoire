// Original illustrative reconstructions, not archive photography.
// The dates are approximate setting dates, not dates of actual photographs.
const images=[
 ...['Sous la verrière de la gare','La file devant l’épicerie','Les reprises près de la fenêtre','Le réparateur de bicyclettes','Les drapeaux aux fenêtres','La vitrine à réparer'].map((t,i)=>['paris-'+(1940+i),t+' · Paris, '+(1940+i),t+' dans un quartier parisien.',1940+i,'paris']),
 ...['De l’eau pour les voyageurs','Le jardin potager','Un manteau à repriser','La roue de la charrette','Le drapeau sur la mairie','Les travaux de toiture'].map((t,i)=>['village-'+(1940+i),t+' · Village, '+(1940+i),t+' dans la campagne française.',1940+i,'village']),
 ['paris-1884','Paris vers 1884','Omnibus à chevaux et promeneurs sur un boulevard parisien.',1884,'paris'],
 ['village-1884','Village vers 1884','Maisons de pierre, marché et habitants dans un bourg rural.',1884,'village'],
 ['paris-1900','Paris vers 1900','Une rue animée à la Belle Époque.',1900,'paris'],
 ['village-1900','Village vers 1900','L’école et la vie quotidienne d’un village français.',1900,'village'],
 ['paris-1916','Paris vers 1916','Vie civile dans une rue parisienne pendant la Grande Guerre.',1916,'paris'],
 ['village-1916','Village vers 1916','Habitants cultivant la terre pendant les années de guerre.',1916,'village'],
 ['paris-1925','Paris vers 1925','Terrasse de café et passants dans la ville des années vingt.',1925,'paris'],
 ['village-1925','Village vers 1925','Un marché rural animé dans les années vingt.',1925,'village'],
 ['paris-1935','Paris vers 1935','Rue commerçante et passants dans le Paris des années trente.',1935,'paris'],
 ['village-1935','Village vers 1935','Rue et commerces d’un bourg dans les années trente.',1935,'village'],
 ['famille-1908','Portrait familial vers 1908','Portrait de famille posé, évocation de la photographie de studio.',1908,'famille'],
 ['famille-1933','Correspondance familiale vers 1933','Scène familiale dans un intérieur des années trente.',1933,'famille'],
 ["paris-1889", "La Seine et la tour Eiffel · vers 1889", "Des promeneurs regardent un bateau passer devant la tour Eiffel.", 1889, "paris"],
 ["paris-1895", "Le marché aux fleurs · vers 1895", "Deux femmes choisissent des bouquets à l’ombre des arbres.", 1895, "paris"],
 ["paris-1906", "Sur le quai de départ · vers 1906", "Des voyageurs et leurs bagages devant une locomotive à vapeur sous la verrière.", 1906, "paris"],
 ["paris-1913", "Chez les bouquinistes · vers 1913", "Des passantes longent les étals de livres sur les quais de Seine.", 1913, "paris"],
 ["paris-1920", "À bicyclette le long du canal · vers 1920", "Des cyclistes passent devant une passerelle métallique.", 1920, "paris"],
 ["paris-1938", "Le cinéma du boulevard · vers 1938", "Des spectateurs attendent sous la marquise éclairée au crépuscule.", 1938, "paris"],
 ["village-1889", "Au bout du chemin · vers 1889", "Une mère et une fillette devant une maison aux volets fleuris.", 1889, "village"],
 ["village-1895", "Au lavoir · vers 1895", "Des femmes lavent le linge sous une charpente de bois.", 1895, "village"],
 ["village-1906", "La charrette de foin · vers 1906", "Un cheval et une charrette chargée de foin au milieu des meules.", 1906, "village"],
 ["village-1913", "La forge du village · vers 1913", "Un artisan façonne un fer rougi sous le regard d’un jeune apprenti.", 1913, "village"],
 ["village-1920", "À la sortie de l’église · vers 1920", "Un couple de mariés entouré de ses proches sur le parvis fleuri.", 1920, "village"],
 ["village-1938", "Le bal sous les lampions · vers 1938", "Un accordéoniste accompagne les danseurs en plein air.", 1938, "village"],
 ["famille-1890", "La leçon d’écriture · vers 1890", "Une fillette écrit à la table de la cuisine auprès de sa mère.", 1890, "famille"],
 ["famille-1897", "Le premier rabot · vers 1897", "Un menuisier guide un apprenti devant un établi couvert de copeaux.", 1897, "famille"],
 ["famille-1903", "Des nouvelles de loin · vers 1903", "Une jeune femme lit une lettre près d’un bouquet de lilas.", 1903, "famille"],
 ["famille-1916", "Le colis · vers 1916", "Une grand-mère ficelle un paquet entourée de trois enfants.", 1916, "famille"],
 ["famille-1928", "Une soirée en musique · vers 1928", "Une famille se rassemble devant un appareil à pavillon.", 1928, "famille"],
 ["famille-1936", "Le déjeuner au bord de l’eau · vers 1936", "Une famille pique-nique sur une nappe à carreaux au bord d’une rivière.", 1936, "famille"]
];
export const postcards=Object.freeze(images.map(([id,title,alt,year,region])=>Object.freeze({id,title,alt,year,region,src:'cartes/'+id+'.webp'})));
export const postcardNotice='Illustration originale de fiction, inspirée des cartes postales anciennes.';
export function postcardFor(year,region){
 if(!Number.isInteger(year)||year<1884||year>1945||!['paris','village'].includes(region))return null;
 const period=year>=1940?year:year<1889?1884:year<1895?1889:year<1898?1895:year<1904?1900:year<1911?1906:year<1914?1913:year<1919?1916:year<1923?1920:year<1930?1925:year<1938?1935:1938;
 return postcards.find(p=>p.year===period&&p.region===region);
}
export function postcardAlbum(journal,region){
 const seen=new Set(),out=[];
 for(const entry of journal){
  const card=postcardFor(entry.year,region);
  if(!card)continue;
  const family=postcards.find(p=>p.region==='famille'&&p.year===entry.year);
  for(const item of [card,family])if(item&&!seen.has(item.id)){seen.add(item.id);out.push(item)}
 }
 return out;
}
