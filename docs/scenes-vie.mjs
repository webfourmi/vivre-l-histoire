// Les nouvelles locales sont celles du corpus documenté. Le foyer et ses réponses sont fictifs.
import {personality,childWishes} from './personnalites.mjs';
import {actuality} from './actualite.mjs';
import {occupation,jobName} from './metiers.mjs';
import {workMode} from './etapes-vie.mjs';
import {residents} from './lignees.mjs';

const early=[
 ['Le linge sèche près du berceau. Qui veillera cette nuit ?', 'Organiser des tours de veille','Le bruit des pas dans la chambre finit par te rassurer.',{sante:5,liens:4,energie:-2}],
 ['Une cuillère tinte contre un bol. Tu tends les mains.', 'Te laisser essayer de manger à la cuillère','La table porte encore les traces de tes premières tentatives.',{habilete:5,bienetre:3}],
 ['Une voix fredonne dans la cuisine. Tu répètes la dernière syllabe.', 'Inventer une comptine ensemble','Tu réclames le même refrain chaque soir.',{liens:4,bienetre:4}],
 ['Une couverture râpeuse glisse du lit au milieu de la nuit.', 'Transformer un vieux manteau en édredon','Le tissu garde une légère odeur de savon.',{sante:4,habilete:3}],
 ['Un enfant de ton âge t’observe derrière la porte.', 'Partager tes trésors pour inventer un jeu','À deux, quelques riens suffisent pour ouvrir une boutique.',{liens:5,habilete:3}],
 ['Une silhouette de fer se dessine sur un journal déplié.', 'Essayer de bâtir la tour avec des bouts de bois','Ta tour penche un peu, mais tient jusqu’au dîner.',{habilete:5,savoir:3}]
];
export function dailyScene(s){
 const news=actuality(s);if(!news)return null;
 const me=s.family.find(p=>p.id===s.actorId),town=s.region==='paris',y=s.year;
 const kin=id=>s.family.find(p=>p.id===id&&p.deathYear===null&&!p.unionEnd);
 const elder=me.parents.map(kin).find(Boolean),mate=kin(me.partnerId);
 const child=residents(s).find(p=>p.parents.includes(me.id)&&y-p.birthYear>=6&&y-p.birthYear<18);
 const {training,work}=occupation(s),job=training?.job??(workMode(s)!=='retired'?work?.job:null);
 const respond=(text,label,reply,delta)=>({headline:news.title,local:news.scene,text,choice:{daily:true,label,reply,delta}});
 if(s.age<6)return respond(...early[s.age]);
 if(me.war==='mobilise')return respond('Le papier de ta lettre se froisse dans ta poche. Il reste quelques lignes.',
  'Raconter un souvenir de la maison','La lettre repart avec le récit d’un dimanche heureux.',{bienetre:4,liens:4,energie:-2});
 if(y===1910){
  if(!town)return respond('Sur la table, une carte de Paris passe de main en main. On cherche les rues inondées.',
   'Réunir du linge pour les sinistrés','Au départ du colis, chacun a glissé un petit mot entre les draps.',{liens:5,reputation:4,energie:-4});
  if(elder&&s.age>=18)return respond(elder.name+' te propose un lit au sec si l’eau gagne ta rue.',
   'Passer quelques nuits chez '+elder.name,'Autour du poêle, les nouvelles du fleuve alternent avec les souvenirs d’enfance.',{sante:4,liens:5,energie:-3});
  return respond('Une voisine cherche des bras pour mettre ses affaires à l’abri.',
   'Aider à monter les albums à l’étage','Les photographies de famille sont sauvées.',{liens:6,reputation:4,energie:-5});
 }
 if(y===1897&&me.id==='p0')return respond('Un cahier ouvert, un tablier et les comptes de la maison attendent sur la table. Quel chemin prendre ?',null,null,{});
 if(s.age<14&&s.age%3===0)return respond('Un vieux cahier a encore quelques pages blanches. Tu sors ta plus belle plume.',
  'Commencer ton propre petit journal','Tu recopies le titre du jour, puis tu racontes ce que tu as vu.',{savoir:6,bienetre:2,energie:-2});
 if(s.age<14&&s.age%3===1)return respond('Les grands discutent. Tu ne comprends pas tous les mots.',
  'Questionner les adultes sur ce que tu viens d’entendre','On prend le temps de t’expliquer. Cette fois, tu peux suivre la conversation.',{savoir:4,liens:4});
 if(s.age<14)return respond(town?'Devant le kiosque, tu déchiffres les grands titres à voix basse.':'Une feuille de journal a servi à envelopper des pommes. Tu la déplies.',
  'Dessiner la nouvelle du jour','Ton dessin circule de main en main. On te demande de le raconter.',{savoir:4,habilete:3,energie:-2});
 if(y===1918)return respond('Une chaise reste vide pendant que chacun cherche les mots à dire.',
  'Tenir un cahier de ceux qui manquent','Quelques noms et anecdotes donnent enfin une voix aux absents.',{liens:5,bienetre:3,energie:-2});
 if(y===1936&&job)return respond('Entre deux tâches, on t’interroge sur le premier endroit où tu aimerais partir.',
  'Tracer un itinéraire pour un dimanche libre','Tu sais désormais quels chemins prendre pour sortir au grand air.',{bienetre:6,savoir:2});
 if(y>=1940&&y<1945&&y%2===0)return respond('Le fond du panier paraît bien léger. Une voisine propose de faire cuisine commune.',
  'Partager la préparation de la soupe','Quelques légumes et beaucoup de patience ont réuni deux tables.',{sante:3,liens:5,energie:-3});
 if(child&&y%3===0&&y-child.birthYear>=12){
  const wish=personality(s,child).wish;
  const topic={study:'les études',practice:'les métiers',help:'la vie du foyer'}[wish];
  return respond(child.name+' interrompt la lecture. « '+childWishes[wish]+' »',
   'Discuter ensemble · '+topic+' avec '+child.name,'Vous pesez ensemble le pour et le contre. La décision reste ouverte.',{liens:6,bienetre:3,energie:-3});
 }
 if(child&&y%3===0)return respond(child.name+' te demande pourquoi les adultes parlent autant de cette nouvelle.',
  'Prendre le temps de répondre à '+child.name,'Vous trouvez des mots simples pour en reparler ensemble.',{liens:6,bienetre:3,energie:-3});
 if(mate&&y%6===1)return respond(mate.name+' retrouve un vieux portrait en rangeant le buffet. Au dos, quelques mots à peine lisibles.',
  'Reconstituer ensemble l’histoire du portrait','De fil en aiguille, l’après-midi passe à raconter vos souvenirs.',{liens:5,bienetre:4,energie:-2});
 if(mate&&y%3===1)return respond(mate.name+' replie le journal et te demande ce que cela changera pour vous.',
  'Faire le point à deux sur vos projets','Vous convenez de garder une soirée par semaine pour vous.',{liens:5,bienetre:4,energie:-2});
 if(job&&(training||y%3!==2)){
  const role=(training?'En formation · ':'Métier · ')+jobName(job,s.sex)+'. ';
  if(training)return respond(role+'Tu notes une question en marge de ton cahier.',
   'Demander une démonstration après la leçon','Le geste devient plus sûr à chaque essai.',{habilete:6,savoir:3,energie:-4});
  if(job.sector==='Agriculture')return respond(role+'Au retour des champs, les voisins comparent leur journée.',
   'Échanger un coup de main contre un conseil','Tu rapportes une astuce pour ménager tes forces.',{habilete:4,liens:5,energie:-3});
  if(job.sector==='Santé')return respond(role+'Une famille inquiète te retient au pas de la porte.',
   'Rester pour écouter la famille','On te salue désormais par ton prénom.',{liens:5,reputation:4,energie:-4});
  if(y%2===0)return respond(role+'Quelqu’un te demande de montrer ton tour de main avant de partir.',
   'Prendre le temps de transmettre ton geste','Le lendemain, une autre paire de mains sait faire le travail.',{habilete:3,reputation:5,energie:-3});
  return respond(role+'La nouvelle anime les conversations à la pause.',
   'Réunir les collègues pour en discuter','Un collègue t’apprend comment on s’organise ailleurs.',{savoir:4,liens:5,energie:-3});
 }
 if(s.stats.energie<35)return respond('Tu relis trois fois la même ligne. Le sommeil te gagne.',
  'Remettre les corvées au lendemain','Le journal attendra. Pour une fois, tu dors à poings fermés.',{energie:8,bienetre:2});
 if(s.wealth==='modeste'&&y%2)return respond('À la lueur de la lampe, tu retournes une manche usée.',
  'Raccommoder les vêtements du foyer','Quelques points solides repoussent l’achat de tissu.',{habilete:4,reserve:3,energie:-4});
 if(y%4===0)return respond('Un journal glissé sous la porte porte une annotation au crayon. Quelqu’un a souligné le titre.',
  'Chercher un second récit de la même nouvelle','Deux versions du même fait, deux façons de le comprendre. Tu conserves les coupures.',{savoir:6,energie:-2});
 if(y%4===1)return respond('Une lettre attend depuis plusieurs jours sous la pendule. Tu décaches enfin l’enveloppe.',
  'Prendre une soirée pour répondre','L’encre sèche sur trois pages de nouvelles et de petites confidences.',{liens:5,bienetre:3,energie:-2});
 if(y%4===2)return respond(town?'Devant la boutique, les passants se pressent autour des affiches.':'Sur le chemin de la ferme, une charrette s’arrête à ta hauteur.',
  'Écouter le récit d’une personne de passage','Tu apprends comment la nouvelle a été accueillie ailleurs.',{liens:4,savoir:4,energie:-2});
 return town?respond('Sur le palier, deux voisins te demandent ton avis.',
  'Inviter les voisins à lire le journal ensemble','Les avis divergent, mais le café se prolonge.',{liens:5,savoir:3,energie:-2}):
  respond('Sur la place, on interrompt la partie de cartes pour écouter les nouvelles.',
  'Faire la lecture à la veillée','On rapproche les chaises pour ne pas perdre un mot.',{liens:4,reputation:4,energie:-2});
}
