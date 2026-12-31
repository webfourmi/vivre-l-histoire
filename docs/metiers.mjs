import {careerLife} from './career-life.mjs';
import {workMode} from './etapes-vie.mjs';
import {funds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
// Les profils chiffrés sont des règles de jeu. Identifiants persistants indépendants des libellés.
const profiles={
 atelier:['Apprentissage en atelier',13,3,5,12,0],
 terre:['Apprentissage sur le terrain',13,3,0,8,0],
 pratique:['Formation pratique',14,2,5,8,0],
 service:['Apprentissage auprès d’un professionnel',14,2,0,0,0],
 lettres:['Études et pratique de l’écrit',16,3,28,0,5],
 technique:['Formation technique',15,3,18,18,5],
 public:['Préparation au recrutement',18,2,26,0,0],
 ecole:['Formation pédagogique',16,3,40,0,10],
 soins:['Formation aux soins',18,3,30,10,10],
 fac:['Études supérieures',18,5,55,0,20],
 art:['Pratique auprès d’un maître',14,4,10,12,5]
};
const rows=[
['Artisanat',[
 ['menuisier','Menuisier|Menuisière','atelier','Façonner meubles et boiseries.'],
 ['forge','Forgeron|Forgeronne','atelier','Façonner le fer et réparer les outils.'],
 ['couture','Couturier|Couturière','atelier','Couper, assembler et ajuster les vêtements.'],
 ['horloger','Horloger|Horlogère','technique','Régler les mécanismes de montres et pendules.'],
 ['cordonnier','Cordonnier|Cordonnière','atelier','Fabriquer et réparer les chaussures.']]],
['Agriculture',[
 ['culture','Cultivateur|Cultivatrice','terre','Préparer les sols et organiser les récoltes.'],
 ['vigne','Vigneron|Vigneronne','terre','Entretenir les vignes et suivre les vendanges.'],
 ['berger','Berger|Bergère','terre','Conduire et surveiller les troupeaux.'],
 ['maraicher','Maraîcher|Maraîchère','terre','Cultiver les légumes destinés au marché.'],
 ['laiterie','Laitier|Laitière','pratique','Collecter et distribuer le lait.']]],
['Commerce',[
 ['epicerie','Épicier|Épicière','pratique','Tenir boutique et gérer les provisions.'],
 ['librairie','Libraire','lettres','Conseiller les lecteurs et commander des ouvrages.'],
 ['ambulant','Marchand ambulant|Marchande ambulante','service','Vendre de bourg en bourg.'],
 ['vente','Vendeur|Vendeuse','service','Accueillir les clients et présenter les marchandises.'],
 ['comptabilite','Comptable','lettres','Tenir les livres de comptes et vérifier les factures.']]],
['Industrie',[
 ['mine','Ouvrier des mines|Ouvrière des mines','pratique','Trier les matériaux au jour sur le carreau de la mine.',{age:18}],
 ['mecanique','Mécanicien|Mécanicienne','technique','Entretenir les mécanismes des machines.'],
 ['textile','Tisserand|Tisserande','pratique','Surveiller les métiers à tisser.'],
 ['imprimerie','Typographe','technique','Composer les textes pour l’imprimerie.'],
 ['broderie','Brodeur|Brodeuse','atelier','Orner le linge et les étoffes.']]],
['Santé',[
 ['medecine','Médecin','fac','Préparer le doctorat en médecine.',{years:7}],
 ['dentiste','Chirurgien-dentiste|Chirurgienne-dentiste','fac','Suivre un cursus dentaire diplômant.',{skill:20,years:4}],
 ['sage','Sage-femme','soins','Se former à l’obstétrique et préparer le diplôme.',{sex:'f'}],
 ['infirmerie','Infirmier|Infirmière','soins','Apprendre les soins en milieu hospitalier.'],
 ['pharmacie','Pharmacien|Pharmacienne','fac','Associer études spécialisées et pratique en officine.']]],
['Enseignement',[
 ['instituteur','Instituteur|Institutrice','ecole','Préparer le brevet et enseigner à l’école primaire.'],
 ['professeur','Professeur de lycée|Professeure de lycée','fac','Approfondir une discipline et préparer le recrutement.'],
 ['precepteur','Précepteur|Préceptrice','lettres','Donner des leçons au domicile d’une famille.'],
 ['piano','Professeur de piano|Professeure de piano','art','Enseigner la pratique du piano.'],
 ['dessin','Professeur de dessin|Professeure de dessin','art','Donner des cours de dessin et de perspective.']]],
['Administration',[
 ['poste','Employé des postes|Employée des postes','public','Recevoir les envois au guichet.'],
 ['gendarme','Gendarme','public','Préparer le recrutement dans la gendarmerie.',{sex:'m',age:21}],
 ['mairie','Secrétaire de mairie','public','Rédiger les actes et tenir les registres.'],
 ['telegraphe','Télégraphiste','technique','Transmettre les dépêches du bureau.'],
 ['facteur','Facteur|Factrice','public','Distribuer les lettres au fil de la tournée.']]],
['Arts et presse',[
 ['photo','Photographe','technique','Réaliser des portraits et des vues de rue.'],
 ['peinture','Artiste peintre','art','Travailler la couleur et exposer ses tableaux.'],
 ['musique','Musicien|Musicienne','art','Répéter et se produire devant un public.'],
 ['danse','Danseur|Danseuse','art','Travailler la technique, les répétitions et les auditions pour rejoindre une troupe de danse ou un ballet.',{course:'Formation chorégraphique et répétitions',age:14,years:4,knowledge:10,skill:16,reserve:8}],
 ['theatre','Comédien|Comédienne','art','Apprendre la diction, l’interprétation et le jeu scénique auprès d’une troupe ou d’un cours dramatique.',{course:'Formation dramatique et jeu sur scène',age:15,years:3,knowledge:22,skill:10,reserve:6}],
 ['chant','Chanteur|Chanteuse','art','Apprendre la technique vocale, la diction et le répertoire pour les concerts, théâtres et cafés-concerts.',{course:'Technique vocale et répertoire',age:15,years:4,knowledge:14,skill:12,reserve:8}],
 ['cinema','Acteur de cinéma|Actrice de cinéma','art','Interpréter des rôles devant la caméra et apprendre les usages du tournage.',{course:'Jeu devant la caméra et pratique du tournage',age:16,years:3,knowledge:16,skill:10,reserve:8,from:1896}],
 ['ecriture','Écrivain|Écrivaine','lettres','Écrire et proposer des manuscrits.'],
 ['journal','Journaliste','lettres','Recueillir des témoignages et écrire pour la presse.']]],
['Marine',[
 ['peche','Pêcheur|Pêcheuse','terre','Apprendre la pêche côtière.'],
 ['marin','Marin de commerce','pratique','Participer au service du pont.',{age:18}],
 ['charpente','Charpentier de marine|Charpentière de marine','atelier','Assembler et réparer des coques en bois.'],
 ['voiles','Voilier|Voilière','atelier','Tailler et réparer les voiles.'],
 ['filets','Ramendeur de filets|Ramendeuse de filets','pratique','Reprendre les mailles des filets de pêche.']]],
['Services',[
 ['domestique','Domestique','service','Assurer le service et l’entretien d’une maison.'],
 ['cuisine','Cuisinier|Cuisinière','pratique','Préparer les repas et organiser les provisions.'],
 ['cocher','Cocher|Cochère','pratique','Conduire une voiture à cheval.',{age:18}],
 ['linge','Blanchisseur|Blanchisseuse','service','Laver et repasser le linge.'],
 ['coiffure','Coiffeur|Coiffeuse','atelier','Apprendre les techniques de coiffure au salon.']]]
];
export const jobs=Object.freeze(rows.flatMap(([sector,list])=>list.map(([id,names,profile,description,extra])=>{
 const [course,age,years,knowledge,skill,reserve]=profiles[profile];
 return Object.freeze({id,names,sector,course,age,years,knowledge,skill,reserve,description,...extra});
})));
const index=new Map(jobs.map(j=>[j.id,j]));
export const jobsForYear=y=>jobs.filter(j=>(j.from??1884)<=y);
export const jobName=(job,sex)=>job.names.split('|')[sex==='f'?1:0]??job.names.split('|')[0];
export const schoolEnd=y=>y>=1936?14:13;
export const pathFor=(s,id=s.actorId)=>(s.vocations??[]).filter(e=>e.actorId===id).map(e=>({...e,job:index.get(e.jobId),finish:e.year+index.get(e.jobId).years})).map((e,i,list)=>({...e,interrupted:list[i+1]?.year<e.finish}));
export function occupation(s,id=s.actorId){
 const year=Math.min(s.year,lastYear(s),s.family.find(p=>p.id===id)?.deathYear??lastYear(s)),path=pathFor(s,id).filter(e=>e.year<=year);
 return {work:path.findLast(e=>!e.interrupted&&e.finish<=year),training:path.at(-1)?.finish>year?path.at(-1):null};
}
export function access(s,j){
 const p=s.family.find(p=>p.id===s.actorId),st=s.stats,errors=[],age=Math.max(j.age,schoolEnd(s.year));
 const away=j.sector==='Marine'||(j.sector==='Agriculture'&&s.region==='paris')||(s.region==='village'&&(['Santé','Industrie','Administration'].includes(j.sector)||['danse','theatre','chant','cinema'].includes(j.id)));
 const need=j.reserve+(away?5:0);
 if(s.ended)errors.push('Chapitre terminé');
 if(s.year<(j.from??1884))errors.push('Métier proposé à partir de '+j.from);
 if(workMode(s)!=='full')errors.push('Reprendre le métier à temps normal avant une formation');
 if(p.war==='mobilise')errors.push('Mobilisation en cours');
 if(j.sex&&p.sex!==j.sex)errors.push('Recrutement fermé à ton personnage à cette époque');
 if(s.age<age)errors.push('Âge minimum '+age+' ans');
 if(st.savoir<j.knowledge)errors.push('Instruction '+j.knowledge+' requise');
 if(st.habilete<j.skill)errors.push('Savoir-faire '+j.skill+' requis');
 if(funds(s)<need&&st.liens<60)errors.push('Fonds '+amountText(s,need)+' ou relations 60 requises');
 if(s.year+j.years>lastYear(s)&&!s.ended)errors.push('Fin de formation après '+lastYear(s));
 const last=pathFor(s).at(-1);
 if(occupation(s).work?.jobId===j.id)errors.push('Métier actuel');
 else if(last?.jobId===j.id)errors.push(last.finish>s.year?'Formation en cours':'Métier actuel');
 else if(last?.year===s.year)errors.push('Orientation déjà choisie cette année');
 return {errors,age,need,away};
}
export function enroll(s,year,actorId,jobId){
 const j=index.get(jobId);
 if(!j||s.year!==year||s.actorId!==actorId||access(s,j).errors.length)throw Error('Formation indisponible pour ce personnage cette année.');
 const n=structuredClone(s);n.vocations??=[];n.vocations.push({year,actorId,jobId});
 if(careerLife(s))n.family.find(p=>p.id===actorId).careerSector=j.sector;
 return n;
}
export function validateVocations(s){
 if(!Object.hasOwn(s,'vocations'))return true;
 if(!Array.isArray(s.vocations)||s.vocations.length>62*s.family.length)return false;
 const seen=new Set(),last=new Map();let year=1883;
 for(const e of s.vocations){
  if(!e||!Number.isInteger(e.year)||e.year<year||e.year>Math.min(s.year,lastYear(s)))return false;
  const j=index.get(e.jobId),p=s.family.find(q=>q.id===e.actorId);
  if(!j||!p?.stats||workMode(s,p.id,e.year)!=='full'||e.year<(j.from??1884)||e.year-p.birthYear<Math.max(j.age,schoolEnd(e.year))||e.year+j.years>lastYear(s)||p.deathYear!==null&&p.deathYear<e.year||j.sex&&p.sex!==j.sex)return false;
  if(seen.has(p.id+':'+e.year)||last.get(p.id)===j.id)return false;
  seen.add(p.id+':'+e.year);last.set(p.id,j.id);year=e.year;
 }
 return true;
}
