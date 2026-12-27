// Composite game indices, normalized to 1914. See SOURCES-ECONOMIE.md.
const prices=[[1884,100/1.04],[1900,100/1.04],[1910,100],[1914,100],
 [1915,132],[1916,161],[1917,202],[1918,213],[1919,260],[1920,371],[1921,337],[1922,301],[1923,332],[1924,380],[1925,425],
 [1926,532],[1928,550],[1929,619],[1930,639],[1931,577],[1932,523],[1933,518],[1934,477],[1935,438],[1936,515],[1937,657],[1938,727]];
const wages=[[1884,92/1.1],[1900,100/1.1],[1910,100],[1914,100],[1920,384],[1924,442],[1926,537],[1928,573],[1930,694],[1931,700],[1933,740/1.1],[1938,1400/1.1/1.05]];
// October price and skilled industrial wage indices, Paris / provinces.
const war=[[106,105,111,102],[132,103,143,105],[155,113,170,117],[185,115,206,135],[241,124,257,148],[291,205,316,239],[460,304,515,404]];
function at(points,y){
 const i=points.findIndex(([year])=>year>=y);
 if(i===0||points[i][0]===y)return points[i][1];
 const [a,x]=points[i-1],[b,z]=points[i];
 return x+(z-x)*(y-a)/(b-a);
}
export function indices(year,region){
 const y=Math.min(1945,Math.max(1884,year)),i=region==='paris'?0:2;
 const price=y>1938?727*war[y-1939][i]/100:at(prices,y);
 const wage=y>1938?wages.at(-1)[1]*war[y-1939][i+1]/100:at(wages,y);
 return {price,wage,power:100*wage/price};
}
export const indexed=(s,y=s.year)=>Number.isInteger(s.economyFrom)&&y>=s.economyFrom;
export const priceAt=(s,n,y=s.year)=>indexed(s,y)?Math.round(n*indices(y,s.region).price/100):n;
export const wageAt=(s,n,y=s.year)=>indexed(s,y)?Math.round(n*indices(y,s.region).wage/100):n;
export function activateEconomy(s){
 if(s.ended||Object.hasOwn(s,'economyFrom'))throw Error('Calendrier indisponible.');
 return {...s,economyFrom:s.year};
}
export const economySources=[
 ['Fourastié · Prix et salaires de longue période','https://www.numdam.org/article/JSFS_1948__89__163_0.pdf'],
 ['Société de statistique de Paris · 1914–1925','https://www.numdam.org/item/JSFS_1926__67__212_0.pdf'],
 ['NLGH · Tableaux de prix et salaires, page 7','https://nlghistoire.fr/documents/NLGH%20-%20prix%20%26%20salaires%2019-20%C3%A8me%20si%C3%A8cles%20a.pdf#page=7'],
 ['NBER et FRED · 34 articles à Paris','https://fred.stlouisfed.org/data/M04H3BFR00PARM360NNBR'],
 ['Bureau of Labor Statistics · France, 1938–1947','https://fraser.stlouisfed.org/files/docs/publications/bls_mlr/bls_mlr_194708.pdf#page=16']
];
