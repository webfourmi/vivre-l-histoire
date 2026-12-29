import {workMode} from './etapes-vie.mjs';
import {occupation,jobName,schoolEnd} from './metiers.mjs';
const sources=[
 "https://www.museeliberation-leclerc-moulin.paris.fr/ressources/dossiers-thematiques/1940-les-parisiens-dans-lexode",
 "https://www.cheminsdememoire.gouv.fr/sites/default/files/2019-04/Fiches_Liberation_de_Paris_CM2.pdf#page=12",
 "https://encyclopedia.ushmm.org/content/fr/article/the-velodrome-dhiver-vel-dhiv-roundup",
 "https://www.chrd.lyon.fr/chrd/objet-phare-musee/quest-ce-que-le-service-du-travail-obligatoire-sto",
 "https://mairie20.paris.fr/pages/il-etait-une-fois-le-25-aout-1944-paris-est-liberee-18400",
 "https://www.assemblee-nationale.fr/dyn/histoire-et-patrimoine/deuxieme-guerre-mondiale/la-reconstruction-et-les-ordonnances-de-1945"
];
const facts=[
 ['Sur les routes de l’exode','En mai et juin 1940, devant l’avancée allemande, des millions de civils quittent leur domicile. Beaucoup de Parisiens cherchent refuge au sud ou à l’ouest.'],
 ['Des cartes pour se ravitailler','Sous l’Occupation, une carte et des tickets encadrent les achats. Après une longue attente, il arrive que le commerçant n’ait déjà plus de marchandises. Le rationnement touche aussi les textiles.'],
 ['La persécution des Juifs en France','En 1942, les autorités allemandes organisent la déportation des Juifs de France avec la collaboration du régime de Vichy. À Paris, la police française participe à la rafle du Vél’ d’Hiv.'],
 ['Le Service du travail obligatoire','En 1943, le régime de Vichy instaure le STO. Des jeunes gens sont contraints de partir travailler en Allemagne. Cette politique bouleverse des familles et des milieux professionnels.'],
 ['La Libération de Paris','Paris est libérée le 25 août 1944. La nouvelle circule dans le pays, où chaque commune connaît sa propre chronologie de la Libération.'],
 ['Les débuts de la reconstruction','En 1945, la France doit remettre en état des logements, des équipements et des réseaux de transport. Les cartes de rationnement restent en usage après la guerre.']
];
export const wartimeNews=Object.fromEntries(facts.map(([title,text],i)=>[1940+i,{title,text,url:sources[i]}]));
const scenes=[
 ['Le nom sur la valise','Sous la verrière de la gare, une anse de valise a cédé. Une famille attend des nouvelles de ses proches.','Une famille de passage s’arrête près de la fontaine. Sur la charrette, une valise porte encore une étiquette parisienne.',
 ['Recopier les adresses de la famille','Tu confies un double à une voisine. Une lettre aura peut-être une chance de parvenir à destination.',{liens:5,savoir:2},'Adresses de l’exode'],
 ['Partager une couverture','Un enfant s’endort enfin sous la laine. Le linge manquera à la maison cet hiver.',{reserve:-3,liens:7}],
 ['Réparer la poignée de la valise','Deux morceaux de ficelle, un bout de cuir, et la poignée tient à nouveau.',{habilete:5,energie:-2}]],
 ['La dernière page du carnet','Devant l’épicerie, la file s’étire jusque sous le porche. Ta voisine hésite à laisser ses petits seuls.','Au bourg, les livraisons se font attendre. Une voisine propose de grouper les courses.',
 ['Organiser un tour de rôle','Les allers-retours prennent du temps, mais personne ne reste seul dans la file.',{liens:5,energie:-3,reserve:2}],
 ['Tenir les comptes du foyer','Dans les marges, tu distingues ce qui reste à retirer de ce que la boutique a pu livrer.',{savoir:4,reserve:3},'Carnet de ravitaillement'],
 ['Reprendre un vêtement usé','Un morceau de doublure devient une poche solide. Le manteau fera une saison de plus.',{habilete:5,reserve:2}]],
 ['Une place vide','Dans la cour, personne n’a revu les voisins du deuxième. Leurs proches cherchent à savoir où ils sont.','Sur la place, des proches d’une famille juive arrêtée cherchent des nouvelles. Les conversations se font à voix basse.',
 ['Écouter les proches','Tu restes auprès d’eux. Les questions qui demeurent sans réponse pèsent sur la soirée.',{liens:3,energie:-2}],
 ['Préserver une photographie confiée','Au dos, tu inscris les prénoms que la famille te donne. La photographie rejoint les papiers du foyer.',{liens:2},'Photographie confiée en 1942'],
 ['Prendre le relais pour les tâches quotidiennes','Une lessive, quelques courses. Ces gestes laissent aux proches du temps pour leurs démarches.',{energie:-3,liens:4}]],
 ['Il manque une paire de mains','L’atelier du passage ne désemplit plus. Un jeune voisin a dû partir et son établi reste vide.','Depuis le départ d’un jeune du village, les réparations s’accumulent dans la remise.',
 ['Apprendre à réparer une bicyclette','La première roue tourne de travers. Avec un peu de patience, tu finis par la redresser.',{habilete:6,energie:-3}],
 ['Écrire à la famille séparée','Tu rassembles les nouvelles du voisinage sur une seule feuille.',{liens:5,savoir:2},'Double d’une lettre de 1943'],
 ['Partager les corvées','Vous faites ensemble ce qui ne peut plus attendre. Chacun repart avec une tâche précise.',{reserve:2,liens:4,energie:-3}]],
 ['Les fenêtres ouvertes','Des drapeaux aux fenêtres, des voix dans la rue. Dans ton immeuble, plusieurs familles attendent toujours un absent.','La nouvelle de la libération de Paris arrive au village. À la table du soir, on parle aussi des absents.',
 ['Garder une trace de cette journée','Tu consignes les mots entendus et les noms de ceux qui manquent encore.',{savoir:4,bienetre:2},'Feuillet de la Libération'],
 ['Porter des nouvelles à une personne isolée','Tu racontes ce que tu as appris. Il reste beaucoup d’incertitudes, mais vous les partagez.',{liens:6,energie:-2}],
 ['Retrouver les proches','On fait de la place autour de la table. Le soulagement côtoie les inquiétudes.',{bienetre:5,liens:3}]],
 ['Une vitre et quelques planches','Dans la rue, on répare les devantures. Chez toi, un panneau de bois remplace toujours une vitre.','Près de la place, une toiture attend ses tuiles. Des voisins récupèrent les matériaux encore en bon état.',
 ['Participer aux réparations','Le soir venu, une pièce de plus est à l’abri de la pluie.',{habilete:6,reserve:3,energie:-4}],
 ['Réunir les lettres des années de guerre','Tu classes les lettres par année. Les silences entre deux enveloppes font aussi partie du récit.',{liens:4,savoir:3},'Correspondance de 1940 à 1945'],
 ['Préparer la reprise des études','Les cahiers circulent d’une maison à l’autre. On peut enfin refaire quelques projets.',{savoir:6,bienetre:3}]]
];
const trades={
 Artisanat:'Récupérer les chutes de matière à l’atelier',Agriculture:'Partager les outils entre exploitations',Commerce:'Regrouper les commandes du quartier',Industrie:'Réutiliser les pièces encore en état',Santé:'Organiser les rendez-vous avec les moyens disponibles',Enseignement:'Faire circuler les manuels entre élèves',Administration:'Aider les familles à retrouver leurs documents','Arts et presse':'Tenir une chronique illustrée du quotidien',Marine:'Réparer et partager le matériel à terre',Services:'Réorganiser les tournées entre voisins'
};
const youth=[
 ['Dessiner le trajet avec un adulte','Un trait de crayon relie les villes dont tu entends les noms.'],
 ['Trier les coupons avec un proche','Tu apprends à reconnaître les dates imprimées sur les petits carrés.'],
 ['Parler de l’absence avec un adulte','Tu poses tes questions et l’adulte prend le temps de t’écouter.'],
 ['Classer les outils de la maison','Tu alignes les outils par taille et recopies leurs noms.'],
 ['Dessiner les fenêtres de la rue','Tu gardes les couleurs des drapeaux en mémoire.'],
 ['Couvrir les cahiers de papier récupéré','Un ancien paquet devient une couverture pour le cahier de classe.']
];
export function wartimeEvent(s){
 const i=s.year-1940,[title,paris,village,...rows]=scenes[i];
 const choices=rows.map(([label,reply,delta,object])=>({label,reply,delta,...(object?{object}:{}),...(delta.reserve<0?{min:{reserve:shortages[i]-delta.reserve}}:{})}));
 const work=occupation(s).work;
 if(i===5&&s.objects.some(o=>o.ownerId===s.actorId&&o.label==='Double d’une lettre de 1943')){
  choices[1].reply='Le double de ta lettre de 1943 retrouve sa place dans la liasse. À la relecture, une phrase oubliée reprend tout son sens.';
  choices[1].delta={...choices[1].delta,bienetre:3};
 }
 if(s.age<schoolEnd(s.year)){
  const [label,reply]=youth[i];choices.splice(1,2,{label,reply,delta:{savoir:3,liens:2}},{label:'Rester auprès des tiens',reply:'Un proche reste à tes côtés et t’aide à comprendre la journée.',delta:{liens:4,bienetre:2}});
 }else if(work&&i!==2&&workMode(s)!=='retired'){
  choices.push({label:trades[work.job.sector],reply:jobName(work.job,s.sex)+' · Ton expérience aide le voisinage à faire face aux difficultés de cette année.',delta:{habilete:3,liens:4,energie:-3}});
 }
 return {year:s.year,title,paris,village,choices};
}
export const shortages=[3,5,5,5,4,2];
