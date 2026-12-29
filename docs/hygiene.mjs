import {localObject,houseHistory} from './lignees.mjs';
import {statAfter} from './equilibre.mjs';
import {autonomySources} from './autonomie.mjs';
import {funds,adjustFunds,amountText} from './ressources.mjs';
import {lastYear} from './calendrier.mjs';
import {housing} from './logement.mjs';
import {market} from './commerces.mjs';

export const careSources=[
 ['Ville de Paris · Bains-douches et patrimoine','https://regles-urbanisme.paris.fr/plu-bioclimatique/servlet/plugins/document/resource?id=190&id_attribute=93&working_content=true#page=110'],
 ['Institut Pasteur · Inauguration en 1888','https://www.pasteur.fr/fr/nous-connaitre/du-vaccin-contre-la-rage-la-creation-de-linstitut'],
 ['Décret de 1893 · Diplôme de chirurgien-dentiste','https://education.persee.fr/doc/revin_1775-6014_1893_num_26_2_3005?pageId=T1_369'],
 ['Inserm · Histoire des dispensaires','https://ipubli.inserm.fr/bitstream/handle/10608/12043/RT_001.pdf?isAllowed=y&sequence=3#page=119'],
 ['Institut Pasteur · Première vaccination BCG','https://www.pasteur.fr/fr/en-ce-moment/nos-actualites/actualites/vaccin-bcg-il-y-100-ans-la-premiere-vaccination-contre-la-tuberculose'],
 ['Institut Pasteur · Anatoxine diphtérique','https://www.pasteur.fr/fr/en-ce-moment/nos-actualites/actualites/diphterie-il-y-100-ans-le-premier-vaccin-base-danatoxines-bacteriennes'],
 ['Sécurité sociale · Grandes dates','https://www.securite-sociale.fr/la-secu-cest-quoi/histoire/les-grandes-dates'],
 ['Archives du Gard · Le lavoir','https://archives.gard.fr/transmettre/le-service-educatif/proposer/ateliers-pedagogiques/ateliers-pedagogiques-hors-les-murs/les-cahiers-dactivites/le-lavoir.html'],
 ...autonomySources.slice(0,2),
 ['INSERM · Les dispensaires et les infirmières-visiteuses','https://ipubli.inserm.fr/bitstream/handle/10608/4977/MS_2002_5_625.pdf?sequence=10#page=5'],
 ['AP-HP · Petite histoire de l’hospitalisation','https://hopital-dupuytren.aphp.fr/actualites/une-petite-histoire-de-lhospitalisation-lap-hp-et-lhopital-dupuytren'],
 ['AP-HP · Réforme hospitalière de 1941','https://www.aphp.fr/sites/default/files/aphp_2022_-_prospectus_de_base_-_final_0.pdf#page=77'],
 ['Vie publique · Penser l’assistance','https://www.vie-publique.fr/files/rapport/pdf/134000287.pdf#page=25']
];
const option=(id,title,cost,delta,story,art,extra={})=>({id,title,cost,delta,story,art,...extra});
const options=[
 option('wash','Organiser la toilette à la maison',0,{bienetre:3},'La bassine et le broc occupent un coin de la chambre. Le foyer s’organise autour de l’eau disponible.',0),
 option('laundry','Faire la lessive du foyer',1,{bienetre:3,habilete:2},'Le linge de la semaine rejoint les autres draps. La lessive mobilise une bonne partie de la journée.',1),
 option('bath','Aller aux bains-douches municipaux',2,{bienetre:5},'Le ticket ouvre l’accès à une cabine et à l’eau chaude de l’établissement.',2,{city:true,since:1924}),
 option('doctor','Organiser une consultation médicale',7,{sante:4,bienetre:2},'La famille fait appel au médecin, qui écoute les préoccupations et examine son patient.',3,{travel:true}),
 option('doctor-home','Faire venir le médecin à domicile',10,{sante:4,bienetre:2},'Le médecin se déplace jusqu’au logement pour examiner son patient. Dans cette simulation, les honoraires sont plus élevés.',3,{travel:true}),
 option('medical-info','Se renseigner sur l’assistance médicale',0,{savoir:3},'À la mairie ou auprès d’un service local, la famille se renseigne sur les conditions d’assistance. Aucun soin ni remboursement n’est garanti.',5,{since:1893}),
 option('dentist','Consulter un dentiste',8,{bienetre:4,sante:3},'Dans le cabinet, les instruments et le fauteuil impressionnent. Le praticien examine la dentition.',4,{travel:true}),
 option('dispensary','Se rendre au dispensaire',2,{savoir:4,bienetre:2},'Dans la salle d’attente, une infirmière accueille les familles et les oriente vers les services disponibles.',5,{since:1916,ruralSince:1920}),
 option('pharmacy','Demander conseil au pharmacien',2,{savoir:3,bienetre:2},'À l’officine, le pharmacien répond aux questions du foyer et explique quand faire appel au médecin. Aucun médicament ni dosage n’est simulé.',null,{category:'Soins de proximité'}),
 option('hospital','Consulter le service de l’hôpital',12,{sante:5,bienetre:2},'La famille se renseigne auprès de l’hôpital et rencontre un service disponible.',null,{travel:true,category:'Hôpital et accompagnement'}),
 option('nurse','Recevoir une infirmière-visiteuse',2,{savoir:4,bienetre:3},'Une visiteuse d’hygiène apporte des informations et oriente le foyer vers les services de soins. Elle n’est pas présente partout.',null,{since:1920,ruralSince:1925,category:'Hôpital et accompagnement'}),
 option('bcg-info','S’informer sur le BCG',1,{savoir:4},'Le dispensaire informe les familles sur la vaccination contre la tuberculose. La scène ne représente pas une vaccination effectuée ni une protection garantie.',null,{since:1924,ruralSince:1928,category:'Prévention'}),
 option('diphtheria-info','Se renseigner sur la vaccination antidiphtérique',1,{savoir:4},'Le médecin explique la nouvelle obligation vaccinale pour les jeunes enfants, et oriente la famille vers les services locaux. Aucun acte médical n’est simulé.',null,{since:1938,category:'Prévention'}),
 option('insurance','Se renseigner sur les assurances sociales',0,{savoir:4},'La famille demande quelles démarches existent pour les salariés concernés. Les droits dépendent du statut et ne sont pas calculés par le jeu.',null,{since:1930,category:'Hôpital et accompagnement'}),
 option('machine-laundry','Faire une lessive à la machine',1,{bienetre:3,energie:3},'Le foyer utilise la machine achetée précédemment. Il reste à préparer le linge et à le faire sécher.',1,{requires:'washer',category:'Hygiène à la maison'})
];
const milestones=[
 [1888,'Inauguration de l’Institut Pasteur','La recherche sur les maladies infectieuses se structure.',1],
 [1892,'Loi sur les professions médicales','La loi encadre notamment l’exercice de l’art dentaire ; le décret de 1893 organise le diplôme.',2],
 [1893,'Assistance médicale gratuite','La loi organise l’assistance médicale des personnes sans ressources suffisantes, à domicile ou à l’hôpital. Les conditions et l’accès local restent déterminants.',8],
 [1905,'Assistance aux personnes âgées, infirmes et incurables','Un dispositif d’assistance obligatoire vise certaines personnes sans ressources ; il ne constitue pas une pension généralisée.',8],
 [1916,'Développement des dispensaires','La lutte contre la tuberculose encourage de nouvelles structures d’hygiène sociale.',3],
 [1921,'Première utilisation du BCG','Une étape de la recherche contre la tuberculose, sans accès universel immédiat.',4],
 [1923,'Anatoxine diphtérique','Les travaux de Gaston Ramon ouvrent une nouvelle voie vaccinale.',5],
 [1924,'Programme de bains-douches à Paris','Les équipements municipaux se multiplient progressivement.',0],
 [1930,'Assurances sociales','Les lois de 1928 et 1930 étendent la protection des salariés concernés, sans couverture universelle.',6],
 [1938,'Vaccination antidiphtérique obligatoire','Le vaccin devient obligatoire pour les enfants de moins de dix-huit mois. Cette mesure ne signifie pas une couverture complète immédiate.',5],
 [1941,'Ouverture progressive des hôpitaux publics','La réforme hospitalière ouvre progressivement les hôpitaux au-delà de leur vocation d’assistance. La guerre perturbe les services.',12],
 [1945,'Création de la Sécurité sociale','Les ordonnances d’octobre instaurent une nouvelle organisation de protection sociale.',6]
];
const lookup=id=>options.find(o=>o.id===id);
const get=(s,id)=>s.family.find(p=>p.id===id);
const war=y=>y>=1914&&y<=1918||y>=1940&&y<=1944;
const water=(s,y)=>houseHistory(s,y).some(e=>e.id==='water'&&e.year<y)??false;
const allowed=(s,o,y)=>!!o&&(!o.city||s.region==='paris')&&y>=(o.since??1884)&&(s.region!=='village'||y>=(o.ruralSince??1884))&&(!o.requires||localObject(s,o.requires,y));
const present=(s,id,y)=>{const p=get(s,id);return !!p?.stats&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&(p.deathYear===null||p.deathYear>=y)};
const targetPresent=(s,id,y)=>{const p=get(s,id);return present(s,id,y)||!!(p?.role==='Conjoint'&&Number.isInteger(p.birthYear)&&p.birthYear<=y&&p.joinedYear<=y&&(p.unionEnd??Infinity)>=y&&(p.deathYear===null||p.deathYear>=y));};
function price(s,o,y){return o.cost+(o.travel&&s.region==='village'?2:0)+(war(y)&&o.cost>0?1:0)}
function describe(s,o,y){const story=o.id==='laundry'&&s.region==='village'?'Au lavoir communal, les nouvelles du village circulent pendant que le linge est lavé.':o.id==='wash'&&water(s,y)?'Le robinet permet de remplir la bassine sans faire le trajet jusqu’au point d’eau.':o.id==='hospital'?(y<1893?'L’hôpital accueille notamment les malades démunis. La famille cherche un service susceptible de la recevoir.':y<1941?'La famille se renseigne à l’hôpital : assistance, conditions d’admission et frais varient selon les ressources et le service.':'L’hôpital s’ouvre progressivement aux différents milieux sociaux. L’accueil effectif dépend des services disponibles.')+(s.region==='village'?' Il faut organiser un déplacement vers le bourg ou la ville.':''):o.story;return {...o,category:o.category??(['wash','laundry','bath'].includes(o.id)?'Hygiène à la maison':['medical-info','dispensary'].includes(o.id)?'Hôpital et accompagnement':'Soins de proximité'),story,cost:price(s,o,y),delta:{...o.delta,...(o.id==='wash'&&water(s,y)?{energie:2}:{})}}}
export function careAccess(s,year=Math.min(s.year,lastYear(s))){
 const rural=s.region==='village';
 return {
  setting:rural?'Médecin dans le bourg ou à domicile ; hôpital plus éloigné.':'Médecins et officines du quartier, hôpitaux et services spécialisés en ville.',
  assistance:year<1893?'Assistance locale et œuvres charitables, accès inégal.':year<1930?'L’assistance médicale gratuite de 1893 vise les personnes démunies, sous conditions.':year<1945?'Assurances sociales pour une partie des salariés et assistance sous conditions.': 'Les ordonnances de 1945 instaurent la Sécurité sociale, dont la mise en œuvre est progressive.',
  hospital:year<1941?'Hôpital historiquement orienté vers l’assistance ; admission et frais variables.':'Ouverture progressive à davantage de malades après la réforme de 1941.',
  context:war(year)?'Les disponibilités, les déplacements et les fournitures sont perturbés.': 'Le coût des déplacements et les ressources du foyer influencent l’accès aux soins.'
 };
}
export function careCommitment(s){const o=lookup(s.care?.plan?.id);return o?price(s,o,s.year):0}
export function care(s){
 const year=Math.min(s.year,lastYear(s)),home=housing(s);
 const committed=(home.plan?.cost??0)+(s.order?.mode==='reserve'?(market(s).order?.reserve??0):0);
 const reserve=Math.max(0,funds(s)-committed);
 const targets=s.family.filter(p=>targetPresent(s,p.id,year)&&p.deathYear===null).map(p=>({id:p.id,name:p.name,age:year-p.birthYear,health:p.stats?.sante??null,wellbeing:p.stats?.bienetre??null}));
 const plan=s.care?.plan;
 return {year,war:war(year),reserve,committed,targets,
  access:careAccess(s,year),water:water(s,year),waterLabel:home.features.find(x=>x[0]==='Eau')?.[1],
  offers:options.filter(o=>allowed(s,o,year)).map(o=>({...describe(s,o,year),blocked:price(s,o,year)>reserve})),
  plan:plan?{...describe(s,lookup(plan.id),year),...plan,name:get(s,plan.targetId).name}:null,
  history:(s.care?.history??[]).map(e=>({...describe(s,lookup(e.id),e.year),...e,name:get(s,e.targetId).name})),
  milestones:milestones.filter(m=>m[0]<=year).map(([year,title,story,i])=>({year,title,story,source:careSources[i]}))
 };
}
export function planCare(s,year,actorId,id,targetId=actorId){
 if(s.ended||year!==s.year||actorId!==s.actorId||!present(s,actorId,year))throw Error('Choix périmé.');
 const m=care(s);
 if(id===null?!m.plan:!m.targets.some(p=>p.id===targetId)||!m.offers.some(o=>o.id===id&&!o.blocked))throw Error('Soin indisponible.');
 const n=structuredClone(s);n.care??={plan:null,history:[]};
 n.care.plan=id===null?null:{id,year,actorId,targetId};return n;
}
export function settleCare(s,echoes){
 if(!s.care?.plan)return;
 const e=s.care.plan,o=lookup(e.id),cost=price(s,o,s.year);
 s.care.plan=null;
 if(!allowed(s,o,s.year)||!targetPresent(s,e.targetId,s.year)||funds(s)<cost){
  echoes.push('Soins · '+o.title+' reporté, aucun débit.');return;
 }
 adjustFunds(s,-(cost));
 const p=get(s,e.targetId);
 if(p.stats)for(const [k,v] of Object.entries(describe(s,o,s.year).delta))p.stats[k]=statAfter(s,k,p.stats[k],v);
 s.care.history.push({...e,cost});
 echoes.push('Soins · '+p.name+' · '+o.title+' · '+(cost?'−'+amountText(s,cost):'gratuit')+'. '+describe(s,o,s.year).story);
}
export function validateCare(s){
 if(!Object.hasOwn(s,'care'))return true;
 const c=s.care;
 if(!c||!Array.isArray(c.history)||c.history.length>62)return false;
 let last=1883;
 for(const e of c.history){
  const o=lookup(e.id);
  if(!Number.isInteger(e.year)||e.year<=last||e.year>=s.year||!allowed(s,o,e.year)||!present(s,e.actorId,e.year)||!targetPresent(s,e.targetId,e.year)||e.cost!==price(s,o,e.year))return false;
  last=e.year;
 }
 const e=c.plan;
 return e===null||!!(!s.ended&&e?.year===s.year&&allowed(s,lookup(e.id),e.year)&&present(s,e.actorId,e.year)&&targetPresent(s,e.targetId,e.year));
}
