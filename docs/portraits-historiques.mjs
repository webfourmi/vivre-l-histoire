import {seededRandom} from './names.mjs';

// Editorial casting, not a population survey. Nationality or ancestry cannot
// be inferred from a face. All assets depict fictitious people.
// A broader palette prevents one model from representing one third of all NPCs.
// Paris in the interwar period had more documented international artistic and
// intellectual exchanges. Keep the whole bank usable, including rural settings,
// without assuming exact ethnic proportions or excluding any portrait.
export function historicalPalette(region,year,seed){
 const palette=[0,2,3,4];
 const draw=seededRandom(seed+'|portrait-palette')();
 if(draw<(region==='paris'&&year>=1918?.65:region==='paris'?.25:.12))palette.push(1);
 return palette;
}
export function historicalFace(region,year,seed){
 const palette=historicalPalette(region,year,seed);
 return palette[Math.floor(seededRandom(seed+'|portrait-pick')()*palette.length)];
}
export const portraitSources=[
 ['Musée national de l’histoire de l’immigration · Le studio de musique','https://www.histoire-immigration.fr/exposition-permanente/le-studio-de-musique'],
 ['BnF · Les Noirs en France du XVIIIᵉ siècle à nos jours','https://salleovale.bnf.fr/fr/selections-thematiques/les-noirs-en-france-du-18eme-siecle-nos-jours-2e-ed-macodou-ndiaye-et'],
 ['Musée national de l’histoire de l’immigration · Voix panafricaines à Paris (1920–1950)','https://www.histoire-immigration.fr/hommes-migrations/article/voix-panafricaines-paris-1920-1950'],
 ['Musée national de l’histoire de l’immigration · Montparnasse noir','https://www.histoire-immigration.fr/en/node/624']
];
