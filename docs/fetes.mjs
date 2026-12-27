// Fixed dates are sourced. Recurring local scenes, costs and effects are fictional.
const sources={
 flowers:['Mairie de Paris Centre · Le marché aux fleurs','https://mairiepariscentre.paris.fr/pages/de-napoleon-a-elisabeth-ii-l-eclosion-du-marche-aux-fleurs-de-la-cite-16781'],
 july:['Élysée · La fête nationale','https://www.elysee.fr/la-presidence/la-fete-nationale-du-14-juillet'],
 peace:['Archives de Paris · L’armistice en images','https://archives.paris.fr/offre-culturelle/expositions-virtuelles/variete-des-usages-de-la-photographie-dans-les-fonds-des-archives-de-paris'],
 parade:['Archives de Paris · Le défilé de la victoire','https://archives.paris.fr/offre-pedagogique/ressources-pedagogiques/paris-et-les-parisiens-pendant-la-grande-guerre/la-fin-de-la-guerre-1918-1919'],
 vines:['Ville de Paris · Les vignes de Montmartre','https://paris-v4.paris.fr/pages/la-vigne-de-montmartre-symbolise-une-ancestrale-tradition-viticole-9518'],
 liberation:['Mairie du 20ᵉ · La libération de Paris','https://mairie20.paris.fr/pages/il-etait-une-fois-le-25-aout-1944-paris-est-liberee-18400'],
 victory:['Chemins de mémoire · 8 mai 1945','https://www.cheminsdememoire.gouv.fr/fr/8-mai-commemoration-de-la-victoire-du-8-mai-1945']
};
const event=(id,month,date,title,cost,delta,story,when,source,art=null)=>({
 id,month,date,title,cost,delta,story,when,source:sources[source],art,
 season:month<3||month===12?'Hiver':month<6?'Printemps':month<9?'Été':'Automne'
});
const calm=y=>y<1914||y>=1919&&y<1939||y===1945;
const spring=y=>calm(y)||y===1914||y===1939;
const july=(y,r)=>spring(y)&&!(r==='paris'&&y===1919);
const wartime=y=>y>=1914&&y<=1918||y>=1939&&y<=1944;
export const festivities=[
 event('flower-market',4,'Avril','Le marché aux fleurs de la Cité',2,{bienetre:4,savoir:2},'Entre deux rangs de pots, une marchande explique comment faire reprendre un géranium sur un rebord de fenêtre. La famille repart avec une bouture enveloppée de papier.',(y,r)=>r==='paris'&&spring(y),'flowers'),
 event('seed-market',4,'Avril','Le marché aux plants du bourg',2,{habilete:4,liens:2},'Sur une planche posée entre deux tréteaux, les plants de chou attendent, racines dans un linge humide. Un voisin propose de partager une botte.',(y,r)=>r==='village'&&spring(y)),
 event('victory-45',5,'8 mai 1945','Le jour de la Victoire',0,{liens:5,bienetre:3},'Les cloches sonnent. Sur le pas de la porte, on s’embrasse, puis quelqu’un demande doucement si la famille a reçu des nouvelles des absents.',y=>y===1945,'victory'),
 event('july-ball',7,'14 juillet','Le bal du 14 Juillet',3,{liens:6,bienetre:4},'Deux voisins tendent une guirlande entre les façades. Un accordéon donne le départ. On déplace les bancs pour laisser aux couples la place de tourner.',july,'july',1),
 event('parade-19',7,'14 juillet 1919','Le défilé de la Victoire',0,{savoir:4,liens:4},'La famille a quitté le quartier à l’aube. Depuis le trottoir, on aperçoit le cortège entre deux épaules. Une femme serre contre elle une photographie.',(y,r)=>r==='paris'&&y===1919,'parade'),
 event('harvest',8,'Fin août','Le repas de fin de moisson',2,{liens:5,energie:3},'Une nappe court sur deux grandes tables mises bout à bout. Chacun apporte sa cuillère. On garde le bout de pain le plus doré pour celui qui ramène la dernière charrette.',(y,r)=>r==='village'&&calm(y)),
 event('paris-44',8,'25 août 1944','Les drapeaux aux fenêtres',0,{liens:4,savoir:4},'Des cris montent de la rue. Une voisine déplie un drapeau précieusement gardé. La famille l’aide à l’attacher au balcon, puis reste à l’abri.',(y,r)=>r==='paris'&&y===1944,'liberation'),
 event('montmartre',10,'Automne','Les vendanges de Montmartre',3,{savoir:4,bienetre:4},'Dans les rues en pente, la foule ralentit derrière les musiciens. On se hisse sur la pointe des pieds pour apercevoir les paniers de raisins.',(y,r)=>r==='paris'&&y>=1934&&y<=1938,'vines'),
 event('armistice',11,'11 novembre 1918','La nouvelle de l’armistice',0,{liens:5,savoir:3},'Les fenêtres s’ouvrent une à une. On se répète la nouvelle pour y croire. La guerre s’arrête, mais la famille ne sait pas encore quand les soldats rentreront.',y=>y===1918,'peace'),
 event('parcel',12,'Décembre','La veillée des colis',0,{liens:4,habilete:3},'Dans la cuisine, on découpe du carton pour protéger un petit paquet de provisions. Une ficelle, un mot glissé sous le nœud, et le colis est prêt pour les voisins.',wartime),
 event('winter-market',12,'Décembre','Les étals de fin d’année',1,{bienetre:3,liens:3},'Un marchand verse les marrons brûlants dans un cornet. On se réchauffe les doigts en regardant les jouets de bois alignés sur une toile cirée.',calm)
];
// The original festivities retain their IDs, including in older backups.
export const localDates={
 feast:{month:8,date:'Août'},guinguette:{month:6,date:'Juin'},fair:{month:9,date:'Septembre'},winter:{month:1,date:'Janvier'}
};
