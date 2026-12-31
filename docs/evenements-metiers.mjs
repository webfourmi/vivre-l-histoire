import {workMode} from './etapes-vie.mjs';
import {lastYear} from './calendrier.mjs';
import {occupation} from './metiers.mjs';
import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';

// Scènes fictives et paramètres de jeu, non des reconstitutions de contrats.
const c=(label,reply,delta={},percent=100,cost=0,enterprise=false)=>({label,reply,delta,percent,cost,enterprise});
const e=(id,title,text,choices,sector=null,jobIds=null)=>({id,title,text,choices,sector,jobIds});
export const careerEvents=Object.freeze([
 e('atelier','Une commande délicate','Un client propose un ouvrage qui mettrait ton savoir-faire à l’épreuve.',[
  c('Accepter la commande','Le travail supplémentaire se paie, mais demande de l’attention.',{habilete:5,energie:-5,reputation:3},120),
  c('Privilégier la qualité des commandes habituelles','La régularité renforce la confiance.',{reputation:4,bienetre:2})],'Artisanat'),
 e('recolte','Une saison incertaine','La météo complique le travail. Des voisins proposent de s’entraider.',[
  c('Organiser une entraide','Tu partages les efforts et les ressources.',{liens:6,energie:-3},90),
  c('Réorganiser seul le travail','Tu limites tes engagements, non sans fatigue.',{habilete:4,energie:-5},80)],'Agriculture'),
 e('clientele','Une nouvelle clientèle','Un débouché se présente pour ton activité commerciale.',[
  c('Essayer de développer la clientèle','Tu consacres du temps à de nouveaux contacts.',{liens:4,reputation:3,energie:-4},120),
  c('Fidéliser les habitués','Tu choisis la stabilité.',{liens:3,bienetre:3})],'Commerce'),
 e('machine','Un changement à l’atelier','Une nouvelle méthode de travail est proposée dans ton milieu professionnel.',[
  c('Apprendre la nouvelle méthode','La pratique t’apporte de nouvelles compétences.',{habilete:6,savoir:3,energie:-4}),
  c('Échanger avec les collègues','Les expériences mises en commun sont précieuses.',{liens:5,habilete:3})],'Industrie'),
 e('soins','Une journée exigeante','Ton entourage professionnel a besoin de temps et d’organisation.',[
  c('Participer à l’organisation des soins','Tu rends le travail collectif plus fluide.',{reputation:5,energie:-4,habilete:3}),
  c('Demander un échange de pratiques','Tu approfondis ton savoir sans négliger le repos.',{savoir:5,bienetre:2})],'Santé'),
 e('classe','Une difficulté à transmettre','Une personne peine à comprendre ce que tu enseignes.',[
  c('Inventer une autre façon d’expliquer','Ta patience et tes efforts sont remarqués.',{savoir:4,reputation:5,energie:-3}),
  c('Consulter un collègue','Une discussion enrichit ta pédagogie.',{liens:5,savoir:3})],'Enseignement'),
 e('registres','Un service à réorganiser','Les dossiers s’accumulent et les usagers attendent.',[
  c('Proposer une organisation plus claire','Ta méthode facilite le travail de tous.',{habilete:5,reputation:4,energie:-3}),
  c('Faire appel aux collègues','L’équipe se répartit les tâches.',{liens:5,bienetre:2})],'Administration'),
 e('commande-art','Une occasion de montrer ton travail','Une personne de ton réseau souhaite faire connaître ton activité.',[
  c('Saisir cette occasion','Tu travailles à une présentation soignée.',{reputation:6,energie:-5},120),
  c('Continuer à développer ton style','Tu expérimentes sans pression.',{savoir:4,habilete:4})],'Arts et presse'),
 e('audition-danse','Une audition exigeante','La compagnie propose une audition pour une nouvelle distribution.',[
  c('Tenter l’audition','Les répétitions demandent du temps ; le travail sur scène est remarqué.',{habilete:4,energie:-9,reputation:5},115),
  c('Préserver mon rythme','Tu travailles ton répertoire sans précipiter une nouvelle candidature.',{bienetre:3,energie:3},95)],'Arts et presse',['danse']),
 e('role-theatre','Un rôle à apprendre','Une troupe propose un rôle plus long. Les répétitions s’enchaînent.',[
  c('Accepter le rôle','L’expérience enrichit ton interprétation, mais fatigue.',{savoir:4,energie:-8,reputation:5},120),
  c('Garder mon engagement actuel','Tu consolides ta place dans la troupe.',{liens:3,bienetre:2})],'Arts et presse',['theatre']),
 e('recital-chant','Un nouveau récital','Un organisateur te propose un programme plus difficile.',[
  c('Préparer le récital','Tu approfondis ton répertoire malgré la fatigue.',{habilete:5,energie:-7,reputation:5},115),
  c('Préserver ma voix','Tu choisis de ne pas multiplier les engagements.',{bienetre:3,energie:4},90)],'Arts et presse',['chant']),
 e('tournage-cinema','Un tournage difficile','On te propose plusieurs prises pour un rôle plus important, au prix de longues répétitions.',[
  c('Accepter le tournage','Le travail est remarqué mais les journées sont longues.',{habilete:4,energie:-9,reputation:6},120),
  c('Refuser cet engagement','La rémunération de l’année est moins élevée, mais tu gardes du temps.',{bienetre:3,energie:4},85)],'Arts et presse',['cinema']),
 e('quai','Des commandes au port','Un changement d’activité au port modifie le rythme du travail.',[
  c('Accepter un surcroît de travail à terre','Tu contribues à la préparation des tâches.',{habilete:4,energie:-4},120),
  c('Aider à organiser le travail','Tu privilégies les liens professionnels.',{liens:5,reputation:3})],'Marine'),
 e('service','Un client recommande ton travail','Une recommandation crée la possibilité de nouveaux engagements.',[
  c('Accepter de nouveaux engagements','Ton activité s’intensifie cette année.',{reputation:4,energie:-4},120),
  c('Garder un rythme raisonnable','Tu préserves ton temps et tes forces.',{bienetre:4,energie:3})],'Services'),
 e('mentorat','Une personne expérimentée','Un professionnel te propose un échange de connaissances.',[
  c('Consacrer du temps à apprendre','Tu approfondis les gestes du métier.',{savoir:5,habilete:4,energie:-3}),
  c('Développer ton réseau','Les échanges donnent de nouvelles pistes.',{liens:6,reputation:2})]),
 e('reussite','Une réussite remarquée','Ton travail attire l’attention ; une occasion de gagner davantage se présente.',[
  c('Accepter plus de responsabilités','Tu obtiens un supplément cette année.',{reputation:5,energie:-5},125),
  c('Consolider ton savoir-faire','Tu privilégies l’apprentissage et la régularité.',{habilete:5,bienetre:3})]),
 e('chomage','Une interruption d’activité','Dans cette branche fictive, tes revenus habituels sont menacés. Tu peux explorer deux chemins.',[
  c('Chercher une nouvelle activité à temps plein','Tu consacres cette année à chercher une issue, sans revenu métier.',{liens:5,savoir:3,bienetre:-4},0),
  c('Accepter des travaux temporaires','Tu conserves un revenu partiel, au prix d’un effort supplémentaire.',{energie:-5,habilete:3},60)]),
 e('entreprise','S’installer à son compte','Tu envisages de créer ton propre atelier, cabinet, commerce ou activité indépendante dans le métier actuel.',[
  c('Investir dans mon activité','Ton projet indépendant est lancé. Le revenu de base de ce parcours augmente de 25 % à partir de l’an prochain.',{reputation:5,energie:-5},100,1500,true),
  c('Reporter le projet','Tu conserves tes économies et prépares la suite.',{savoir:3,bienetre:2})])
]);
const index=new Map(careerEvents.map(e=>[e.id,e]));
const independent=new Set(['menuisier','forge','couture','horloger','cordonnier','culture','vigne','berger','maraicher','laiterie','epicerie','librairie','ambulant','comptabilite','mecanique','broderie','medecine','dentiste','sage','pharmacie','piano','dessin','photo','peinture','musique','ecriture','peche','charpente','voiles','filets','cuisine','linge','coiffure']);
export const canBeIndependent=id=>independent.has(id);
const records=s=>s.careerEvents?.entries??[];
const same=(r,id,work)=>r.actorId===id&&r.jobId===work.jobId&&r.startYear===work.year;
export function businessAt(s,id,work,year=s.year){
 return (s.trade??[]).some(t=>same(t,id,work)&&t.year<year&&t.action==='independent')||records(s).some(r=>same(r,id,work)&&r.year<year&&index.get(r.eventId)?.choices[r.choice]?.enterprise);
}
export function eventAt(s,id=s.actorId,year=s.year){
 const p=s.family.find(p=>p.id===id);
 if(workMode(s,id,year)==='retired'||year<1884||year>lastYear(s)||!p?.stats||p.deathYear!==null&&p.deathYear<year||p.war!==null&&year>=1914&&year<=1918)return null;
 const work=occupation({...s,year},id).work;if(!work)return null;
 const past=records(s).filter(r=>same(r,id,work)&&r.year<year);
 const rng=seededRandom((s.careerEvents?.seed??sideSeed(s))+'|metier-v1|'+id+'|'+work.year+'|'+year);
 if(rng()>=0.48)return null;
 const pool=careerEvents.filter(e=>{
  if(e.sector&&e.sector!==work.job.sector||e.jobIds&&!e.jobIds.includes(work.jobId))return false;
  if(e.id==='entreprise'&&(year===1939||year>=1945||!independent.has(work.jobId)||year-p.birthYear<21||year-work.finish<3||businessAt(s,id,work,year)))return false;
  if(e.id==='chomage'&&(work.job.sector==='Administration'||work.job.sector==='Enseignement'))return false;
  return !past.some(r=>r.eventId===e.id&&year-r.year<4);
 });
 return pool.length?pool[Math.floor(rng()*pool.length)]:null;
}
export function careerEventFor(s){
 if(s.ended||records(s).some(r=>r.actorId===s.actorId&&r.year===s.year))return null;
 return eventAt(s);
}
export const careerChoiceAvailable=(s,choice)=>!!choice&&s.family.find(p=>p.id===s.actorId)?.cash>=choice.cost;
export function incomeFactors(s,id,work,year=s.year){
 const r=records(s).find(r=>same(r,id,work)&&r.year===year);
 return {business:businessAt(s,id,work,year)?125:100,event:r?index.get(r.eventId)?.choices[r.choice]?.percent??100:100};
}
export function careerRecordText(r){
 const e=index.get(r.eventId),c=e.choices[r.choice];
 return {title:e.title,choice:c?.label??'Ne pas jouer cette branche',reply:c?.reply??'Le parcours suit son cours.',cost:c?.cost??0,percent:c?.percent??100,enterprise:!!c?.enterprise};
}
export function validateCareerEvents(s){
 if(!Object.hasOwn(s,'careerEvents'))return true;
 const h=s.careerEvents;
 if(!h||typeof h.seed!=='string'||h.seed!==sideSeed(s)||!Array.isArray(h.entries)||h.entries.length>62*s.family.length)return false;
 const seen=new Set();let last=1883;
 for(const r of h.entries){
  if(!r||typeof r.actorId!=='string'||!Number.isInteger(r.year)||r.year<last||r.year>Math.min(s.year,lastYear(s)))return false;
  const key=r.actorId+':'+r.year;
  const work=occupation({...s,year:r.year},r.actorId).work,event=eventAt(s,r.actorId,r.year);
  if(seen.has(key)||!work||r.jobId!==work.jobId||r.startYear!==work.year||event?.id!==r.eventId)return false;
  const choice=r.choice===null?null:Number.isInteger(r.choice)?event.choices[r.choice]:undefined;
  if(r.choice!==null&&!choice||r.cost!==(choice?.cost??0))return false;
  if(!r.changes||Object.keys(r.changes).length!==7)return false;
  for(const k of ['sante','energie','bienetre','savoir','habilete','liens','reputation']){
   const v=r.changes[k],d=choice?.delta[k]??0;
   if(!Number.isInteger(v)||v<Math.min(0,d)||v>Math.max(0,d))return false;
  }
  seen.add(key);last=r.year;
 }
 return true;
}
