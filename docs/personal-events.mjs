import {funds} from './ressources.mjs';
import {seededRandom} from './names.mjs';
// All characters and incidents are fictional. No historical dates are altered.
const c=(label,reply,delta={},min={})=>({label,reply,delta,min});
const e=(id,title,minAge,maxAge,text,choices,more={})=>({id,title,minAge,maxAge,text,choices,...more});
const pool=[
 e('valise-40','Un peu de place',6,80,'Un sac de voyage reste ouvert au milieu de la pièce. Tout ne tiendra pas dedans.',[
  c('Glisser le petit album entre deux chemises','Le visage de tes proches voyagera avec toi.',{bienetre:3,liens:2}),
  c('Préférer la boîte à repriser','Du fil et quelques boutons rendront bien des services.',{habilete:3,reserve:2})],{from:1940,to:1940}),
 e('savon-41','Le dernier morceau de savon',6,80,'Sur le rebord de la cuvette, il ne reste qu’un mince éclat de savon.',[
  c('Rassembler les petits restes','Un carré de tissu garde les morceaux ensemble.',{habilete:4,reserve:2}),
  c('Organiser une lessive commune','On se relaie auprès de la bassine.',{liens:4,energie:-2})],{from:1941,to:1941}),
 e('laine-42','La laine du vieux gilet',6,80,'Un coude troué, une manche trop courte. Sur les genoux de ta voisine, le vieux gilet redevient une pelote.',[
  c('Tenir l’écheveau','Peu à peu, le fil se démêle. La conversation aussi.',{liens:4,habilete:2}),
  c('Apprendre à monter les mailles','La première rangée est irrégulière. Tu la gardes pour te souvenir de tes débuts.',{habilete:5})],{from:1942,to:1942}),
 e('enveloppe-43','Le dos d’une enveloppe',6,80,'Sous la lampe, une enveloppe déjà utilisée offre encore un peu de papier blanc.',[
  c('Y inscrire une chanson de famille','Tu demandes à un proche de te rappeler les paroles oubliées.',{liens:4,bienetre:2}),
  c('Faire un croquis de la maison','Tu traces de mémoire le contour des fenêtres.',{habilete:3,bienetre:2})],{from:1943,to:1943}),
 e('voix-44','La voix du voisin',6,80,'Un voisin revient après des mois d’absence. Sa voix a changé. Il hésite à entrer.',[
  c('Lui offrir une chaise','Vous restez un moment ensemble, sans presser les mots.',{liens:5}),
  c('Prévenir ses proches','On vient à sa rencontre depuis le bout de la rue.',{liens:4,energie:-1})],{from:1944,to:1944}),
 e('ecole-45','Les livres retrouvés',6,80,'Des livres de classe ont été retrouvés dans une malle, certains sans couverture.',[
  c('Recoudre les cahiers','Tu retrouves les gestes de la reliure.',{habilete:4,savoir:2}),
  c('Organiser un prêt entre familles','Sur une feuille, tu notes le premier nom et la date de retour.',{liens:4,savoir:2})],{from:1945,to:1945}),
 e('ruban','Un ruban de couleur',4,7,'Un proche rapporte une chute de tissu. Tu veux en faire quelque chose à toi.',[
  c('Fabriquer un petit jouet','Les mains tâtonnent puis réussissent un nœud.',{habilete:4,bienetre:3}),
  c('Offrir le ruban à un autre enfant','Un sourire inattendu récompense ton geste.',{liens:5,bienetre:2})]),
 e('conte','Une histoire au coin du feu',4,9,'Une personne âgée du voisinage raconte un souvenir de son enfance.',[
  c('Écouter et poser des questions','Tu retiens des mots et une histoire à redire.',{savoir:4,liens:3}),
  c('Imiter les personnages en jouant','Le récit devient une aventure inventée.',{bienetre:5,habilete:2})]),
 e('jouet-casse','Le jouet cassé',4,9,'Ton jouet préféré se brise au cours d’un jeu.',[
  c('Chercher avec un adulte comment le réparer','Tu découvres la patience et les outils simples.',{habilete:5,energie:-2}),
  c('Partager le jeu d’un voisin','La déception passe lorsque le jeu reprend.',{liens:4,bienetre:3})]),
 e('dessin','Un dessin à garder',4,12,'Une feuille et un crayon sont disponibles. Tu as envie de dessiner ton foyer.',[
  c('Dessiner les gens de la maison','Le dessin suscite une conversation affectueuse.',{bienetre:4,liens:3}),
  c('Observer les détails puis les reproduire','Tu apprends à regarder autrement les objets familiers.',{savoir:3,habilete:3})]),
 e('lecture','Le cahier prêté',6,13,'Un camarade propose de te prêter un cahier de lecture pour quelques jours.',[
  c('Lire et rendre le cahier avec soin','Tu découvres quelques récits et le plaisir de lire.',{savoir:6,energie:-2}),
  c('Lire ensemble à voix haute','Vous vous aidez sur les passages difficiles.',{savoir:3,liens:4})]),
 e('plume','Une plume qui accroche',6,14,'Une page d’écriture est tachée d’encre. Tu hésites à la recommencer.',[
  c('Recommencer soigneusement','Tu gagnes en assurance dans l’écriture.',{savoir:4,habilete:3,energie:-2}),
  c('Demander comment éviter la prochaine tache','Une astuce toute simple te rassure.',{savoir:3,liens:3})]),
 e('cour','Une dispute dans la cour',6,13,'Un désaccord interrompt un jeu avec les autres enfants.',[
  c('Écouter les deux versions','Le jeu reprend plus calmement.',{liens:5,bienetre:2}),
  c('Prendre un moment pour toi','Tu retrouves ton calme avant de retourner au jeu.',{bienetre:4,energie:2})]),
 e('collection','Les trésors de la nature',6,14,'Tu remarques des feuilles, plumes et cailloux aux formes étonnantes.',[
  c('Les classer et noter ce que tu observes','Ton petit inventaire stimule la curiosité.',{savoir:5,habilete:2}),
  c('Faire découvrir tes trouvailles à un proche','Votre promenade devient un souvenir commun.',{liens:4,bienetre:3})]),
 e('course','Une course au marché',8,15,'On te confie une petite commission avec des consignes précises.',[
  c('Noter mentalement les consignes et les prix','Tu rapportes ce qui est demandé.',{habilete:4,savoir:2}),
  c('Demander de l’aide si tu hésites','Un commerçant répond à tes questions.',{liens:3,habilete:3})]),
 e('spectacle','Une représentation de passage',8,20,'Un spectacle de musique ou de théâtre annoncé dans les environs attire ton attention.',[
  c('Y aller avec un proche','La soirée laisse un souvenir joyeux.',{reserve:-4,bienetre:6,liens:2},{reserve:4}),
  c('Écouter les récits de ceux qui y sont allés','Tu imagines le décor et les personnages.',{savoir:2,liens:3})]),
 e('atelier-ado','Un artisan montre son métier',12,20,'Une personne du voisinage t’invite à observer un geste de métier, sans te confier de travail dangereux.',[
  c('Observer puis essayer un geste simple','Tu comprends l’intérêt d’un outil et d’un savoir-faire.',{habilete:6,energie:-2}),
  c('L’interroger sur son parcours','Tu découvres un chemin professionnel possible.',{savoir:4,liens:3})]),
 e('lettre-ami','Une lettre à écrire',12,25,'Une connaissance a déménagé. Tu voudrais continuer à lui donner de tes nouvelles.',[
  c('Rédiger une longue lettre','Tu trouves les mots pour entretenir le lien.',{liens:5,savoir:2,energie:-2}),
  c('Envoyer quelques mots simples','Le contact reste vivant sans te coûter beaucoup de temps.',{liens:3,bienetre:2})]),
 e('livre','Un livre d’occasion',12,60,'Un ouvrage d’occasion attire ton attention ; ses pages sont un peu usées.',[
  c('Consacrer une petite somme au livre','La lecture nourrit de nouvelles idées.',{reserve:-5,savoir:6,bienetre:2},{reserve:5}),
  c('Chercher à l’emprunter','Tu obtiens un accès plus modeste mais enrichissant.',{savoir:3,liens:2})]),
 e('promenade','Une promenade inattendue',12,70,'Une journée moins chargée te permet de sortir et regarder les alentours.',[
  c('Partir avec une connaissance','La conversation rend la journée agréable.',{liens:4,bienetre:4}),
  c('Prendre le temps de marcher seul','Tu retrouves un peu d’énergie.',{energie:5,bienetre:3})]),
 e('formation','Une leçon après le travail',14,45,'Quelqu’un propose de transmettre une notion utile en fin de journée.',[
  c('Consacrer une soirée à apprendre','La fatigue est réelle mais tu retiens de nouvelles choses.',{savoir:5,habilete:3,energie:-3}),
  c('Demander des indications pour apprendre à ton rythme','Un échange bref ouvre une piste.',{savoir:3,liens:2})]),
 e('erreur','Un ouvrage mal terminé',14,65,'Une petite tâche manuelle n’a pas donné le résultat espéré.',[
  c('Reprendre tranquillement le geste','La seconde tentative améliore ton habileté.',{habilete:6,energie:-3}),
  c('Demander un avis extérieur','Une personne expérimentée t’explique ce qui manquait.',{habilete:3,liens:3})]),
 e('invitation','Une invitation à une fête',15,65,'Une fête de quartier ou de village est annoncée. On te propose de venir.',[
  c('Partager un moment avec les voisins','Tu rentres avec de nouveaux sujets de conversation.',{liens:5,bienetre:4,energie:-2}),
  c('Faire une courte visite puis rentrer','Tu gardes un bon souvenir sans trop te fatiguer.',{liens:3,energie:2})]),
 e('depense','Une dépense imprévue',18,70,'Un objet du foyer doit être remplacé plus tôt que prévu.',[
  c('Le remplacer avec les réserves','Le foyer retrouve son confort.',{reserve:-6,bienetre:4},{reserve:6}),
  c('Chercher une solution provisoire','Tu évites la dépense immédiate en y consacrant du temps.',{habilete:3,energie:-3})]),
 e('voisin','Un voisin demande de l’aide',18,70,'Un voisin doit déplacer quelques objets et manque d’un coup de main.',[
  c('L’aider selon tes possibilités','Le voisin apprécie ton soutien.',{liens:4,reputation:3,energie:-3}),
  c('L’orienter vers une autre personne','Tu rends service sans prendre une charge supplémentaire.',{liens:2,reputation:2})]),
 e('repos','Une journée de fatigue',18,70,'Après plusieurs journées chargées, tu sens que ton rythme devient difficile à tenir.',[
  c('Alléger autant que possible tes tâches','Le repos t’aide à récupérer.',{energie:6,bienetre:3}),
  c('Répartir les tâches avec les proches','L’organisation allège les efforts de chacun.',{energie:4,liens:3})]),
 e('cuisine','Une recette transmise',14,70,'Une personne de ton entourage propose de te montrer une recette familiale.',[
  c('Préparer le plat ensemble','Tu apprends des gestes et partages un bon moment.',{habilete:4,liens:4}),
  c('Noter les ingrédients et les étapes','La recette devient un savoir que tu pourras transmettre.',{savoir:3,habilete:3})]),
 e('troc','Un échange entre voisins',18,70,'Un voisin propose un échange de services ou de petits objets utiles.',[
  c('Organiser un échange équilibré','Chacun y trouve une petite utilité.',{reserve:4,liens:3}),
  c('Ne pas accepter mais rester cordial','Tu gardes de bonnes relations sans engagement.',{liens:2})]),
 e('marchand','Une devanture animée',14,65,'Les vitrines et les conversations d’un commerce parisien attirent ton regard.',[
  c('Observer les produits et les prix','Tu comprends un peu mieux les habitudes de la ville.',{savoir:4,habilete:2}),
  c('Échanger quelques nouvelles avec les habitués','Tu te sens davantage intégré au quartier.',{liens:4,bienetre:2})],{region:'paris'}),
 e('bd-lecture','Un journal illustré',10,65,'Un journal illustré circule de main en main dans le quartier.',[
  c('Lire les articles et regarder les gravures','Tu découvres des sujets nouveaux.',{savoir:5,energie:-1}),
  c('Discuter d’une illustration avec un proche','Une conversation remplace la lecture solitaire.',{savoir:2,liens:4})],{region:'paris'}),
 e('jardin','Le coin de jardin',8,70,'Une petite parcelle de terre demande de l’attention et quelques gestes réguliers.',[
  c('Apprendre à l’entretenir avec un proche','Tu observes les saisons et les gestes utiles.',{habilete:5,liens:2,energie:-2}),
  c('Observer les plantes le temps d’une pause','Le calme de l’endroit te fait du bien.',{bienetre:4,energie:3})],{region:'village'}),
 e('foire','La foire du bourg',8,70,'Une foire attire des gens des environs, avec des produits et des outils variés.',[
  c('Faire le tour des étals et poser des questions','Tu découvres des savoir-faire et de nouvelles personnes.',{savoir:3,liens:3}),
  c('Profiter du moment avec tes proches','Tu rentres avec quelques souvenirs heureux.',{bienetre:5,liens:2})],{region:'village'}),
 e('conjoint-soiree','Une soirée à deux',21,70,'Ton conjoint et toi trouvez enfin un moment de calme dans la semaine.',[
  c('Parler de vos projets','Vous échangez sans précipitation.',{liens:5,bienetre:3}),
  c('Partager une activité simple','Le moment de détente vous rapproche.',{bienetre:5,energie:2})],{context:'partner'}),
 e('enfant-question','La question d’un enfant',21,70,'Un enfant du foyer te pose une question sur quelque chose qu’il vient de découvrir.',[
  c('Prendre le temps de lui expliquer','L’échange enrichit le lien familial.',{liens:5,savoir:2,energie:-2}),
  c('Chercher ensemble une réponse','La curiosité devient un moment partagé.',{liens:3,savoir:4})],{context:'child'}),
 e('guerre-lettre','Des nouvelles attendues',16,70,'Pendant ces années difficiles, une correspondance familiale prend une importance nouvelle.',[
  c('Écrire quelques mots rassurants','Tu gardes un lien avec les personnes qui te sont chères.',{liens:6,bienetre:2}),
  c('Relire une lettre déjà reçue','Les mots familiers apportent un réconfort.',{bienetre:4,energie:2})],{from:1914,to:1918,wartime:true}),
 e('guerre-foyer','Les soucis du foyer',12,70,'Le quotidien est incertain. Un proche propose de mieux répartir les tâches et les ressources.',[
  c('Organiser l’entraide','Les petites contributions rendent la vie moins pénible.',{liens:4,reserve:3,energie:-2}),
  c('Réduire une dépense non essentielle','Tu conserves un peu de marge pour les jours suivants.',{reserve:4,bienetre:-2})],{from:1914,to:1918}),
 e('retour','Reprendre les habitudes',18,70,'Après les années de conflit, reprendre le cours de la vie demande du temps.',[
  c('Retrouver un cercle de connaissances','Des conversations renouent des liens.',{liens:6,bienetre:3}),
  c('Reprendre peu à peu une activité ordinaire','Tu retrouves certains repères.',{habilete:4,energie:2})],{from:1919,to:1923}),
 e('radio','Une voix venue de loin',12,70,'Une connaissance possède un poste de TSF et te fait écouter une émission.',[
  c('Écouter et questionner son propriétaire','Une nouvelle technique devient plus familière.',{savoir:5,bienetre:3}),
  c('Partager la découverte avec les proches','Vous discutez des voix entendues.',{liens:4,savoir:2})],{from:1925,to:1939}),
 e('crise-budget','Les comptes du mois',18,70,'Une période d’incertitude rend les conversations sur les dépenses plus fréquentes.',[
  c('Revoir les dépenses avec le foyer','Tu dégages une petite marge.',{reserve:5,energie:-2}),
  c('Chercher un conseil auprès d’un proche','Une conversation aide à envisager les possibilités.',{liens:4,savoir:2})],{from:1931,to:1939}),
 e('experience','Un savoir-faire reconnu',20,70,'Une personne remarque ton expérience et te demande comment tu effectues un geste.',[
  c('Prendre le temps de lui montrer','Ton expérience est appréciée.',{reputation:5,liens:3,energie:-2}),
  c('Donner quelques indications utiles','Tu aides sans interrompre longtemps ton activité.',{reputation:3,habilete:2})],{context:'work'}),
 e('souvenir','Des souvenirs à transmettre',40,70,'En regardant de vieux papiers, tu repenses aux choix qui ont marqué ta vie.',[
  c('Raconter un souvenir à un proche','Une partie de ton histoire passe à une autre personne.',{liens:5,bienetre:3}),
  c('Mettre tes souvenirs par écrit','Tu prends plaisir à faire le point sur le chemin parcouru.',{savoir:3,bienetre:4})]),
 e('photo','Une photographie de souvenir',14,70,'Un photographe ou une connaissance propose de fixer un souvenir en image.',[
  c('Participer à la photographie','Le moment devient un souvenir commun.',{reserve:-5,bienetre:5,liens:2},{reserve:5}),
  c('Garder le souvenir de la rencontre','La journée reste marquante sans dépense.',{bienetre:3,liens:2})])
];
// Contextual incidents are fictional, drawn from already recorded circumstances.
// Unlike current resource levels, triggers from completed years stay stable while
// the player edits plans. The 1940–45 dated scenes retain their precedence.
pool.push(
 e('dette-carnet','Le carnet de comptes',18,75,'Le carnet de comptes reste ouvert. Les charges de l’année passée ont laissé un manque.',[
  c('Chercher avec les proches comment répartir les tâches','Vous distinguez les dépenses urgentes et les choses qui peuvent attendre.',{liens:3,habilete:2,energie:-2}),
  c('Prendre un moment pour revoir les chiffres','Tu prépares les choix de l’année avec davantage de recul.',{savoir:3,bienetre:2})],{trigger:'debt'}),
 e('facture-provisoire','Une réparation à faire',18,75,'Un objet d’usage quotidien a besoin d’être repris. Le foyer hésite devant cette nouvelle dépense.',[
  c('Confier la réparation à une personne du quartier','Le service a un prix, mais le temps libéré est appréciable.',{reserve:-4,energie:3,liens:2},{reserve:4}),
  c('Tenter une réparation avec ce qui existe au foyer','Tu consacres une partie de la journée à un travail patient.',{habilete:4,energie:-3})],{trigger:'debt'}),
 e('journee-chargee','Une semaine trop remplie',14,75,'Les efforts de l’année précédente se font sentir. Il faut trouver un rythme différent.',[
  c('Renoncer à une obligation non urgente','Tu retrouves un peu de disponibilité pour toi.',{energie:6,bienetre:2,reputation:-1}),
  c('Demander un relais à une personne de confiance','L’entraide allège la charge sans tout résoudre.',{energie:3,liens:4})],{trigger:'strain'}),
 e('soiree-calme','Une soirée sans travail',14,75,'Tu pourrais continuer tes occupations, mais une soirée tranquille semble précieuse.',[
  c('Garder la soirée pour te reposer','Tu laisses les tâches attendre jusqu’au lendemain.',{energie:6,bienetre:3}),
  c('Partager un moment simple avec un proche','Vous retrouvez le plaisir de parler sans vous presser.',{liens:4,bienetre:4})],{trigger:'strain'}),
 e('cahier-nouveau','Le cahier de notions',6,16,'Tu relis ce que tu as appris au cours de l’année passée et une question te vient.',[
  c('Chercher la réponse en lisant','Tu découvres quelques notions nouvelles.',{savoir:5,energie:-1}),
  c('Demander à quelqu’un de te montrer','Le geste devient plus clair et vous échangez.',{habilete:4,liens:2})],{trigger:'study'}),
 e('premiers-gages','Les premiers gages',16,40,'Les rémunérations déjà gagnées te rappellent l’effort que représente chaque journée de travail.',[
  c('Noter les dépenses à prévoir','Tu apprends à distinguer envie et nécessité.',{savoir:3,habilete:2}),
  c('Raconter à un proche tes débuts au travail','Le souvenir de cette expérience devient un sujet de conversation.',{liens:4,bienetre:2})],{trigger:'paid'}),
 e('nouveau-rythme-enfant','Un rythme à trouver',21,70,'L’arrivée récente d’un enfant a transformé les habitudes du foyer.',[
  c('Organiser les tâches avec les adultes du foyer','Une nouvelle répartition se dessine autour du berceau.',{liens:4,energie:2}),
  c('Préparer quelques affaires à transmettre','Tu t’occupes de petits objets qui pourront resservir.',{habilete:4,bienetre:2,energie:-2})],{trigger:'birth'}),
 e('enfant-curieux','Une question qui surprend',21,75,'Un enfant de la famille grandit et pose des questions sur les gestes des adultes.',[
  c('Lui raconter comment tu as appris','Ton récit suscite de nouvelles questions.',{liens:5,bienetre:2}),
  c('Montrer un geste en prenant votre temps','Le moment partagé t’oblige à préciser ton propre savoir-faire.',{habilete:3,liens:3,energie:-2})],{trigger:'children'}),
 e('quartier-retour','Une porte familière',8,75,'Tu repenses aux lieux déjà visités. Une devanture devenue familière te donne envie de renouer le contact.',[
  c('Échanger quelques nouvelles en passant','Les habitudes du quartier prennent un visage plus personnel.',{liens:4,bienetre:3}),
  c('Observer les changements depuis ta dernière visite','Tu remarques des détails qui t’avaient échappé.',{savoir:4,habilete:1})],{trigger:'visits'}),
 e('petit-album','Les souvenirs rangés',35,75,'Des objets conservés au fil des années occupent un tiroir. Chacun rappelle un choix.',[
  c('Les classer et raconter leur histoire','Les souvenirs prennent une place dans la mémoire familiale.',{liens:4,savoir:2}),
  c('Garder un moment pour repenser à leur histoire','Tu mesures le chemin parcouru avec émotion.',{bienetre:5,energie:2})],{trigger:'memories'}),
 e('volets-pluie','Le volet qui claque',12,75,'Le vent secoue un volet. Un petit entretien éviterait des ennuis plus tard.',[
  c('Prendre le temps de vérifier les fixations avec un adulte ou un proche','Tu te familiarises avec un geste d’entretien simple.',{habilete:4,energie:-2}),
  c('Demander conseil au voisinage','Vous discutez des solutions disponibles.',{liens:3,savoir:2})],{trigger:'rural',region:'village'}),
 e('rue-familiere','Le bruit de la rue',12,75,'Une rue animée te rappelle combien les habitudes changent autour de toi.',[
  c('Observer les métiers et les passants','Tu découvres de nouveaux aspects de la vie quotidienne.',{savoir:4,energie:-1}),
  c('Partager une pause avec une connaissance','La conversation t’éloigne un instant de l’agitation.',{liens:3,bienetre:3})],{trigger:'urban',region:'paris'})
);
export function contextReason(s,event){
 const p=s.family.find(q=>q.id===s.actorId),past=s.journal.at(-1),y=s.year;
 if(!p||!event?.trigger)return null;
 const child=q=>q.parents.includes(p.id)&&(q.deathYear===null||q.deathYear>=y);
 switch(event.trigger){
  case 'debt':return s.home?.years.findLast(b=>b.year<y&&b.budget)?.budget?.balance<0?'Les comptes du foyer ont laissé un déficit.':null;
  case 'strain':return past?.actorId===p.id&&past.changes.energie<=-4?'L’année précédente a été fatigante.':null;
  case 'study':return past?.actorId===p.id&&past.changes.savoir>0?'Tu as appris de nouvelles notions l’année passée.':null;
  case 'paid':return s.professional?.entries.some(x=>x.actorId===p.id&&x.year<y&&x.amount>0)?'Tes premières années rémunérées.':null;
  case 'birth':return s.family.some(q=>child(q)&&q.birthYear>=y-1&&q.birthYear<=y)?'Un enfant est arrivé récemment.':null;
  case 'children':return s.family.some(q=>child(q)&&y-q.birthYear>=4&&y-q.birthYear<=12)?'Un enfant grandit au foyer.':null;
  case 'visits':return (s.visits?.history??[]).filter(x=>x.actorId===p.id&&x.year<y).length>=2?'Tu connais déjà plusieurs lieux.':null;
  case 'memories':return s.objects.filter(x=>x.originId===p.id&&x.year<y).length>=2?'Tes souvenirs se sont accumulés.':null;
  case 'rural':return s.region==='village'?'La vie du bourg.':null;
  case 'urban':return s.region==='paris'?'La vie du quartier.':null;
  default:return null;
 }
}
export const personalEvents=Object.freeze(pool.map(event=>Object.freeze({...event,choices:Object.freeze(event.choices.map(ch=>Object.freeze({...ch,delta:Object.freeze(ch.delta),min:Object.freeze(ch.min)})))})));
const byId=new Map(personalEvents.map(event=>[event.id,event]));
export const personalEventById=id=>byId.get(id)??null;
export function sideSeed(s){
 if(s.sideStory)return s.sideStory.seed;
 const root=s.family.find(p=>p.id==='p0');
 // Legacy families need no migration write just to display a random event.
 return ['legacy',root.name,root.sex,s.region,s.wealth,...s.family.filter(p=>['p1','p2'].includes(p.id)).map(p=>p.name)].join('|');
}
export function fitsYear(event,age,year,region){
 return Number.isInteger(age)&&age>=event.minAge&&age<=event.maxAge&&year>=(event.from??1884)&&year<=(event.to??1939)&&(!event.region||event.region===region);
}
function fitsContext(s,event,p){
 if(p.war==='mobilise'&&s.year>=1914&&s.year<=1918&&!event.wartime)return false;
 if(event.context==='partner')return s.family.some(q=>q.id===p.partnerId&&q.deathYear===null);
 if(event.context==='child')return s.family.some(q=>q.parents.includes(p.id)&&q.deathYear===null&&s.year-q.birthYear>=3);
 if(event.context==='work')return ['artisan','employe','terrain','apprentissage','formation'].includes(p.career)||['atelier','foyer'].includes(p.track);
 return true;
}
export function personalEventFor(s){
 if(s.ended||s.year<1884||s.year>1945||s.age<4||s.sideStory?.entries.some(r=>r.year===s.year))return null;
 const p=s.family.find(q=>q.id===s.actorId);if(!p?.stats||p.deathYear!==null)return null;
 const seed=sideSeed(s);
 // About two years out of five, independently of reloading and of the active family member.
 const used=new Set((s.sideStory?.entries??[]).map(r=>r.eventId));
 const valid=personalEvents.filter(event=>!used.has(event.id)&&fitsYear(event,s.age,s.year,s.region)&&fitsContext(s,event,p));
 const contextual=valid.filter(event=>event.trigger&&contextReason(s,event));
 const ordinary=valid.filter(event=>!event.trigger);
 const chance=seededRandom(seed+'|occasion|'+s.year)();
 if(chance>=(contextual.length ? .55 : .40))return null;
 const prefer=contextual.length&&seededRandom(seed+'|context|'+s.year)()<.70;
 const choices=prefer||!ordinary.length?contextual:ordinary;
 if(!choices.length)return null;
 return choices[Math.floor(seededRandom(seed+'|scene|'+s.year+'|'+p.id)()*choices.length)];
}
export function personalChoiceAvailable(s,choice){return !!choice&&Object.entries(choice.min).every(([k,v])=>(k==='reserve'?funds(s):s.stats[k])>=v);}
export function personalRecordText(record){
 const e=personalEventById(record.eventId);if(!e)return null;
 const c=record.choice===null?null:e.choices[record.choice];
 return {title:e.title,choice:c?.label??'Passer cet événement',reply:c?.reply??'La vie quotidienne suit son cours.'};
}
