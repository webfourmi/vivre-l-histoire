// Vues d'ambiance fictives : une tranche historique, non un relevé exact de la rue du joueur.
const city=[
 [1884,'paris-1884','1884–1894','Omnibus et voitures hippomobiles sur un boulevard'],
 [1895,'paris-1895','1895–1899','Travaux de voirie et circulation hippomobile'],
 [1900,'paris-1900','1900–1907','Entrée de métro et voitures à chevaux'],
 [1908,'paris-1908','1908–1913','Autobus ancien et éclairage de la rue'],
 [1914,'paris-1914','1914–1919','Passants et charrettes dans les années de guerre'],
 [1920,'../paris-1920','1920–1924','Cyclistes le long du canal parisien'],
 [1925,'paris-1925','1925–1936','Automobiles et passants des années vingt et trente'],
 [1937,'paris-1937','1937–1939','Autobus et circulation de la fin des années trente'],
 [1940,'paris-1940','1940–1944','Cycles, charrettes et vie civile pendant l’Occupation'],
 [1945,'../paris-1945','1945','Les devantures à remettre en état']
];
const village=[
 [1884,'village-1884','1884–1913','Place du village, fontaine, chemin et carriole'],
 [1914,'village-1914','1914–1919','Les familles se retrouvent sur la place pendant la guerre'],
 [1920,'../village-1920','1920–1924','Le parvis de l’église et les habitants du bourg'],
 [1925,'village-1925','1925–1927','Autocar et carriole au village'],
 [1928,'village-1928','1928–1934','Les poteaux et les fils électriques au-dessus des maisons'],
 [1935,'village-1935','1935–1938','Travaux de voirie et arrivée du réseau d’eau'],
 [1939,'village-1939','1939','Les habitants se réunissent devant la mairie'],
 [1940,'village-1940','1940–1944','Cycles et charrettes, vie quotidienne sous les restrictions'],
 [1945,'village-1945','1945','Réparations et reprise de la vie du marché']
];
const rowToImage=([since,id,period,alt],region)=>Object.freeze({since,region,period,alt,src:id.startsWith('../')?'cartes/'+id.slice(3)+'.webp':'cartes/rues/'+id+'.webp'});
const cards=Object.freeze([...city.map(x=>rowToImage(x,'paris')),...village.map(x=>rowToImage(x,'village'))]);
export const streetPhotoAssets=Object.freeze(cards.map(x=>x.src));
export function streetPhoto(year,region){
 if(!Number.isInteger(year)||year<1884||year>1945||!['paris','village'].includes(region))return null;
 return cards.findLast(x=>x.region===region&&x.since<=year);
}
