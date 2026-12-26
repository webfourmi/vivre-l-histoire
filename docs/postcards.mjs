// Original illustrative reconstructions, not archive photography.
// The dates are approximate setting dates, not dates of actual photographs.
const images=[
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
 ['famille-1933','Correspondance familiale vers 1933','Scène familiale dans un intérieur des années trente.',1933,'famille']
];
export const postcards=Object.freeze(images.map(([id,title,alt,year,region])=>Object.freeze({id,title,alt,year,region,src:'cartes/'+id+'.webp'})));
export const postcardNotice='Illustration originale de fiction, inspirée des cartes postales anciennes.';
export function postcardFor(year,region){
 if(!Number.isInteger(year)||year<1884||year>1939||!['paris','village'].includes(region))return null;
 const period=year<1896?1884:year<1914?1900:year<1919?1916:year<1930?1925:1935;
 return postcards.find(p=>p.year===period&&p.region===region);
}
export function postcardAlbum(journal,region){
 const seen=new Set(),out=[];
 for(const entry of journal){
  const card=postcardFor(entry.year,region);
  if(card&&!seen.has(card.id)){seen.add(card.id);out.push(card)}
 }
 return out;
}
