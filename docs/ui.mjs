import {enableCareerLife,careerLife,youthRules} from './career-life.mjs';
import {enableSocial,socialRules,romanceAge,bondGain} from './social-rules.mjs';
import {traceHistory,dueTraces} from './traces.mjs';
import {incoming,answerMessage,messageText} from './nouvelles.mjs';
import {tradeView,takeTradeAction,tradeLabels,artContext,artistExperience} from './profession.mjs';
import {level,levels,difficulty,envelope,loanLimit,manageMoney} from './finances.mjs';
import {desires} from './envies.mjs';
import {personality,affinity,childWishes} from './personnalites.mjs';
import {enableCircle,dated,remembered,rites,commemorate} from './proches.mjs';
import {wardCare} from './lignees.mjs';
import {historicalMortality} from './aleas.mjs';
import {homeKey,homeTitle,accounts,homeView,residents,enableLineage,parentsView,planParent,childhood,hasDraft,giftOptions,sendGift,familyKey} from './lignees.mjs';
import {equipment,equipmentDescriptions,contextNotes,householdHas} from './vie-quotidienne.mjs';
import {specialtyOptions,selectSpecialty} from './specialites.mjs';
import {actuality,planActuality,actualityRecord} from './actualite.mjs';
import {recoveryStatus,recoveryMembers,recoveryModes,planRecovery,recoverySource,recoveryPay} from './convalescence.mjs';
import {portraitSources} from './portraits-historiques.mjs';
import {riskModes,riskLabels,riskMembers,riskProfile,riskText,riskSources,setRiskMode} from './aleas.mjs';
import {chronicleOffer,chronicleWaiting,resolveChronicle,chronicleText} from './chroniques.mjs';
import {balanced,enableBalance,budgetDiagnosis,enableLivingRhythm} from './equilibre.mjs';
import {autonomy,planAutonomy,autonomySources} from './autonomie.mjs';
import {stages,paceOptions,setWorkMode,workMode,workLabels,residenceLabels,transmissionOptions,transmit,transmissionText,lifeSources} from './etapes-vie.mjs';
import {familyEvents,planFamilyEvent,familySources} from './famille-fetes.mjs';
import {monetary,funds,amountText,cashText,activateTreasury,deposit,fuelStock,fuelPrice,buyFuel,priceUnits} from './ressources.mjs';
import {seasons,seasonSources} from './saisons.mjs';
import {livingStandard,movingCosts} from './mobilite.mjs';
import {streetView,streetYears,streetReferences} from './rues.mjs';
import {streetSVG} from './rue-svg.mjs';
import {streetPhoto} from './illustrations-rue.mjs';
import {residentAt} from './habitants.mjs';
import {district,districtName,planVisit} from './quartier.mjs';
import {activateEconomy,indices,indexed,priceAt,wageAt,economySources} from './economie.mjs';
import {currency,moneyText} from './monnaie.mjs';
import {wardrobe,planClothes} from './vetements.mjs';
import {annualPlan} from './annual-plan.mjs';
import {calendarProgress,choiceEffects,netEffects,activeGoals,goalRoutes,lastYearHighlights} from './carnet.mjs';
import {information,planInfo,infoSources,topics,infoMessage} from './information.mjs';
import {travel,planTravel,travelSources,purposes,travelEffects} from './transports.mjs';
import {care,planCare,careSources} from './hygiene.mjs';
import {food,planFood,foodSources} from './alimentation.mjs';
import {leisure,planLeisure,leisureSources} from './loisirs.mjs';
import {market,planOrder,shopPeriod,shopSources} from './commerces.mjs';
import {housing,planHousing,sourcesMaison,roomLayout} from './logement.mjs';
import {partnerOptions,adultOptions,residence,childProfile,childOptions,shares,forecast,budgetMode,budgetOptions,availableBudgetOptions,budgetPolicy,setBudgetPolicy,reliefOptions,rates,timeUse,timeOptions,extraJobs,selected,planHome} from './foyer.mjs';
import {loveState,loveChoice,loveLabels,prospects,romanticProfile} from './sentiments.mjs';
import {relatives,mailState,mailOptions,mailText} from './correspondance.mjs';
import {lastYear} from './calendrier.mjs';
import {shortages} from './occupation.mjs';
import {goalChoices,canSetLifeGoal,setLifeGoal,lifeSummary,lineageTimeline,timelineCategories,suggestedGoals,nextEverydayDomain} from './bilan.mjs';
import {careerProject,projectJobs,setCareerProject,learningProfile,educationOptions,goalAvailable,aspirations,aspirationName,aspirationOf,educationRecordText} from './education.mjs';
import {careerEventFor,careerChoiceAvailable,careerRecordText} from './evenements-metiers.mjs';
import {basePay,careerStatus} from './carrieres.mjs';
import {jobs,jobsForYear,jobName,schoolEnd,pathFor,occupation,access,enroll} from './metiers.mjs';
import {annualLongRule,longStoryText,longStoryStatus} from './long-story.mjs';
import {localOptions,localStanding,contactAt,relationTargets,actionsFor,relationQuota,relationAvailable,resolveRelation,relationRecordText,affinityLabel} from './relations.mjs';
import {personalEventFor,personalChoiceAvailable,personalRecordText,contextReason} from './personal-events.mjs';
import {portraitFor,portraitTimeline,portraitNotice,collectPortraitData} from './portraits.mjs';
import {postcards,postcardFor,postcardAlbum,postcardNotice} from './postcards.mjs';
import {historicalIllustration} from './illustrations-histoire.mjs';
import {generateIdentity,generateGiven,makeIdentity,nameSources} from './names.mjs';
import {news} from './content.mjs';
import {chooseMail,continue1940,supportEducation,setAspiration,resolveCareerEvent,create,choose,available,validate,migrate,importBackup,exportBackup,labels,currentEvent,activePerson,childrenOf,personAge,canPlay,switchPerson,canTransfer,transferObject,careers,living,generationOf,partnerOf,estateSummary,successionEstimate,successionDetails,successionPreview,successorCandidates,formatMoney,requirementText,successionSource,childIdentity,resolvePersonalEvent} from './engine.mjs';
import {initPWA,pwaStatus,installPWA,activateUpdate} from './pwa.mjs';
import {familyTreeSVG} from './family-svg.mjs';
const main=document.querySelector('#app'),KEY='vivre-histoire-v01';
let runs=[],active=null,view='home',notice='',lastOutcome=false,invalidRaw=null,legacyRaw=null,legacyVersions=[],pendingDecision=null,bilanId=null,focusDecision=false;
function load(){try{const raw=localStorage.getItem(KEY);const r=JSON.parse(raw||'null');if(r!==null){if(!Array.isArray(r.runs))throw Error();runs=r.runs.map(x=>enableCareerLife(enableSocial(enableLivingRhythm(migrate(x)))));active=runs.some(x=>x.id===r.active)?r.active:null;legacyVersions=[...new Set(r.runs.filter(x=>x.schema<3).map(x=>x.schema))];if(legacyVersions.length)legacyRaw=raw;}}catch{try{invalidRaw=localStorage.getItem(KEY)}catch{};notice="Sauvegarde inaccessible ou illisible. Elle n’a pas été modifiée."}}
load();
function save(next,nextActive){try{if(!next.every(validate))throw Error("État invalide");if(invalidRaw!==null){localStorage.setItem(KEY+'-recovery',invalidRaw);invalidRaw=null;}if(legacyRaw!==null){for(const v of legacyVersions)if(localStorage.getItem(KEY+'-backup-v'+v)===null)localStorage.setItem(KEY+'-backup-v'+v,legacyRaw);legacyRaw=null;}localStorage.setItem(KEY,JSON.stringify({runs:next,active:nextActive}));runs=next;active=nextActive;return true}catch{notice="Impossible d’enregistrer sur cet appareil. Tes données précédentes restent intactes.";return false}}
function el(tag,cl,txt){let e=document.createElement(tag);if(cl)e.className=cl;if(txt!==undefined)e.textContent=txt;return e}
function put(p,...items){p.append(...items);return p}
function btn(txt,fn,cl=''){let b=el('button',cl,txt);b.type='button';b.addEventListener('click',fn);return b}
function title(p,t,lev='h2'){p.append(el(lev,'',t));return p}
function section(t){let p=el('section','paper');if(t)title(p,t);main.append(p);return p}
function para(p,t,cl=''){p.append(el('p',cl,t))}
function current(){return runs.find(r=>r.id===active)}
function goBilan(id){bilanId=id;go('bilan')}
const pages=new Set('home game resources seasons visits clothes information travel care autonomy food leisure shops dwelling household children family-events life-stages jobs jobs-available journal family bilan relations sources estate settings gallery'.split(' '));
const historyState=(v,depth,scroll=0)=>({vivre:true,view:v,active,bilanId,depth,scroll});
function go(v){
 const h=window.history,old=h?.state;
 if(h?.pushState){
  if(old?.vivre&&(old.view!==v||old.active!==active||v==='bilan'&&old.bilanId!==bilanId)){
   h.replaceState({...old,scroll:window.scrollY??0},'');
   h.pushState(historyState(v,(old.depth??0)+1),'');
  }else if(!old?.vivre)h.replaceState(historyState(v,0),'');
 }
 view=v;lastOutcome=false;if(v==='home')pendingDecision=null;window.scrollTo(0,0);render();
}
function restoreView(state){
 if(!state?.vivre||!pages.has(state.view))return;
 if(state.active!==active){if(!runs.some(r=>r.id===state.active)&&state.active!==null){go('home');return}
  pendingDecision=null;active=state.active;save(runs,active);
 }
 view=state.view;bilanId=state.bilanId;lastOutcome=false;notice='';
 render();window.scrollTo(0,state.scroll??0);
}
function initNavigation(){
 const h=window.history;if(!h?.replaceState)return;
 if('scrollRestoration' in h)h.scrollRestoration='manual';
 if(h.state?.vivre&&pages.has(h.state.view)&&(h.state.active===null||runs.some(r=>r.id===h.state.active)))restoreView(h.state);
 else h.replaceState(historyState('home',0),'');
 window.addEventListener('popstate',e=>restoreView(e.state));
}

function field(form,label,control){let w=el('label','field');put(w,el('span','',label),control);form.append(w);return control}
function select(items){let s=el('select');for(const [v,t] of items){let o=el('option','',t);o.value=v;s.append(o)}return s}
function link(p,url,text){let a=el('a','',text);a.href=url;a.target='_blank';a.rel='noopener noreferrer';p.append(a)}
function downloadFile(name,body,type){const a=el('a');let blob=new Blob([body],{type});a.href=URL.createObjectURL(blob);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)}
function safeName(s){return String(s).replace(/[^\p{L}\p{N}-]/gu,'-')}
function download(s){downloadFile('vie-'+safeName(s.family.find(f=>f.id==='p0').name)+'-'+s.year+'.json',JSON.stringify(s,null,2),'application/json')}
function portraitImage(person,year,variant='',family){
 const picture=portraitFor(person,year,family);
 if(!picture)return el('span','portrait',person.name[0]||'?');
 const img=el('img','vintage-portrait'+(variant?' '+variant:''));img.src=picture.src;img.alt='Portrait illustratif de '+person.name+' · '+picture.label;
 img.width=512;img.height=512;img.decoding='async';img.title=portraitNotice;if(variant!=='hero-portrait')img.loading='lazy';
 img.addEventListener('error',()=>{if(img.isConnected){const fallback=el('span','portrait',person.name[0]||'?');fallback.setAttribute('aria-label','Portrait illustratif indisponible');img.replaceWith(fallback)}});
 return img;
}
function portraitHistory(person,year,family){
 const items=portraitTimeline(person,year,family);const d=el('details','portrait-history');
 d.append(el('summary','','Portraits au fil du temps'));
 const g=el('div','portrait-timeline');
 for(const card of items){const figure=el('figure','portrait-milestone');const img=portraitImage(person,card.year,'',family);const cap=el('figcaption','',card.age===null?card.label:card.year+' · '+card.label);put(figure,img,cap);g.append(figure)}
 d.append(g);para(d,portraitNotice,'muted');return d;
}
async function exportPortraitTree(r){
 const root=r.family.find(f=>f.id==='p0');
 const map=await collectPortraitData(r.family,r.year,async src=>{
  const response=await fetch(src);if(!response.ok)throw Error('Image non disponible');
  // PNG data URIs in SVG are more portable than WebP to desktop SVG readers.
  const bitmap=await createImageBitmap(await response.blob());
  try{const canvas=el('canvas');canvas.width=192;canvas.height=192;
   const ctx=canvas.getContext('2d');if(!ctx)throw Error('Conversion image indisponible');
   ctx.drawImage(bitmap,0,0,192,192);return canvas.toDataURL('image/png');
  }finally{bitmap.close?.()}
 });
 downloadFile('arbre-'+safeName(root.name)+'-'+r.year+'.svg',familyTreeSVG(r,map),'image/svg+xml');
 if(map.size<r.family.length){notice='Certains portraits n’ont pas pu être incorporés. L’arbre reste disponible et les noms sont conservés.';render()}
}
function postcard(card,variant=''){
 const f=el('figure','postcard'+(variant?' '+variant:'')),img=el('img');
 img.src=card.src;img.alt=card.alt;img.width=768;img.height=512;img.decoding='async';if(variant!=='scene-card')img.loading='lazy';
 const caption=el('figcaption');put(caption,el('strong','',card.title),el('span','postcard-origin',postcardNotice));
 put(f,img,caption);return f;
}
function gallery(){
 const p=section('Cartes postales');para(p,'Une France imaginaire, inspirée des photographies et cartes postales de 1884 à 1945. Ces scènes sont des reconstitutions, pas des archives.','muted');
 const options=[['all','Toutes les cartes'],['paris','Paris'],['village','Campagne'],['famille','Souvenirs de famille']];
 const filter=field(p,'Collection',select(options)),g=el('div','postcard-grid');p.append(g);
 function fill(){g.replaceChildren();let cards=postcards.filter(c=>filter.value==='all'||c.region===filter.value).sort((a,b)=>a.year-b.year);for(const card of cards)g.append(postcard(card));}
 filter.addEventListener('change',fill);fill();
}
function nav(){
 const n=el('nav','notebook-nav'),more=el('div','nav-more');
 n.setAttribute('aria-label','Navigation du jeu');
 if(!current())n.className+=' nav-guest';else n.setAttribute('data-mobile-dock','true');
 const activeView=view==='jobs-available'?'jobs':['children','family-events','life-stages','autonomy'].includes(view)?'family':['resources','seasons','visits','clothes','information','travel','care','food','leisure','shops','dwelling','household'].includes(view)?'game':view;
 function item(v,t){
  const b=btn(t,()=>v==='bilan'?goBilan(current()?.actorId):go(v),activeView===v?'active':'');
  if(activeView===v)b.setAttribute('aria-current','page');
  return b;
 }
 if(current()){
  put(n,item('game','Ma vie'),item('relations','Vie sociale'),item('family','Famille'),item('journal','Journal'));
  for(const [v,t] of [['home','Accueil'],['jobs','Études et métier'],['estate','Patrimoine'],['bilan','Bilan de vie']])more.append(item(v,t));
 }else n.append(item('home','Accueil'));
 for(const [v,t] of [['sources','Repères'],['gallery','Cartes postales'],['settings','Installation']])more.append(item(v,t));
 if(current()){
  const toggle=btn('Plus',()=>expand(more.hidden),Array.from(more.children).some(b=>b.className==='active')?'active':'');
  function expand(show){more.hidden=!show;toggle.setAttribute('aria-expanded',String(show))}
  more.id='nav-more';toggle.setAttribute('aria-controls',more.id);expand(false);
  n.addEventListener('keydown',e=>{if(e.key==='Escape'&&!more.hidden){expand(false);toggle.focus()}});
  put(n,toggle,more);
 }else for(const b of Array.from(more.children))n.append(b);
 main.append(n);
 if(window.history?.state?.depth>0)main.append(btn('‹ Retour',()=>window.history.back(),'secondary back-link'));
}
const foldStates=new Map();
function rememberFolds(node){if(node.uiFoldKey){foldStates.set(node.uiFoldKey,Boolean(node.open));if(foldStates.size>500)foldStates.delete(foldStates.keys().next().value)}for(const child of node.children??[])rememberFolds(child)}
function render(){rememberFolds(main);main.replaceChildren();if(view!=='home')nav();if(notice){let p=el('p','error',notice);p.setAttribute('role','alert');main.append(p)}if(view==='home')home();else if(view==='game')game();else if(view==='resources')resourcesPage();else if(view==='seasons')seasonsPage();else if(view==='visits')districtPage();else if(view==='clothes')wardrobePage();else if(view==='information')informationPage();else if(view==='travel')travelPage();else if(view==='care')carePage();else if(view==='autonomy')autonomyPage();else if(view==='food')foodPage();else if(view==='leisure')leisurePage();else if(view==='shops')shops();else if(view==='dwelling')dwelling();else if(view==='household')household();else if(view==='children')childrenPage();else if(view==='family-events')familyEventsPage();else if(view==='life-stages')lifeStagesPage();else if(view==='jobs'||view==='jobs-available')professions();else if(view==='journal')journal();else if(view==='family')family();else if(view==='bilan')bilan();else if(view==='relations')relations();else if(view==='sources')sources();else if(view==='estate')estate();else if(view==='settings')settings();else if(view==='gallery')gallery()}
function addImport(container,label='Importer une sauvegarde JSON'){
 let inp=el('input');inp.type='file';inp.accept='.json,application/json';inp.setAttribute('aria-label',label);field(container,label,inp);
 inp.addEventListener('change',async()=>{if(!inp.files?.[0])return;try{if(inp.files[0].size>10000000)throw Error('Fichier trop volumineux');const next=importBackup(runs,await inp.files[0].text()).map(x=>enableCareerLife(enableSocial(enableLivingRhythm(x))));notice='';if(save(next,next.at(-1).id))go('game');else render()}catch(e){notice=e.message;render()}});
}
function home(){
 const h=el('section','hero'),copy=el('div','copy'),img=el('img'),r=current();
 const year=r?(r.ended?lastYear(r):r.year):1884,card=postcardFor(year,r?.region??'paris');
 img.src=card.src;img.alt=card.alt;
 if(r){
  put(copy,el('p','kicker',(r.region==='paris'?'Paris':'Village rural')+' · '+year),el('h2','',r.name),
   el('p','',r.ended?'Chapitre terminé · '+year:r.age+(r.age===1?' an':' ans')+' · '+jobSummary(r,activePerson(r))),
   btn('Reprendre ma vie',()=>go('game'),'resume-life'),btn('Études et métier',()=>go('jobs'),'hero-secondary'));
 }else put(copy,el('p','kicker','France · 1884'),el('h2','','Une vie à écrire'),el('p','','Tout commence avec ta naissance. Puis l’époque façonne les chemins qui s’offrent à toi.'));
 copy.append(btn('Cartes postales',()=>go('gallery'),'hero-secondary'));copy.append(btn('Installation et sauvegardes',()=>go('settings'),'hero-secondary'));put(h,copy,img);main.append(h);
const newLife=section(),s=r?el('details','new-life'):newLife;
if(r){s.append(el('summary','','Commencer une nouvelle vie'));newLife.append(s)}
else title(s,'Commencer une nouvelle vie');
let form=el('form'),g=el('div','grid');
let sex=field(g,'Personnage',select([['f','Femme'],['m','Homme']])),region=field(g,'Lieu de naissance',select([['paris','Paris, quartier populaire'],['village','Village rural français']])),wealth=field(g,'Milieu familial',select([['modeste','Modeste'],['aise','Relativement à l’aise']]));
form.append(g);
const budgetType=field(form,'Simulation du foyer',select([['historical','Historique · dépenses essentielles'],['sandbox','Mode libre · charges facultatives']]));
const economyLevel=field(form,'Difficulté économique',select(levels));
budgetType.addEventListener('change',()=>{economyLevel.disabled=budgetType.value==='sandbox'});
const riskMode=el('fieldset','risk-choice');
riskMode.append(el('legend','','Quel mode de jeu souhaites-tu ?'));
const choices=[];
for(const [id,label,description] of [
 ['gentle','Sans décès aléatoires','Maladies et accidents restent possibles. Seuls tes choix de récit peuvent entraîner un décès.'],
 ['historical','Avec décès possibles','Tes parents, tes enfants, ton entourage et toi pouvez mourir. Sans successeur jouable, ton personnage est protégé.']
]){
 const card=el('label'),radio=el('input'),copy=el('span');
 radio.type='radio';radio.name='life-risk';radio.value=id;radio.required=true;
 choices.push(radio);put(copy,el('strong','',label),el('small','',description));put(card,radio,copy);riskMode.append(card);
}
para(riskMode,'Tu pourras changer de mode en cours de partie, dans Santé, accidents et risques de l’époque.','muted');
form.prepend?form.prepend(riskMode):form.append(riskMode);
const preview=r?el('img','birth-preview'):img;
function updatePreview(){
 const c=postcardFor(1884,region.value);
 preview.src=c.src;preview.alt=c.alt;
}
if(r){preview.loading='lazy';updatePreview();form.append(preview)}
let names=el('div','grid'),first=el('input'),last=el('input');
first.required=last.required=true;first.maxLength=40;last.maxLength=24;
field(names,'Prénom',first);field(names,'Nom de famille',last);form.append(names);
function reroll(){const x=generateIdentity(sex.value,1884,region.value);first.value=x.givenName;last.value=x.surname}
reroll();
form.append(btn('Générer une autre identité d’époque',reroll,'secondary'));
sex.addEventListener('change',reroll);region.addEventListener('change',()=>{reroll();updatePreview();});
para(form,'Naissance en 1884. Les prix et salaires suivent des indices historiques reconstitués. Les noms proposés sont des évocations, modifiables librement (40 caractères au total, nom de famille de 24 maximum). Dans l’enfance, certains choix passent par ta famille.','muted');
let start=el('button','','Commencer');start.type='submit';form.append(start);
let error=el('p','error');error.hidden=true;error.setAttribute('role','alert');form.append(error);
form.addEventListener('submit',e=>{e.preventDefault();try{const mode=choices.find(o=>o.checked);if(!mode)throw Error('Choisis un mode de jeu pour commencer.');let identity=makeIdentity(first.value,last.value);if(!identity.surname)throw Error('Indique un nom de famille.');let r=setRiskMode(enableBalance(activateTreasury(activateEconomy(create(identity.name,sex.value,region.value,wealth.value,identity)))),mode.value);r=enableCircle(enableLineage(setBudgetPolicy(r,budgetType.value)));if(budgetType.value==='historical')r=difficulty(r,economyLevel.value);notice='';r=enableCareerLife(enableSocial(enableLivingRhythm(r)));if(save([...runs,r],r.id))go('game');else render()}catch(err){error.textContent=err.message;error.hidden=false}});s.append(form);
let a=section('Mes vies');if(!runs.length)para(a,'Aucun carnet pour le moment.');for(let r of runs.slice().reverse()){let d=el('div','run'),info=el('div');put(info,el('strong','',r.family.find(f=>f.id==='p0').name+' · famille'),el('p','muted',r.region==='paris'?'Paris':'Village rural'),el('p','muted',r.ended?'Chapitre terminé · '+lastYear(r):r.year+' · '+r.name+' · '+r.age+(r.age===1?' an':' ans')));put(d,info,btn('Ouvrir',()=>{notice='';if(save(runs,r.id))go('game');else render()},'secondary'));a.append(d)}
addImport(a,'Importer une sauvegarde (ajoute une nouvelle vie)');
a.append(btn('Repères historiques et sources',()=>go('sources'),'secondary'));para(a,'Quatre chapitres, de 1884 à 1945. Suis ta première vie et plusieurs générations sans recommencer le calendrier. Les parties restent sur cet appareil ; exporte régulièrement une sauvegarde.','muted');
}
function careerEventPanel(r){
 const event=careerEventFor(r),record=r.careerEvents?.entries.find(e=>e.year===r.year&&e.actorId===r.actorId);
 if(!event&&!record)return null;
 const panel=fold('Événement professionnel · '+(record?careerRecordText(record).title:event.title),!!record||view.startsWith('jobs'),'work-offer');
 if(record){
  const words=careerRecordText(record);
  const replacement=record.eventId==='chomage'&&record.choice===0&&r.trade?.some(t=>t.year===r.year&&t.actorId===r.actorId&&t.action==='search');
  put(panel,el('div','kicker','Événement professionnel · enregistré'),el('p','',words.choice),el('p','',replacement?'Un remplacement a permis de retrouver une partie du revenu.':words.reply));
  if(words.cost)para(panel,'Investissement : '+formatMoney(words.cost),'muted');
  return panel;
 }
 put(panel,el('div','kicker','Événement professionnel · facultatif'),el('p','',event.text));
 const resolve=i=>{try{
  const live=current();if(live.id!==r.id)throw Error('Partie modifiée.');
  const next=resolveCareerEvent(live,r.year,r.actorId,event.id,i);
  notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))lastOutcome=false;render();
 }catch(err){notice=err.message;render()}};
 event.choices.forEach((c,i)=>{
  const b=btn(c.label,()=>resolve(i),'side-choice');b.disabled=!careerChoiceAvailable(r,c);
  const effect=[];
  if(c.cost)effect.push('Investissement : '+formatMoney(c.cost)+(b.disabled?' — épargne insuffisante':''));
  if(c.percent!==100)effect.push(c.percent===0?'Revenu du métier : aucun cette année':'Revenu annuel : '+c.percent+' % du revenu habituel');
  if(c.enterprise)effect.push('+25 % de revenu dès l’année suivante');
  for(const [k,v] of Object.entries(c.delta))effect.push(labels[k]+' '+(v>0?'+':'')+v);
  if(effect.length)b.append(el('small','',effect.join(' · ')));
  panel.append(b);
 });
 panel.append(btn('Passer cet événement professionnel',()=>resolve(null),'secondary'));
 para(panel,'Une décision facultative pour ce personnage, sans avancer le calendrier.','muted');
 return panel;
}
function mailPanel(r,archive=false){
 if(!r.chapter1940)return null;
 const story=mailState(r),{first,last,a,b,reunion}=story;
 if(!first&&(archive||r.ended||r.year>1943))return null;
 const possible=first?[a,b].filter(q=>q.id!==r.actorId):relatives(r);
 if(!first&&!possible.length)return null;
 const panel=el('details','album-cards mail-panel');
 const fresh=story.sent.find(x=>x.year===r.year-1);
 panel.open=!archive&&!!first&&(!!fresh||last.year===r.year||!reunion);
 panel.append(el('summary','',archive?'Correspondance familiale':'Séparation et retrouvailles'));
 const record=e=>{
  const words=mailText(r,e),d=el('article','entry');
  title(d,e.year+' · '+words.title,'h3');para(d,words.body);
  if(words.reply)para(d,(e.year+1)+' · '+words.reply,'mail-reply');
  else if(['lettre','carte'].includes(e.action))para(d,'Réponse attendue en '+(e.year+1)+'.','muted');
  const changes=Object.entries(e.changes).filter(([k,v])=>v&&!(k==='reserve'&&monetary(r))).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v);
  if(changes.length)para(d,changes.join(' · '),'muted');
  panel.append(d);
 };
 if(first){
  const pair=el('div','row compact');for(const q of [a,b])put(pair,portraitImage(q,Math.min(r.year,1945),'journal-portrait',r.family),el('strong','',q.name));
  panel.append(pair);
  para(panel,reunion?'Retrouvailles en '+reunion.year:r.ended?'Toujours séparés à la fin de 1945.':'Séparés depuis '+first.year+'.');
  if(archive){for(const e of [...r.mail].reverse())record(e)}
  else{
   if(fresh)record(fresh);
   if(last.year===r.year)record(last);
   panel.append(btn('Relire la correspondance',()=>go('journal'),'secondary'));
  }
  if(r.ended&&story.sent.length)para(panel,'Les lettres sont conservées dans les souvenirs de la famille.','muted');
  if(archive||r.ended||last.year===r.year)return panel;
  if(![a.id,b.id].includes(r.actorId)){
   if(!reunion||reunion.year===1944)para(panel,'Pour poursuivre cette histoire, suis '+a.name+(b.stats?' ou '+b.name:'')+' dans Famille.');
   return panel;
  }
 }else{
  para(panel,'De 1940 à 1943, tu peux choisir un proche dont la guerre te sépare. Cette histoire facultative se poursuit sur plusieurs années. Une seule séparation par famille.');
 }
 const target=select(possible.map(q=>[q.id,q.name+' · '+roleLabel(q)]));
 if(!first)field(panel,'Proche qui part vivre ailleurs',target);
 const actions=mailOptions(r,target.value);
 if(actions.length)para(panel,'Un choix par foyer et par année, en plus de la décision annuelle.','muted');
 for(const c of actions){
  const button=btn(c.label,()=>{
   try{
    const live=current();if(live.id!==r.id)throw Error('Partie modifiée.');
    const n=chooseMail(live,r.year,r.actorId,target.value,c.id);
    notice='';if(save(runs.map(x=>x.id===n.id?n:x),n.id))lastOutcome=false;render();
   }catch(err){notice=err.message;render()}
  },'secondary');
  button.append(el('small','',Object.entries(c.delta).map(([k,v])=>k==='reserve'&&monetary(r)?'Caisse '+(v>0?'+':'−')+amountText(r,Math.abs(v)):labels[k]+' '+(v>0?'+':'')+v).join(' · ')));
  panel.append(button);
 }
 return panel;
}
function fold(label,open=false,cl=''){
 const d=el('details','fold'+(cl?' '+cl:''));
 d.open=open;d.append(el('summary','',label));return d;
}
function rememberedFold(r,key,label,open=false,cl=''){const d=fold(label,open,cl);d.uiFoldKey=[r.id,r.actorId,r.year,key].join('|');d.open=foldStates.get(d.uiFoldKey)??open;return d}
function jumpTo(node){
 if(node.tagName?.toLowerCase()==='details')node.open=true;
 node.tabIndex=-1;
 node.focus?.({preventScroll:true});
 node.scrollIntoView?.({block:'start'});
}
function dailyLinks(r,history,model){
 const domains=el('section','daily-domains'),grid=el('div','daily-grid');
 title(domains,'Ma vie quotidienne','h3');domains.append(grid);
 let group;
 function start(name,views){
  const count=model.rows.filter(x=>views.includes(x.view)).length;
  group=rememberedFold(r,'daily-'+name,name+(count?' · '+count+' prévu'+(count>1?'s':''):'') ,false,'daily-group');
  grid.append(group);
 }

 const planned=r.home?.plans.filter(x=>x.actorId===r.actorId).length??0;
 function tile(name,description,fn){
  const cell=el('div','daily-tile');
  put(cell,btn(name,fn,'path-link'),el('p','muted',description));
  group.append(cell);
 }
 const h=housing(r);
 const purchase=r.order?market(r).order:null;
 const outings=leisure(r).plans;
 const comm=r.info?.plan?information(r).plan:null;
 const mobility=r.travel?.plan?travel(r).plan:null;
 const health=r.care?.plan?care(r).plan:null;
 const meals=r.food?.plan?food(r).plan:null;
 start('Maison et budget',['dwelling','food','care','shops','household','children','clothes','autonomy']);
 const garment=model.rows.find(x=>x.view==='clothes');
 tile('La garde-robe familiale',garment?'Prévu · '+garment.title:'Confection, raccommodage et transmission',()=>go('clothes'));
 tile('Mon logement',h.plan?'Projet · '+h.plan.label:h.name+' · '+h.sector.address+(h.items.has('own')?' · Propriétaire':' · Déménager et aménager'),()=>go('dwelling'));
 tile('À table !',meals?'Prévu · '+meals.title:'Repas, marché, potager et provisions',()=>go('food'));
 tile('Hygiène et soins',health?'Prévu · '+health.title:'Eau, toilette, santé et autonomie',()=>go('care'));
 tile('Les commerces',purchase?'Commande · '+purchase.label:'Catalogue et pouvoir d’achat',()=>go('shops'));
 tile('Mon foyer · enfants, temps et budget',planned?planned+' choix du foyer préparé'+(planned>1?'s':''):'Vie du foyer, revenus et temps disponible',()=>go('household'));
 start('Études, travail et famille',['family-events']);
 tile('Mon parcours scolaire et professionnel',jobSummary(r,activePerson(r)),()=>go('jobs'));
 tile('Ma famille','Enfants, générations et transmission',()=>go('family'));
 tile('Les étapes de ma vie',stages(r)?.band??'Parcours de vie et transmission',()=>go('life-stages'));
 const fe=familyEvents(r).plan;tile('Fêtes et événements familiaux',fe?'Prévu · '+fe.title:'Anniversaires, naissances, mariages et traditions',()=>go('family-events'));
 tile('Ma vie sociale','Rencontres, proches et correspondance',()=>go('relations'));
 start('Sorties et communication',['travel','leisure','information','visits']);
 const visit=model.rows.find(x=>x.view==='visits');
 tile(districtName(r),visit?'Prévu · '+visit.title:'Explorer les lieux et rencontrer les habitants',()=>go('visits'));
 tile('Mes déplacements',mobility?'Prévu · '+mobility.title:'Marche, transports et voyages',()=>go('travel'));
 tile('Mes loisirs et mes vacances',outings.length?outings.length+'/4 saisons préparées':'Calendrier des fêtes, bals et marchés',()=>go('leisure'));
 tile('Information et communication',comm?'Prévu · '+comm.title:'Journaux, courrier, téléphone et TSF',()=>go('information'));
 start('Patrimoine et histoire',[]);
 tile('Mes biens et souvenirs','Épargne, patrimoine et objets transmis',()=>go('estate'));
 tile('Cartes postales de l’époque','Découvrir les scènes illustrées',()=>go('gallery'));
 if(history)tile('Les nouvelles de '+r.year,'Contexte historique et sources',()=>jumpTo(history));
 return domains;
}
function draftFor(r){
 const d=pendingDecision,c=!r.ended&&currentEvent(r).choices[d?.index];
 if(d&&d.runId===r.id&&d.actorId===r.actorId&&d.year===r.year&&c&&c.label===d.label&&available(r,c)&&!(c.familyAction==='partner'&&(activePerson(r).partnerId||r.love?.some(x=>x.actorId===r.actorId))))return d;
 pendingDecision=null;return null;
}
function economyPanel(r){
 const year=Math.min(r.year,lastYear(r)),now=indices(year,r.region),prev=indices(year-1,r.region);
 const active=indexed(r,year),panel=fold('Coût de la vie · '+year+(active?'':' · ancienne partie'),false,'economy-panel');
 const pct=n=>(n>0?'+':'')+n.toLocaleString('fr-FR',{maximumFractionDigits:1})+' %';
 const grid=el('div','annual-metrics');
 for(const [name,key] of [['Prix','price'],['Salaires','wage'],['Pouvoir d’achat','power']]){
  const item=el('div','annual-metric');
  put(item,el('span','',name),el('strong','',Math.round(now[key]).toLocaleString('fr-FR')));
  if(year>1884)item.append(el('span','',pct((now[key]/prev[key]-1)*100)));
  grid.append(item);
 }
 panel.append(grid);
 para(panel,'Indices reconstitués, base 100 en 1914. Les variations comparent avec l’année précédente. Le pouvoir d’achat compare le salaire de référence au niveau des prix.','muted');
 const from=Math.max(1884,year-5),then=indices(from,r.region);
 if(year>1884)para(panel,'Un panier de 100 F en '+from+' coûte environ '+formatMoney(Math.round(100*now.price/then.price))+' en '+year+'.');
 if(active){
  const cash=activePerson(r).cash;
  if(cash)para(panel,'Tes '+formatMoney(cash)+' d’épargne représentent environ '+formatMoney(Math.round(cash*100/now.price))+' aux prix de 1914.');
  para(panel,'Les prix et revenus suivent les indices depuis '+r.economyFrom+'. Les dettes et les soldes en francs ne sont pas réévalués automatiquement.','muted');
 }else if(!r.ended){
  para(panel,'Cette partie conserve ses tarifs. L’activation est définitive pour cette famille et recalcule dès cette année les prix, revenus et projets en francs. Les soldes et les années passées restent inchangés.');
  panel.append(btn('Activer les indices pour cette famille',()=>{
   if(current()!==r)return;
   const next=activateEconomy(r);
   if(save(runs.map(x=>x.id===r.id?next:x),r.id)){pendingDecision=null;notice='Indices activés pour '+year+'. Vérifie tes projets avant de confirmer.'}
   render();
  }));
 }else para(panel,'Cette partie a conservé les tarifs de départ.','muted');
 const notes=fold('D’où viennent ces chiffres ?');
 para(notes,'Les relevés historiques portent sur des paniers et métiers différents. Les années manquantes sont estimées. Les montants individuels du jeu restent simulés.');
 if(year>=1939)para(notes,'Depuis 1939, les indices utilisent les relevés d’octobre à Paris ou en province. La province sert de repère pour le village. Les prix officiels ne reflètent pas toutes les pénuries.');
 for(const [title,url] of economySources){const line=el('p');link(line,url,title);notes.append(line)}
 panel.append(notes);return panel;
}
function moneyPanel(r,expand=false){
 const year=Math.min(r.year,lastYear(r)),m=currency(year);
 const label=m.changes.length&&year!==1884?'Nouveauté dans le porte-monnaie · '+year:'Dans le porte-monnaie · '+year;
 const panel=fold(label,expand,'money-panel');
 function picture(e){
  const fig=el('figure','money-figure'),img=el('div','money-art '+(e.index<6?'money-coin':'money-note'));
  img.style.backgroundPosition=(e.index<6?[10.2,50,89.8][e.index%3]:e.index%3*50)+'% '+[0,34.4,68.1,100][Math.floor(e.index/3)]+'%';
  img.setAttribute('role','img');img.setAttribute('aria-label','Illustration · '+e.title);
  put(fig,img,el('figcaption','',e.title));return fig;
 }
 const pair=el('div','money-pair');put(pair,picture(m.coin),picture(m.note));panel.append(pair);
 for(const e of m.changes)para(panel,e.story);
 para(panel,'1 franc (F) = 100 centimes. Les prix et les revenus sont simulés. Ces dessins évoquent des modèles de l’époque, dont plusieurs pouvaient circuler ensemble.','muted');
 const book=fold('Album des pièces et billets · '+m.past.length,false,'money-album');
 for(const e of [...m.past].reverse()){
  const row=el('article','money-entry'),copy=el('div');
  copy.append(el('strong','',e.year===1884?'Au début du récit · 1884':String(e.year)));
  para(copy,e.story);link(copy,e.url,'Voir la fiche historique');
  put(row,picture(e),copy);book.append(row);
 }
 panel.append(book);return panel;
}
function resourcesPanel(r){
 const root=el('div','resource-panel');
 title(root,'Ressources du foyer','h3');
 if(!monetary(r)){
  para(root,'Ancienne économie · compteurs séparés. Convertir les réserves en francs pour réunir les dépenses du foyer.');
  if(!r.ended)root.append(btn('Passer à l’économie en francs',()=>go('resources'),'path-link'));
  return root;
 }
 const grid=el('div','resource-grid'),p=activePerson(r),h=housing(r),f=food(r),fuel=fuelStock(r);
 const tile=(kind,name,value,detail,view)=>{
  const card=el('div','resource-tile'),art=el('div','resource-art resource-'+kind);
  art.setAttribute('aria-hidden','true');put(card,art,el('span','muted',name),el('strong','',value),el('small','',detail));if(view&&view!=='resources')card.append(btn('Voir '+name.toLowerCase(),()=>go(view),'secondary'));grid.append(card);
 };
 tile('money','Caisse familiale',cashText(r),r.treasury.cash<0?'Déficit à couvrir':'Argent commun disponible','resources');
 tile('savings','Épargne personnelle',formatMoney(p.cash),p.name,'estate');
 tile('pantry','Provisions',f.budget.pantrySaving?'Bocaux en réserve':'Pas de stock conservé',f.budget.pantrySaving?formatMoney(f.budget.pantrySaving)+' économisés':'Préparer les conserves','food');
 tile('heat','Combustible',fuel?'1 lot de '+fuel.kind:'Aucun lot',h.items.has('stove')?'Poêle en fonte':'Cheminée','resources');
 tile('garden','Production',f.garden?'Potager':f.hens?'Poulailler':'Aucun équipement',f.garden&&f.hens?'Poulailler également installé':'Selon le logement','dwelling');
 tile('clothes','Vêtements',(wardrobe(r).items.length+wardrobe(r).reserveItems.length)+' tenues','Inventaire familial','clothes');
 root.append(grid);if(view!=='resources')root.append(btn('Gérer les ressources',()=>go('resources'),'path-link'));
 return root;
}
function financePanel(r,update){
 const box=el('section','house-status finance-panel'),p=activePerson(r),pot=envelope(r);
 title(box,'Budget et projets','h3');
 if(budgetPolicy(r)==='historical'){
  const mode=field(box,'Difficulté économique',select(levels));mode.value=level(r);
  mode.addEventListener('change',()=>update(()=>difficulty(r,mode.value)));
  para(box,'En mode équilibré, les adultes sans emploi ni formation peuvent faire de petits travaux pour combler un manque en budget flexible. Le mode accompagné réduit aussi les charges courantes de 20 %. Le mode exigeant désactive ce dépannage. Le réglage des décès reste indépendant.','muted');
 }else para(box,'Mode libre · les aides de difficulté économique sont désactivées.','muted');
 const project=desires(r)?.project;
 const act=(a,v)=>update(()=>manageMoney(r,r.year,r.actorId,a,v));
 function payment(label,max,action,amount){
  const row=el('div','money-control'),n=el('input');n.type='number';n.min='1';n.max=String(max);n.step='1';n.value=String(Math.min(max,amount));n.required=true;
  field(row,label+' (F)',n);row.append(btn(action[0],()=>act(action[1],Number(n.value)),'secondary'));box.append(row);
 }
 if(pot.amount||project){
  title(box,'Épargne du foyer','h3');
  if(pot.amount){
   para(box,pot.label+' · '+formatMoney(pot.amount)+' mis de côté, hors de la caisse disponible.');
   box.append(btn('Remettre cette somme en caisse',()=>act('release'),'secondary'));
  }
  if(project&&(!pot.amount||project.label===pot.label)){
   const remaining=Math.max(0,project.cost-pot.amount),max=Math.min(r.treasury.cash,remaining),bar=el('progress');
   bar.max=project.cost;bar.value=Math.min(project.cost,pot.amount);bar.setAttribute('aria-label','Épargne pour '+project.label);
   para(box,project.label+' · '+formatMoney(pot.amount)+' sur '+formatMoney(project.cost));box.append(bar);
   if(max>0)payment('Montant à réserver',max,['Mettre de côté','save'],Math.ceil(project.cost/4));
   if(!remaining||pot.amount)box.append(btn(project.kind==='object'?'Consulter la boutique':'Voir le logement',()=>go(project.view),'secondary'));
  }
  para(box,'L’argent réservé est protégé des dépenses courantes. Remets-le en caisse pour financer ton projet. Les prix peuvent évoluer.','muted');
 }
 if(r.age>=18){
  title(box,'Crédit et remboursement','h3');
  para(box,'Épargne personnelle · '+formatMoney(p.cash)+' · Dette · '+formatMoney(p.debt));
  if(!p.debt&&p.loanYear!==r.year){
   para(box,'Prêt fictif sans intérêts, versé à la caisse et dû par ton personnage. Plafond de '+formatMoney(loanLimit(r))+'. Un quart du prêt, arrondi au franc supérieur, sera prélevé chaque fin d’année sur ton épargne disponible, dès cette année. Le reliquat sera reporté.','muted');
   payment('Emprunt pour le foyer',loanLimit(r),['Emprunter','borrow'],Math.min(loanLimit(r),Math.max(1,r.treasury.cash<0?-r.treasury.cash:priceAt(r,50))));
  }else if(p.debt){
   if(p.installment)para(box,'Prochaine échéance · jusqu’à '+formatMoney(Math.min(p.installment,p.debt))+' sur ton épargne après les dépenses. Le manque sera reporté.');
   else box.append(btn('Rembourser jusqu’à '+formatMoney(Math.ceil(p.debt/4))+' par an',()=>act('schedule'),'secondary'));
   if(p.cash)payment('Versement immédiat',Math.min(p.debt,p.cash),['Rembourser maintenant','pay'],Math.ceil(p.debt/4));
  }else para(box,'Prêt soldé · nouvel emprunt possible l’année prochaine.');
 }
 return box;
}
function resourcesPage(){
 const r=current();if(!r)return go('home');const p=section('Mes ressources');
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'));
 function update(fn){if(current()!==r)return;try{const next=fn();notice='';save(runs.map(x=>x.id===r.id?next:x),r.id)}catch(err){notice=err.message}render()}
 if(!monetary(r)){
  const value=r.ended?priceUnits(r,funds(r)):activateTreasury(r).treasury.converted,old=r.home?.years.findLast(x=>x.budget)?.budget?.balance??0;
  para(p,'Conversion unique · '+funds(r)+' anciennes réserves donnent '+formatMoney(value)+' selon un barème de jeu indexé. Le solde antérieur de la caisse ('+formatMoney(old)+') est repris. Épargne et objets inchangés.');
  if(!r.ended)p.append(btn('Convertir '+formatMoney(value)+' et utiliser la caisse',()=>update(()=>activateTreasury(r))));
  return;
 }
 p.append(resourcesPanel(r));
 if(r.lineage&&!r.ended)p.append(financePanel(r,update));
 const b=el('div','house-status');title(b,'Argent du foyer','h3');
 para(b,r.lineage&&budgetMode(r)==='off'?'Mode libre · charges et apports courants suspendus.':budgetMode(r)==='off'?'Budget annuel inactif : en mode historique, les parents assurent les charges essentielles de l’enfance hors de la caisse jouable ; en mode libre, les charges sont facultatives.':'Les contributions des revenus et toutes les dépenses du foyer utilisent cette caisse. Les achats personnels utilisent ton épargne.');
 b.append(btn('Gérer les revenus et les charges',()=>go('household'),'secondary'));
 const actor=activePerson(r);
 if(!r.ended&&r.age>=18&&actor.cash>0){
  const n=el('input');n.type='number';n.min='1';n.max=String(actor.cash);n.step='1';n.value=String(Math.min(actor.cash,100));field(b,'Montant à verser (F)',n);
  b.append(btn('Verser de mon épargne à la caisse',()=>update(()=>deposit(r,r.actorId,Number(n.value)))));
 }
 p.append(b);
 const stock=el('div','house-status');title(stock,'Combustible pour l’hiver','h3');
 const f=fuelStock(r),cost=fuelPrice(r);
 if(f)para(stock,'Un lot de '+f.kind+' acheté '+formatMoney(f.cost)+' · utilisé à la clôture annuelle. Sa valeur est déduite des charges de logement, dans la limite de celles-ci, si le budget est actif.');
 else if(!r.ended){
  para(stock,'Acheter un lot de '+(r.region==='paris'?'charbon':'bois')+' pour '+formatMoney(cost)+'. La dépense est immédiate et déduite des charges annuelles du logement, dans leur limite, si le budget est actif.');
  const button=btn('Acheter le combustible · '+formatMoney(cost),()=>update(()=>buyFuel(r)));button.disabled=r.treasury.cash<cost;stock.append(button);
 }
 p.append(stock);
 const log=fold('Mouvements de caisse',true,'resource-log');
 para(log,'Clôture précédente et conversion · '+formatMoney(r.treasury.converted+r.treasury.previous),'muted');
 const types={reserveProject:'Épargne du projet',releaseProject:'Épargne débloquée',loan:'Prêt reçu',gift:'Aide entre foyers',return:'Regroupement de caisses',action:'Décision ou projet du foyer',budget:'Revenus et charges courantes',deposit:'Versement d’épargne',fuel:'Achat de combustible'};
 for(const t of r.treasury.transactions.slice(-12).reverse()){
  const line=el('div','resource-movement');
  put(line,el('span','',t.year+' · '+types[t.kind]),el('strong',t.amount<0?'negative':'positive',(t.amount>0?'+':'')+formatMoney(t.amount)));log.append(line);
 }
 p.append(log);
 if(r.age<18&&!r.lineage)para(p,'Pendant l’enfance, les adultes du récit prennent en charge les dépenses ordinaires. Le montant commun sert aux choix du foyer.','muted');
 para(p,'Les quantités de combustible sont des lots de jeu. Les provisions, les tenues et les équipements sont issus de tes achats et projets.','muted');
}
function annualBudget(model){
 const box=el('div','annual-budget'),metrics=el('div','annual-metrics');
 const fmt=v=>model.money?formatMoney(v):String(v);
 para(box,model.money?(model.projected?'Caisse en fin d’année avec ce choix':'Caisse familiale · projets prévus'):(model.projected?'Réserves en fin d’année avec ce choix':'Réserves du foyer · estimation avant le choix annuel'),'budget-label');
 for(const [label,value] of [[model.money?'Solde actuel':'Disponibles',model.current],[model.projected?'Coûts fixes débités':'Coûts fixes prévus',model.committed],[model.balance<0?'Manque estimé':model.projected?'Solde prévu':'Après projets seuls',model.balance<0?-model.balance:model.balance]]){
  put(metrics,put(el('div','annual-metric'),el('strong','',fmt(value)),el('span','',label)));
 }
 box.append(metrics);
 if(model.budget){
  const b=model.budget,diagnosis=budgetDiagnosis(model);
  const casual=b.incomes.reduce((sum,x)=>sum+(x.casual??0),0);
  if(casual)para(box,'Petits travaux de dépannage inclus · +'+formatMoney(casual)+' contre un peu d’énergie.','muted');
  if(model.money){
   const remaining=model.projected?model.balance:b.balance-model.committed;
   if(remaining<0||b.spent&&remaining<b.spent/12){
    const warning=el('div','money-alert');
    put(warning,el('strong','',remaining<0?'Risque de découvert':'Moins d’un mois de charges en caisse'),el('p','',remaining<0?'Il manquerait '+formatMoney(-remaining)+' après les dépenses prévues.':'Marge estimée de '+formatMoney(remaining)+' après les dépenses prévues.'),btn('Examiner mon budget',()=>go('resources'),'secondary'));
    box.append(warning);
   }
  }
  if(b.aid)para(box,'Entraide en nature · '+formatMoney(b.aid)+' de charges couvertes.','muted');
  if(b.balance<0)para(box,model.money?'Déficit reporté dans la caisse.':'Déficit reporté · jusqu’à 4 points de réserves en moins.','error');
  para(box,'Caisse familiale · solde estimé '+formatMoney(b.balance)+' (apports '+formatMoney(b.total)+' · dépenses '+formatMoney(b.spent)+')','cash-estimate');
  if(diagnosis.flow<0){para(box,'Charges non couvertes par les revenus de l’année : '+formatMoney(diagnosis.shortfall)+(diagnosis.debt?' · déficit cumulé : '+formatMoney(diagnosis.debt):''),'muted');box.append(btn('Revoir revenus et charges',()=>go('household'),'secondary'))}
  else if(diagnosis.debt)para(box,'Les revenus couvrent les charges de l’année, mais la dette antérieure reste à résorber.','muted');
 }
 if(model.projected){
  para(box,'Le solde inclut les effets de la décision, les dépenses du foyer et les éventuelles pénuries.','muted');
  if(model.rows.some(r=>r.cancelled))para(box,'Certains projets ne pourront pas être réalisés. Tu peux les modifier avant de confirmer.','error');
 }else para(box,model.money?'Estimation avant revenus, charges et décision annuelle.':'Estimation hors effets du foyer, pénuries et décision annuelle. Épargne personnelle et caisse familiale distinctes des réserves.','muted');
 return box;
}
function planList(model,expanded=false){
 const r=current(),d=r?rememberedFold(r,model.projected?'projected-plans':'plans','Actions prévues · '+model.rows.length,expanded,'annual-plan'):fold('Actions prévues · '+model.rows.length,expanded,'annual-plan');
 if(!model.rows.length)para(d,'Aucune action facultative prévue.','muted');
 for(const row of model.rows){
  const cell=el('div','plan-row');
  put(cell,el('strong','',row.category+' · '+row.title+(row.cancelled?' · non réalisé, sans débit':'')),el('span','muted',[row.detail,row.cancelled?'':row.cash?formatMoney(row.cash)+' sur l’épargne':row.reserve?(model.money?formatMoney(row.reserve):row.reserve+' réserves'):['household','children'].includes(row.view)?'':'Sans coût fixe'].filter(Boolean).join(' · ')),btn(row.edit,()=>row.category==='Actualité'?reopenActuality():row.view==='leisure'?goSeason(row.season):go(row.view),'secondary'));
  d.append(cell);
 }
 return d;
}
const signed=v=>(v>0?'+':'−')+Math.abs(v);
function effectChips(effects){
 const box=el('span','effect-chips');
 for(const e of effects){
  const value=e.money?(e.value>0?'+':'−')+formatMoney(Math.abs(e.value)):signed(e.value);
  const c=el('span','effect-chip '+(e.atLimit?'at-limit':e.value>0?'gain':'cost'),e.label+' '+value+(e.atLimit?' · déjà à 100':''));
  box.append(c);
 }
 return box;
}
function yearProgress(r){
 const x=calendarProgress(r),p=el('div','calendar-progress'),bar=el('progress');
 bar.max=x.total;bar.value=x.done;bar.setAttribute('aria-label',x.done+' années vécues sur '+x.total);
 put(p,el('span','',x.done+' / '+x.total+' années vécues dans cette lignée'),bar);return p;
}
function goalGuide(r){
 const goals=activeGoals(r),f=rememberedFold(r,'year-goals',goals.length?'Mes objectifs · '+goals.filter(g=>g.status==='Accompli').length+'/'+goals.length+' accomplis':'Mes objectifs de vie',goals.some(g=>g.status!=='Accompli'),'year-goals');
 if(!goals.length){para(f,'Choisis une envie de vie : explorer, apprendre, créer des souvenirs ou faire vivre les traditions.','muted');f.append(btn('Choisir un objectif de vie',()=>goBilan(r.actorId),'secondary'))}
 for(const g of goals){
  const b=el('article','year-goal'),meter=el('progress');meter.max=g.goal.target;meter.value=g.value;meter.setAttribute('aria-label',g.goal.label+' : '+g.value+' sur '+g.goal.target);
  put(b,el('strong','',g.goal.label),el('span','goal-count',g.status==='Accompli'?'Accompli · '+g.value+'/'+g.goal.target:g.value+' / '+g.goal.target),meter);
  if(g.status!=='Accompli'){para(b,g.goal.description,'muted');const domain=g.goal.id==='quotidien'?nextEverydayDomain(r,g):null,target=domain?.[2]??goalRoutes[g.goal.id];if(target){const action=btn(domain?'Découvrir : '+domain[1]:'Poursuivre cet objectif',()=>go(target),'secondary');action.setAttribute('aria-label','Poursuivre cet objectif · '+g.goal.label);b.append(action)}}
  f.append(b);
 }
 for(const g of suggestedGoals(r)){
  const card=el('article','goal-suggestion');put(card,el('strong','',g.scope==='family'?'Une envie pour le foyer':'Une envie personnelle'),el('p','',g.description));
  card.append(btn('Choisir : '+g.label,()=>{try{if(current()===r)updateFamily(setLifeGoal(r,r.year,r.actorId,g.scope,g.id))}catch(e){notice=e.message;render()}},'secondary'));f.append(card);
 }
 if(goals.length)f.append(btn('Gérer mes objectifs',()=>goBilan(r.actorId),'secondary'));return f;
}
function yearRecap(r){
 const data=lastYearHighlights(r),j=data.journal,box=el('article','year-recap');
 put(box,el('div','kicker','Année vécue · '+j.year),el('h3','','Bilan de '+j.year+' · '+j.actorName),el('strong','',j.choice),el('p','',j.reply));
 if(data.effects.length)box.append(effectChips(data.effects));
 else para(box,'Les indices personnels sont restés stables.','muted');
 if(data.items.length){
  const list=el('ul','recap-moments');
  for(const item of data.items.slice(0,3))list.append(el('li','',item.type+' · '+item.text));
  box.append(list);
 }
 const d=fold('Tout le récit de '+j.year+(data.items.length>3?' · '+data.items.length+' moments':''),false,'last');
 for(const item of data.items.slice(3))para(d,item.type+' · '+item.text);
 for(const e of j.echoes)para(d,moneyText(e));
 box.append(d);
 const transition=r.successions.find(x=>x.year===j.year&&x.personId===j.actorId);
 if(transition)box.append(btn('Consulter le bilan de '+j.actorName,()=>goBilan(j.actorId),'secondary'),btn('Voir la succession',()=>go('estate'),'secondary'));
 box.append(btn('Relire mon journal',()=>go('journal'),'secondary'));return box;
}
function yearGuide(r,history){
 const box=el('aside','year-guide'),list=el('div','year-actions'),done=[];let confirmation=null,storySignals=0;
 const closing=r.year===lastYear(r),advance=closing?'Terminer le chapitre de '+r.year:'Passer en '+(r.year+1);
 const add=(name,fn)=>{const b=btn(name,fn,'secondary');list.append(b);return b};
 const open=(name,panel,completed)=>{if(completed)done.push(name);else if(panel){storySignals++;const b=add(name,()=>jumpTo(panel));const text=panel.children[0]?.textContent??'';if(text.includes(' · '))b.append(el('small','',text.slice(text.indexOf(' · ')+3)));}};
 const decision=el('div','annual-heading'),model=annualPlan(r),domains=dailyLinks(r,history,model);
 function fill(){
  const {training,work}=occupation(r),project=careerProject(r);
  const story=chronicleOffer(r);
  if(story){storySignals++;const b=add('Une histoire à poursuivre',()=>go('relations'));b.append(el('small','',story.title+' · '+story.name));}
  else if(r.chronicles?.some(e=>e.year===r.year&&e.actorId===r.actorId))done.push('Histoire de rencontre racontée');

  const formations=projectJobs(r).filter(j=>!access(r,j).errors.length).length;
  if(!training&&!work&&formations)add('Choisir un métier · '+formations+' formation'+(formations>1?'s':'')+' accessible'+(formations>1?'s':''),()=>go('jobs-available'));
  else if(!training&&!work&&!project&&r.age>=schoolEnd(r.year))add('Définir mon projet professionnel',()=>go('jobs-available'));
  if(selected(r,'extra',r.actorId))done.push('Travail d’appoint prévu');
  const earningOffers=extraJobs(r,activePerson(r));
  if(earningOffers.length)add(selected(r,'extra',r.actorId)?'Modifier mon activité':earningOffers.some(o=>o.regular)?'Trouver un revenu courant':'Travail d’appoint',()=>go('household'));
  const romance=r.age>=romanceAge(r)?loveState(r):null;
  if(romance?.used)done.push('Choix sentimental enregistré');
  const fe=familyEvents(r);if(fe.plan){done.push('Événement familial prévu');add('Modifier l’événement familial',()=>go('family-events'));}else if(fe.offers.some(o=>o.options.some(x=>!x.blocked)))add('Prévoir un événement familial',()=>go('family-events'));
  const quota=relationQuota(r);
  if(quota.family||quota.local)done.push('Relations · '+quota.family+' famille / '+quota.local+' entourage');
  if(romance?.actions.length||relationTargets(r).some(t=>[...actionsFor(t,r),...localOptions(r,t)].some(a=>relationAvailable(r,t,a))))add(romance?.actions.includes('meet')?'Faire une rencontre':'Vie sociale',()=>go('relations'));
  const learners=r.family.filter(f=>f.id===r.actorId||f.parents.includes(r.actorId));
  if(learners.some(f=>f.id!==r.actorId&&(goalAvailable(r,f.id)||educationOptions(r,f.id).some(o=>o.available))))add('Éducation et aspirations',()=>go('children'));
  if(goalAvailable(r,r.actorId)||educationOptions(r,r.actorId).some(o=>o.available))add('Mes apprentissages',()=>go('jobs'));
  if(careerLife(r)&&r.age>=6&&r.age<18&&childOptions(r,activePerson(r),activePerson(r)).length)add('Mes activités de jeunesse',()=>go('household'));
  if(r.education?.some(x=>x.year===r.year&&x.actorId===r.actorId))done.push('Éducation');
  const orientation=r.year===1897&&r.actorId==='p0';
  const heading=el('div','guide-title');
  put(heading,el('div','kicker','Mon année '+r.year),el('span','guide-next',closing?'Fin de chapitre':'→ '+(r.year+1)));
  box.append(heading,yearProgress(r));
  if(r.age<6)para(box,'Tu choisis pour le foyer. Les adultes s’occupent des achats, des repas et du courrier.','muted');
  const draft=draftFor(r);
  box.append(btn(draft?'Revoir mon choix de '+r.year:orientation?'Choisir mon orientation':'Voir la décision de '+r.year,()=>jumpTo(confirmation??decision),'annual-link'));
  const finalStep=draft?.type==='child'?'Confirmer la naissance':draft?.type==='branch'?'Confirmer la branche':advance;
  para(box,draft?'Étape 2 sur 2 · « '+draft.label+' » à confirmer. Appuie sur « '+finalStep+' ».':'Étape 1 sur 2 · Choisis une réponse à la décision annuelle pour débloquer « '+advance+' ». Les activités sont facultatives.','decision-status');
  if(history){const a=actuality(r);box.append(btn('Vivre l’actualité de '+r.year,()=>jumpTo(history),'path-link'));para(box,a.title+' · '+(a.plan?'Réponse prévue':'Une scène à découvrir (facultative)'),'decision-status');}
 const recovery=recoveryPanel(r);if(recovery)box.append(recovery);
  box.append(annualBudget(model),btn('Gérer les ressources',()=>go('resources'),'path-link'));
  box.append(btn('Mon année au fil des saisons',()=>go('seasons'),'path-link'));
  const seasonal=leisure(r).plans;para(box,seasonal.length+'/4 activités saisonnières prévues','muted');
  const strip=el('div','season-strip');
  for(const [i,name] of ['Hiver','Printemps','Été','Automne'].entries()){
   const plan=seasonal.find(x=>x.season===name),b=btn(name,()=>goSeason(name),'season-slot season-slot-'+i+(plan?' planned':''));
   b.setAttribute('aria-label',name+' · '+(plan?plan.title:'À choisir'));
   b.append(el('small','',plan?.recoveryBlocked?'À revoir':plan?'✓ Prévu':'À choisir'));strip.append(b);
  }box.append(strip);
  box.append(planList(model));
  const message=inboxPanel(r);if(message)box.append(message);
  const due=dueTraces(r);
  if(due.length){
   const note=fold('Cette année, le passé ressurgit · '+due.length,false,'family-traces');
   for(const e of due)para(note,e.source+' → '+r.year+' · '+e.title+' · '+e.target);
   para(note,'Ces conséquences prennent effet à la validation de l’année. Le journal en conservera le détail.','muted');
   box.append(note);
  }
  const wants=desirePanel(r);if(wants)box.append(wants);

  if(training)para(box,'Formation en cours · '+jobName(training.job,r.sex)+' · fin en '+training.finish,'training-note');
  {
   const actions=rememberedFold(r,'optional',list.children.length?'Activités facultatives · '+list.children.length+' disponible'+(list.children.length>1?'s':'')+(storySignals?' · '+storySignals+' épisode'+(storySignals>1?'s':''):''):'Activités facultatives · '+done.length+' réalisée(s)',storySignals>0,'optional-list');
   if(list.children.length)actions.append(list);
   if(done.length)para(actions,'Déjà traité cette année · '+done.join(' · '),'year-done');
   if(!list.children.length&&!done.length)para(actions,'Aucune activité facultative disponible actuellement.','muted');
   box.append(actions);
  }


  if(r.age>=6)box.append(goalGuide(r));
  if(!balanced(r)){
   const tune=rememberedFold(r,'equilibre','Nouveau rythme de vie',false,'balance-guide');
   para(tune,'Active les gains progressifs, le rythme quotidien et les revenus courants pour les années à venir. Aucun acquis, solde ou souvenir passé ne sera modifié.','muted');
   tune.append(btn('Adopter le rythme équilibré',()=>{if(current()===r)updateFamily(enableBalance(r))},'secondary'));box.append(tune);
  }
  const infos=rememberedFold(r,'year-infos','Époque et parcours',false,'year-infos');
  infos.append(btn('Les étapes de ma vie · '+(stages(r)?.band??''),()=>go('life-stages'),'path-link'),economyPanel(r),moneyPanel(r,currency(r.year).changes.length>0));box.append(infos);
  put(decision,el('div','kicker','Décision annuelle · '+r.year));
  decision.append(btn('Aller aux réponses',()=>jumpTo(main.querySelector?.('.choice-intro')??decision),'secondary skip-story'));
  if(orientation)decision.append(el('strong','','Ton orientation · études, atelier ou foyer'));
 }
 return {box,domains,model,decision,open,fill,advance,list,setConfirmation:node=>{confirmation=node}};
}
function infoControls(page){
 const controls=el('div','info-controls');
 function change(open){
  function walk(node){
   if(node.tagName?.toLowerCase()==='details')node.open=open;
   for(const child of node.children??[])walk(child);
  }
  walk(page);
 }
 put(controls,btn('Replier les infos',()=>change(false),'secondary'),btn('Déplier les infos',()=>change(true),'secondary'));
 return controls;
}
function orderText(r,o){
 return o.payer+' · '+o.label+' · '+(o.mode==='cash'?formatMoney(o.price)+' sur l’épargne':amountText(r,o.reserve));
}
function merchandise(x){
 const img=el('div','shop-art'+(x.index>=16?' shop-art-new':''));
 img.setAttribute('aria-hidden','true');
 const local=x.index%16,col=local%4,row=Math.floor(local/4);
 img.style.backgroundPosition=(x.index===13?36.4:col*100/3)+'% '+row*100/3+'%';
 if(x.index===12)img.style.backgroundSize='371% 371%';
 if(x.index===13)img.style.backgroundSize='420% 400%';
 return img;
}
function residentCard(person,year,linkInfo){
 const row=el('div','local-person'),name=el('div');
 put(name,el('strong','',person.name),el('span','muted',person.role+' · '+person.age+' ans'));
 if(linkInfo)name.append(el('span','relation-label',linkInfo));
 put(row,portraitImage(person,year,'contact-face'),name);
 return row;
}
function streetPanel(r){
 const now=streetView(r),panel=fold('La rue au fil des années',true,'street-panel');
 const years=streetYears(r).slice().reverse();
 const control=el('div','street-controls'),display=el('div','street-view');
 const chooseYear=field(control,'Année à observer',select(Array.from({length:now.end-1883},(_,i)=>[String(now.end-i),String(now.end-i)])));
 chooseYear.value=String(now.end);
 const back=btn('Revenir en '+now.end,()=>show(now.end),'secondary');
 if(now.end>1884)control.append(back);
 display.setAttribute('aria-live','polite');put(panel,control,display);
 function show(year){
  const v=streetView(r,year),today=year===v.end,live=today&&!r.ended;
  chooseYear.value=String(year);back.disabled=today;
  const scene=streetPhoto(year,r.region),photo=el('img','street-picture');
  photo.src=scene.src;photo.alt=scene.alt+' · Évocation de '+scene.period;photo.width=384;photo.height=256;
  const image=el('img','street-diagram');
  image.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(streetSVG(v));
  image.alt=(v.city?'Boulevard':'Place du village')+' en '+year+' · '+(v.bus&&!v.occupied?(v.city?'autobus':'autocar'):'carriole')+(v.metro?', métro':'')+(v.auto?', automobile':', bicyclette')+(v.power?', lignes électriques':'');
  image.width=760;image.height=310;
  display.replaceChildren();display.append(photo);
  para(display,(today?'Vue de '+year:'Souvenir de '+year+' · ta partie reste en '+v.end)+' · Évocation fictive, '+scene.period,'muted');
  const technical=fold('Schéma des transports et des réseaux en '+year,false,'street-technical');technical.append(image);display.append(technical);
  title(display,v.since+' · '+v.title,'h3');para(display,v.story);
  const items=el('div','street-items');
  function row(label,detail,view,button){
   const cell=el('div','street-item');cell.append(el('strong','',label));para(cell,detail);
   if(live&&view)cell.append(btn(button,()=>go(view),'secondary'));
   items.append(cell);
  }
  for(const n of v.networks){
   const light=n.id==='power';
   const old=light?'Lampe à pétrole':v.city?'Eau dans la cour':'Eau à la fontaine';
   const info=n.installed?(light?'Lumière électrique':'Robinet dans la cuisine')+' · travaux réalisés en '+n.installed+'.':
    old+'. '+(!n.ready?'Le réseau ne dessert pas encore la maison.':n.planned?'Travaux prévus cette année.':'Raccordement possible · '+amountText(r,n.cost)+'.');
   row(light?'Éclairage':'Eau du foyer',info,n.ready&&!n.installed?'dwelling':null,n.planned?'Revoir les travaux':light?'Voir le projet électrique':'Voir le projet d’eau');
  }
  const modes=[v.city?'À pied':'À pied ou en carriole',v.tram?'tramway':'',v.metro?'métro':'',v.bus?(v.city?'autobus':'autocar'):'',v.auto?'automobile avec chauffeur':'','train'].filter(Boolean);
  row('Se déplacer',modes.join(' · ')+(v.occupied?' · carburant rationné':''),'travel','Comparer les trajets');
  const radio=v.media.radio==='home'?'TSF au foyer.':v.media.radio?'TSF chez un voisin.':'Les nouvelles circulent par la presse et le courrier.';
  row('Garder le contact',(v.media.phone?'Téléphone à la poste. ':'')+radio,'information','Voir les communications');
  display.append(items);
 }
 chooseYear.addEventListener('change',()=>show(Number(chooseYear.value)));show(now.end);
 const timeline=fold('Les changements depuis 1884 · '+years.length);
 for(const [y,t] of years)timeline.append(btn(y+' · '+t,()=>{show(y);jumpTo(panel)},'path-link'));
 para(timeline,'Les dates de raccordement sont celles du lieu fictif de cette partie. Le déploiement des réseaux varie selon les communes. La vue montre la situation au début de chaque année.','muted');
 for(const [name,url] of streetReferences(now)){const line=el('p');link(line,url,name);timeline.append(line)}
 panel.append(timeline);return panel;
}
let localFocus=null;
function districtPage(){
 const r=current();if(!r)return go('home');
 const m=district(r),p=section(districtName(r)),city=r.region==='paris',year=m.year;
 const intro=el('div','house-intro'),desk=el('div','visit-desk');
 put(intro,postcard(postcardFor(year,r.region),'scene-card'),desk);p.append(intro);
 para(desk,(city?'Paris':'Village rural')+' · '+housing(r).sector.address+' · '+year,'kicker');
 para(desk,m.street,'visit-scene');
 const seen=new Set(m.history.map(v=>v.id));
 const known=new Map(relationTargets(r).filter(t=>t.visits).map(t=>[t.id,t]));
 function social(id){localFocus=id;go('relations')}
 title(desk,seen.size+(seen.size===1?' lieu découvert':' lieux découverts')+' en famille','h3');
 function change(id,action){
  if(current()!==r)return;
  try{
   const next=planVisit(r,r.year,r.actorId,id,action);notice='';
   if(save(runs.map(x=>x.id===r.id?next:x),r.id))return go('game');
  }catch(err){notice=err.message}
  render();
 }
 if(!r.ended){
  para(desk,'Une visite facultative par an, gratuite pour le foyer. Elle aura lieu à la fin de l’année. Tu peux la remplacer ou l’annuler.');
  if(m.away)para(desk,'Pendant la mobilisation, tu peux feuilleter les souvenirs. Pour sortir, choisis un autre membre de la famille disponible.');
  else if(r.age<12)para(desk,r.age<6?'Les adultes font la visite avec toi et réalisent les actions à ta place.':'Les adultes t’accompagnent et se chargent des gestes difficiles.','muted');
  if(m.plan)put(desk,el('strong','','Prévu pour '+m.plan.name+' · '+m.plan.place+' · '+m.plan.title),btn('Annuler la visite',()=>change(null),'secondary'));
 }
 if(known.size||localStanding(r)!==50)desk.append(neighbourPanel(r,[...known.values()]));
 if(known.size)desk.append(btn('Mes connaissances du '+(city?'quartier':'village')+' · '+known.size,()=>social(known.keys().next().value),'secondary'));
 if(!r.ended)desk.append(btn('Calendrier des fêtes et marchés',()=>go('leisure')));
 desk.append(btn('Retour à ma vie',()=>go('game'),'secondary'));
 p.append(streetPanel(r));
 if(!r.ended&&!m.away){
  title(p,'Où aller cette année ?','h3');
  const grid=el('div','visit-grid');p.append(grid);
  const items=[];
  for(const [index,o] of m.places.entries()){
   const selected=m.plan?.id===o.id;
   const d=fold(o.title,selected,'visit-place'),head=d.children[0];
   const person=residentAt(r,o.id,year),friend=known.get(person.id);
   head.append(el('span','visit-tag',selected?'Prévu':o.actions.length>2?'3 choix':friend?person.name.split(' ')[0]:seen.has(o.id)?'Déjà visité':'Nº '+String(index+1).padStart(2,'0')));
   d.addEventListener('toggle',()=>{if(d.open)for(const other of items)if(other!==d)other.open=false});
   items.push(d);grid.append(d);
   d.append(residentCard(person,year,friend?affinityLabel(friend.score)+' · '+friend.score+'/100':'Première rencontre'));
   if(person.age===64)para(d,'Dernière année à ce poste. Le souvenir de la visite restera dans le carnet.','muted');
   if(friend){
    const greeting=friend.score>=80?'Ah, vous voilà ! Je vous reconnaîtrais les yeux fermés.':friend.score<20?'Je ne pensais pas vous revoir ici.':friend.score<40?'On s’est déjà croisés, je crois.':person.greeting;
    para(d,'« '+greeting+' »','local-quote');
    para(d,'Dernière visite en '+friend.visits.at(-1).year+'.','muted');
    d.append(btn('Voir ce lien dans Ma vie sociale',()=>social(person.id),'secondary'));
   }else{
    const previous=m.history.findLast(v=>v.id===o.id);
    if(previous){
     const old=residentAt(r,previous.id,previous.year);
     para(d,old.id!==person.id?person.name+' a pris la suite de '+old.name+'.':'Ta famille connaît déjà cette personne.','muted');
    }
   }
   para(d,o.scene,'visit-scene');
   let ref;
   if(o.id==='metro')ref=['Le métro parisien accueille ses premiers voyageurs le 19 juillet 1900.','https://www.ratp.fr/decouvrir/patrimoine/histoire-metro-parisien','RATP'];
   if(o.id==='school')ref=[year<1936?'Depuis 1882, l’instruction est obligatoire de 6 à 13 ans.':'En 1936, la scolarité obligatoire est prolongée jusqu’à 14 ans.','https://archives.paris.fr/offre-culturelle/expositions-virtuelles/faire-lecole-a-paris/lecole-au-quotidien','Archives de Paris'];
   if(o.id==='water')ref=['Au lavoir, le travail du linge donne aussi l’occasion de se retrouver.',careSources[7][1],'Archives du Gard'];
   if(o.id==='bread'&&year>=1940)ref=['En 1940, les mesures de rationnement changent le quotidien des familles.',foodSources[1][1],'Musée de la Résistance'];
   if(ref){const note=el('p','muted',ref[0]+' ');link(note,ref[1],ref[2]);d.append(note)}
   for(const [i,a] of o.actions.entries()){
    if(a.story)para(d,a.story,'muted');
    const chosen=selected&&m.plan.action===i&&m.plan.actorId===r.actorId;
    const b=btn((chosen?'Prévu · ':m.plan?'Remplacer · ':'')+a.title,()=>change(o.id,i),'visit-action');
    b.disabled=chosen;
    b.append(el('span','',Object.entries(a.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'−')+Math.abs(v)).join(' · ')+(person.age===64||year===1945?'':' · Affinité +'+(i===1?10:5))));
    d.append(b);
   }
  }
  para(p,'Si l’énergie manque au moment du départ, la visite est annulée. Les rencontres sont fictives. Les lieux disponibles et les effets sont des choix de jeu.','muted');
 }
 const guide=fold('Comment retrouver un habitant ?');
 para(guide,'Une visite réalisée crée un lien personnel à partir de 30 sur 100. Dès l’année suivante, retrouve cette personne dans Ma vie sociale. À partir de six ans, tu peux y échanger des nouvelles. Chaque membre du foyer noue ses propres liens.');
 para(guide,'Dans le jeu, à 65 ans, la personne quitte son poste et une autre prend la relève. Le carnet garde son nom et son portrait à la date de la visite. Les visages sont partagés entre plusieurs habitants.');
 p.append(guide);
 const log=fold('Carnet de visites · '+m.history.length,r.ended,'visit-log');p.append(log);
 if(!m.history.length)para(log,'Tes premières visites apparaîtront ici après le passage à l’année suivante.');
 for(const v of m.history.slice().reverse()){
  const page=fold(v.year+' · '+v.place+' · '+v.name);
  page.append(residentCard(residentAt(r,v.id,v.year),v.year,'Souvenir de '+v.year));
  para(page,v.scene);para(page,v.title,'house-effect');log.append(page);
 }
}
function wardrobePage(){
 const r=current();if(!r)return go('home');
 const m=wardrobe(r),p=section('La garde-robe familiale');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 para(p,m.year>=1941?'À partir de juillet 1941, les achats de vêtements sont soumis aux coupons. On défait les coutures et on retourne les étoffes pour les faire durer.':m.year===1940?'Les tissus se font rares. On conserve les chutes pour les reprises.':m.year>=1914&&m.year<=1918?'Les arrivages se raréfient. La famille ressort les pelotes et les restes de drap.':m.year<1914?'Un catalogue passe de main en main. Un col neuf change toute l’allure d’une blouse.':'Sur la table, un patron de papier côtoie les boutons récupérés sur une vieille veste.');
 const status=el('div','house-status');p.append(status);
 function change(o){
  if(current()!==r)return;
  try{const n=planClothes(r,r.year,r.actorId,o);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id)}catch(err){notice=err.message}
  render();
 }
 if(!r.ended){
  para(status,'Une action par an pour la famille · '+amountText(r,m.reserve)+' après les autres projets.');
  if(m.plan)status.append(el('strong','','Prévu · '+m.plan.title),btn('Annuler le projet vestimentaire',()=>change(null),'secondary'));
  para(status,'Les adultes s’occupent des plus petits. Les pièces devenues trop petites rejoignent automatiquement la réserve et peuvent être transmises à un cadet.','muted');
 }
 status.append(btn('Retour à ma vie',()=>go('game')),btn('Voir les commerces',()=>go('shops'),'secondary'));
 if(socialRules(r)){
  const reserveBox=el('div','house-status');title(reserveBox,'Réserve familiale · vêtements trop petits','h3');
  if(!m.reserveItems.length)para(reserveBox,'Aucune pièce à transmettre pour le moment.','muted');
  for(const item of m.reserveItems)para(reserveBox,item.name+' · anciennement à '+r.family.find(q=>q.id===item.owner).name+' · en réserve depuis '+item.storedAt);
  p.append(reserveBox);
 }
 const picker=field(p,'Pour qui ?',select(m.people.map(f=>[f.id,f.name+' · '+(m.year-f.birthYear)+' ans'])));
 picker.value=m.plan?.target??r.actorId;
 const inventory=el('div','house-status'),grid=el('div','leisure-grid');p.append(inventory,grid);
 function fill(){
  const id=picker.value;
  inventory.replaceChildren();grid.replaceChildren();
  title(inventory,'Dans l’armoire','h3');
  for(const item of m.items.filter(x=>x.owner===id))para(inventory,item.name+(item.id.startsWith('made-')?' ('+item.id.slice(5)+')':'')+' · '+(item.small?'trop petit':item.worn?'à raccommoder':'bon état'));
  for(const obj of r.objects.filter(x=>x.ownerId===id&&['coat','boots','hat','scarf'].includes(x.purchase?.id)))para(inventory,obj.label+' · achat de '+obj.year);
  for(const o of m.offers.filter(o=>o.target===id)){
   const card=el('article','leisure-item');card.append(merchandise({index:o.art}));
   title(card,o.title,'h3');para(card,o.story);
   para(card,(o.cost?amountText(r,o.cost):'Gratuit')+' · '+Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'house-effect');
   const chosen=m.plan?.id===o.id&&m.plan.target===id&&m.plan.piece===o.piece;
   const b=btn(chosen?'Action prévue':o.blocked?'Fonds insuffisants':m.plan?'Remplacer le projet':'Prévoir cette action',()=>change(o),'secondary');
   b.disabled=chosen||o.blocked;b.setAttribute('aria-label',b.textContent+' · '+o.title+' · '+o.story);card.append(b);grid.append(card);
  }
 }
 picker.addEventListener('change',fill);fill();
 if(m.history.length){
  const log=fold('Carnet vestimentaire · '+m.history.length,true);
  for(const e of m.history.slice().reverse())para(log,e.year+' · '+e.title+' · '+(e.cost?amountText(r,e.cost,e.year):'gratuit'));
  p.append(log);
 }
 const notes=fold('Sources et conventions');
 para(notes,'Illustrations de catalogue reconstituées. Usure, prix et effets sont des règles de jeu. Les pénuries augmentent le coût de la confection. Les coupons ne sont pas décomptés individuellement.');
 link(notes,'https://www.chrd.lyon.fr/musee/collections/cartes-de-vetements-et-coupons-dachat','CHRD de Lyon · Cartes de vêtements et coupons d’achat');
 p.append(notes);
}
let infoFocus=null;
function informationPage(){
 const r=current();if(!r)return go('home');
 const m=information(r),p=section('Information et communication');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 if(m.occupied)para(p,'Sous l’Occupation, la presse et les programmes officiels sont contrôlés. Les informations diffusées peuvent être incomplètes ou trompeuses.','error');
 else if(m.war)para(p,'La guerre entraîne censure et propagande. Les nouvelles imprimées ne donnent pas une vision complète des événements.');
 else if(m.year>=1944)para(p,'La Libération transforme le paysage des journaux et de la radio.');
 else para(p,r.region==='paris'?'Les kiosques, les affiches et les moyens de communication rythment la vie des quartiers.':'Les nouvelles circulent au village par le journal, le facteur et les conversations.');
 const moment=el('article','information-news');
 title(moment,'Les nouvelles de '+m.year,'h3');
 const fact=news[m.year];
 if(fact){title(moment,fact.title,'h4');para(moment,fact.text);link(moment,fact.url,'Source historique');}
 else para(moment,'Les nouvelles du foyer et du voisinage font partie du quotidien. Aucun événement historique particulier n’est retenu dans le jeu pour cette année.','muted');
 p.append(moment);
 if(m.warMail){
  const story=mailPanel(r,r.ended);
  if(story){story.open=true;p.append(story);}
  else para(p,'La correspondance de guerre utilise le récit familial de séparation et de retrouvailles. Cette histoire est proposée seulement quand ses conditions sont réunies.','muted');
  if(!r.ended)para(p,'Le courrier familial des années 1940–1945 est géré par ce récit existant.','muted');
 }
 if(!r.ended){
  const subject=infoFocus?.run===r.id&&infoFocus.year===r.year?infoFocus.id:m.plan?.topic??'give';
  const status=el('div','house-status');status.setAttribute('aria-live','polite');
  title(status,'S’informer ou communiquer','h3');
  if(r.age<6)para(status,'Tu choisis pour ta famille. Les adultes lisent et écrivent pour toi.');
  para(status,'Fonds disponibles · '+amountText(r,m.reserve)+(m.committed?' · '+amountText(r,m.committed)+' prévues pour les dépenses précédentes':''));
  if(m.plan)status.append(el('strong','','Prévu · '+m.plan.title+(m.plan.topicLabel?' · '+m.plan.topicLabel:'')),btn('Annuler la communication',()=>change(null),'secondary'));
  else para(status,'Une action facultative par année, en plus du récit familial et avant les loisirs.','muted');
  if(m.offers.some(o=>o.message)){
   const picker=select(topics.map(x=>[x.id,x.label]));picker.value=subject;
   picker.addEventListener('change',()=>{infoFocus={run:r.id,year:r.year,id:picker.value};render()});
   const label=el('label','','Sujet du message (courrier, télégramme, appel)');label.append(picker);status.append(label);
   para(status,'Les messages ci-dessous sont de courts exemples fictifs, pas des envois réels.','muted');
  }
  status.append(btn('Retour à ma vie',()=>go('game')));p.append(status);
  function change(id){
   if(current()!==r)return;
   try{const n=planInfo(r,r.year,r.actorId,id,subject);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id);}
   catch(err){notice=err.message}render();
  }
  const grid=el('div','leisure-grid');
  function art(card,i){const img=el('div','info-art');img.style.backgroundPosition=(i%3)*50+'% '+Math.floor(i/3)*100+'%';img.setAttribute('aria-hidden','true');card.append(img);}
  for(const o of m.offers){
   const card=el('article','leisure-item info-item');art(card,o.art);title(card,o.title,'h3');para(card,o.story);
   if(o.message)para(card,'Exemple · '+infoMessage(o,subject),'muted');
   para(card,(o.cost?amountText(r,o.cost):'Gratuit')+' · '+Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'house-effect');
   const chosen=m.plan?.id===o.id&&(!o.message||m.plan.topic===subject);
   const b=btn(chosen?'Communication prévue':o.blocked?'Fonds insuffisants':m.plan?'Remplacer par cette action':'Prévoir cette action',()=>change(o.id),'secondary');
   b.disabled=chosen||o.blocked;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',b.textContent+' · '+o.title);card.append(b);grid.append(card);
  }
  if(m.radio){
   const card=el('article','leisure-item info-item');art(card,5);title(card,'Écouter la TSF à la maison','h3');
   para(card,'Le poste familial est déjà acquis. L’écoute à la maison utilise l’activité de loisirs existante, sans créer une seconde dépense.');
   if(leisure(r).plans.some(o=>o.id==='radio'))para(card,'Écoute déjà prévue cette année.','house-effect');
   card.append(btn('Écouter les nouvelles · loisirs',()=>go('leisure'),'secondary'));grid.append(card);
  }else if(m.year>=1930){const card=el('article','leisure-item info-item');art(card,5);title(card,'Un poste de TSF au foyer','h3');para(card,'L’achat d’un poste permet de passer de l’écoute chez un voisin à celle à la maison dès l’année suivante.');card.append(btn('Voir le catalogue des commerces',()=>go('shops'),'secondary'));grid.append(card);}
  p.append(grid);
 }else p.append(btn('Retour à ma vie',()=>go('game')));
 if(m.history.length){const log=fold('Carnet de communication · '+m.history.length,true);for(const o of m.history.slice().reverse()){log.append(el('strong','',o.year+' · '+o.name+' · '+o.title));if(o.date)para(log,o.date,'kicker');para(log,o.story);if(o.example)para(log,o.topicLabel+' · Exemple fictif : '+o.example,'muted');}p.append(log);}
 const timeline=fold('L’information au fil des années',true);
 if(!m.milestones.length)para(timeline,'La presse, le courrier et le télégraphe existent déjà.');
 for(const o of m.milestones.slice().reverse()){timeline.append(el('strong','',o.year+' · '+o.title));const row=el('p');link(row,o.source[1],o.source[0]);timeline.append(row);}p.append(timeline);
 const notes=fold('Sources et conventions');para(notes,'Les messages, les coûts et les seuils locaux sont des conventions de jeu ; les nouvelles documentées sont séparées des scènes fictives. Les contraintes de diffusion et la censure sont décrites historiquement, sans faire d’une source officielle un récit fiable par défaut.');
 for(const [name,url] of infoSources){const row=el('p');link(row,url,name);notes.append(row)}p.append(notes);
}

let travelFocus=null;
function travelPage(){
 const r=current();if(!r)return go('home');
 const m=travel(r),p=section('Mes déplacements');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 if(m.fuel)para(p,'Les réquisitions et la pénurie de carburant limitent les déplacements motorisés. Les trajets à pied ou à vélo redeviennent essentiels.');
 else if(m.war)para(p,'Le conflit perturbe les dessertes et renchérit les déplacements.');
 else para(p,r.region==='paris'?'Les moyens de transport transforment le quotidien des quartiers parisiens.':'Les chemins du village, le bourg et la gare des environs rythment les déplacements.');
 if(!r.ended){
  const purpose=travelFocus?.run===r.id&&travelFocus.year===r.year?travelFocus.id:m.plan?.purpose??'daily';
  const status=el('div','house-status');status.setAttribute('aria-live','polite');
  title(status,'Organiser un déplacement','h3');
  para(status,'Fonds disponibles · '+amountText(r,m.reserve)+(m.committed?' · '+amountText(r,m.committed)+' prévues pour logement, achats, soins et alimentation':''));
  if(m.plan)status.append(el('strong','','Prévu · '+m.plan.title+' · '+m.plan.purposeLabel),btn('Annuler le déplacement',()=>change(null),'secondary'));
  else para(status,'Un trajet représentatif facultatif dans l’année, après les dépenses essentielles et avant les loisirs.','muted');
  const label=el('label','','Motif du déplacement');
  const picker=select(purposes.map(x=>[x.id,x.label]));picker.value=purpose;
  picker.addEventListener('change',()=>{travelFocus={run:r.id,year:r.year,id:picker.value};render()});label.append(picker);status.append(label);
  if(!m.bike){para(status,'La bicyclette familiale devient accessible après son achat au catalogue.','muted');status.append(btn('Voir les commerces',()=>go('shops'),'secondary'));}
  if(r.age<10)para(status,'Pour un jeune enfant, le foyer organise le déplacement accompagné.','muted');
  status.append(btn('Retour à ma vie',()=>go('game')));p.append(status);
  function change(id){
   if(current()!==r)return;
   try{const n=planTravel(r,r.year,r.actorId,id,purpose);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id);}
   catch(err){notice=err.message}render();
  }
  para(p,'Les durées sont des exemples fictifs de trajets locaux ou régionaux, pas des horaires d’époque.','muted');
  const grid=el('div','leisure-grid');
  for(const o of m.offers){
   const card=el('article','leisure-item travel-item');
   const art=el('div','travel-art');art.style.backgroundPosition=(o.art%3)*50+'% '+Math.floor(o.art/3)*50+'%';art.setAttribute('aria-hidden','true');card.append(art);
   title(card,o.title,'h3');para(card,o.story);
   para(card,(o.regional?'Trajet régional':'Trajet local')+' · '+o.duration+' min · '+(o.cost?amountText(r,o.cost):'Gratuit'),'house-effect');
   para(card,Object.entries(travelEffects(o,purpose)).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'muted');
   const chosen=m.plan?.id===o.id&&m.plan.purpose===purpose;
   const b=btn(chosen?'Déplacement prévu':o.blocked?'Fonds insuffisants':m.plan?'Remplacer par ce trajet':'Prévoir ce trajet',()=>change(o.id),'secondary');
   b.disabled=chosen||o.blocked;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',b.textContent+' · '+o.title);card.append(b);grid.append(card);
  }
  p.append(grid);
 }else p.append(btn('Retour à ma vie',()=>go('game')));
 if(m.history.length){const log=fold('Carnet de déplacements · '+m.history.length,true);for(const o of m.history.slice().reverse()){log.append(el('strong','',o.year+' · '+o.name+' · '+o.title));para(log,o.purposeLabel+' · '+o.story)}p.append(log);}
 const timeline=fold('Les transports au fil du temps',true);
 if(!m.milestones.length)para(timeline,'Le train, les voitures hippomobiles et la marche font déjà partie des déplacements.');
 for(const o of m.milestones.slice().reverse()){timeline.append(el('strong','',o.year+' · '+o.title));const source=el('p');link(source,o.source[1],o.source[0]);timeline.append(source);}
 p.append(timeline);
 const notes=fold('Sources et conventions');
 para(notes,'Les trajets, tarifs et durées sont des conventions ludiques. Les modes apparaissent ou disparaissent progressivement selon le lieu et l’époque ; le dernier tramway parisien circule en 1937, mais le jeu retient 1936 comme dernière année entière de disponibilité. La fin de disponibilité du fiacre en 1913 et les seuils de diffusion villageoise sont des conventions de transition. Le village fictif utilise la gare des environs. Une automobile avec chauffeur ne constitue pas un achat de véhicule.');
 for(const [name,url] of travelSources){const row=el('p');link(row,url,name);notes.append(row)}p.append(notes);
}

function autonomyLog(r,open=false){
 const history=autonomy(r).history;if(!history.length)return null;
 const log=fold('Carnet d’autonomie et d’entraide · '+history.length,open,'autonomy-log');
 for(const e of [...history].reverse()){
  const entry=el('article','entry');title(entry,e.year+' · '+e.label,'h3');
  para(entry,e.helper+(e.helperId===e.targetId?'':' → '+e.target)+' · '+e.time+' % du temps');
  const effects=e.after?Object.keys(e.after).map(k=>labels[k]+' +'+(e.after[k]-e.before[k])).join(' · '):'Jauges non renseignées';
  para(entry,effects+(e.helperEnergy?' · Effort du proche −'+(e.helperEnergy.before-e.helperEnergy.after)+' énergie':''),'muted');log.append(entry);
 }
 return log;
}
function autonomyPage(){
 const r=current();if(!r)return go('home');
 const m=autonomy(r),p=section('Autonomie et aide aux proches');
 para(p,m.year+' · Vie quotidienne','kicker');
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'),btn('Hygiène et soins',()=>go('care'),'secondary'));
 const profile=fold('Les aînés de ma famille',true,'autonomy-people');
 para(profile,'À partir de 55 ans dans le jeu, les jauges de santé et d’énergie aident à repérer les situations où une aide peut être utile. L’âge seul n’entraîne aucune perte d’autonomie.','muted');
 if(!m.people.length)para(profile,'Aucun proche d’au moins 55 ans dont l’âge est connu pour le moment.');
 for(const a of m.people){
  const person=r.family.find(x=>x.id===a.id),card=el('article','autonomy-person'),row=el('div','life-stage-head'),words=el('div');
  put(words,el('h3','',a.name+' · '+a.age+' ans'),el('strong','autonomy-level '+a.level,a.label));
  put(row,portraitImage(person,m.year,'bilan-portrait',r.family),words);card.append(row);
  if(a.health!==null){for(const [label,value] of [['Santé',a.health],['Énergie',a.energy]]){
   const line=el('div','house-line'),meter=el('meter');meter.max=100;meter.value=value;meter.setAttribute('aria-label',label);
   put(line,el('span','',label),meter,el('strong','',value+'/100'));card.append(line);
  }}else para(card,'Ce proche a un âge connu, mais pas de jauges personnelles dans la simulation. Une aide peut être prévue sans inventer ses effets chiffrés.','muted');
  profile.append(card);
 }
 p.append(profile);
 if(!r.ended){
  const plan=fold('Prévoir une aide pour cette année',true,'autonomy-plan');
  para(plan,'Une aide pratique par foyer et par année, distincte des soins, des fêtes, des relations et des dons. L’aide mobilise du temps et, sauf réorganisation personnelle, un peu d’énergie. Elle ne débite pas d’argent.');
  const change=(id,h,t)=>{try{if(current()!==r)return;updateFamily(planAutonomy(r,r.year,r.actorId,id,h,t))}catch(e){notice=e.message;render()}};
  if(m.plan){
   para(plan,'Prévu · '+m.plan.helper+' · '+m.plan.label+(m.plan.helperId===m.plan.targetId?'':' · pour '+m.plan.target));
   const cancel=btn('Annuler l’aide',()=>change(null),'secondary');cancel.disabled=r.age<18;plan.append(cancel);
  }
  if(!m.offers.length)para(plan,'Joue un adulte de la famille ou un aîné pour choisir une aide avec un proche adulte disponible.','muted');
  for(const a of m.people){
   const forPerson=m.offers.filter(o=>o.targetId===a.id);if(!forPerson.length)continue;
   const box=el('div','house-status');title(box,'Pour '+a.name,'h3');
   for(const helperId of [...new Set(forPerson.map(o=>o.helperId))]){
    const options=forPerson.filter(o=>o.helperId===helperId),group=fold(options[0].helper+(helperId===a.id?' · pour soi':' · proche aidant'),forPerson.length<=4||m.plan?.helperId===helperId);
    for(const o of options){
     const selected=m.plan?.id===o.id&&m.plan.helperId===o.helperId&&m.plan.targetId===o.targetId;
     const b=btn(o.label,()=>change(o.id,o.helperId,o.targetId),'secondary');
     b.disabled=o.blocked||selected;b.setAttribute('aria-pressed',String(selected));b.append(el('small','',selected?'Aide prévue':o.blocked?'Énergie ou disponibilité insuffisante':o.time+' % du temps'+(o.fatigue?' · −'+o.fatigue+' énergie pour l’aidant':'')));
     group.append(b);para(group,o.story,'muted');
    }
    const helper=r.family.find(x=>x.id===helperId),load=timeUse(r,helper);
    para(group,'Temps disponible actuellement · '+load.free+' % (projets en cours).','muted');box.append(group);
   }
   plan.append(box);
  }
  p.append(plan);
 }
 p.append(btn('Gérer mon foyer et les aides financières',()=>go('household'),'path-link'),btn('Adapter mon rythme de travail',()=>go('life-stages'),'path-link'));
 const log=autonomyLog(r,true);if(log)p.append(log);
 const context=fold('Les secours et les soins à cette époque');
 para(context,m.year<1893?'Les secours dépendent souvent de la famille, des œuvres et des dispositifs locaux.':m.year<1905?'Depuis 1893, l’assistance médicale vise les personnes sans ressources suffisantes.':m.year<1930?'L’assistance médicale et les dispositifs d’aide aux personnes âgées ou sans moyens se développent, sans couverture universelle.':m.year<1945?'Les assurances sociales de 1928–1930 couvrent notamment certains salariés contre la maladie ; l’accès reste inégal.':'Les ordonnances d’octobre 1945 organisent la Sécurité sociale ; les droits ne deviennent pas tous universels instantanément.');
 para(context,'Les actions et seuils sont des conventions ludiques, pas une évaluation médicale ou une estimation des droits individuels.');
 for(const [name,url] of autonomySources){const row=el('p');link(row,url,name);context.append(row)}p.append(context);
}

let careFocus=null;
function carePage(){
 const r=current();if(!r)return go('home');
 const m=care(r),p=section('Hygiène et soins');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 const home=el('div','house-status');
 title(home,'Les conditions de vie','h3');
 para(home,'Eau · '+m.waterLabel);
 para(home,m.water?'Le robinet facilite les gestes d’hygiène du foyer.':'Il faut transporter l’eau et la faire chauffer ; la toilette et la lessive demandent du temps.');
 if(m.war)para(home,'Les pénuries et les transports perturbent le ravitaillement en savon et l’accès aux praticiens.');
 else if(m.year>=1930)para(home,'Les assurances sociales progressent, mais les droits et l’accès effectif ne sont pas identiques pour tous.');
 if(!r.ended)home.append(btn('Voir les équipements du logement',()=>go('dwelling'),'secondary'),btn('Voir le foyer et les enfants',()=>go('household'),'secondary'));
 p.append(home,btn('Autonomie et aide aux proches',()=>go('autonomy'),'path-link'));
 const access=rememberedFold(r,'care-access','Accéder aux soins en '+m.year,true,'care-access');
 para(access,m.access.setting);
 para(access,m.access.assistance);
 para(access,m.access.hospital);
 para(access,m.access.context,'muted');
 p.append(access);
 const recovery=recoveryPanel(r);if(recovery)p.append(recovery);
 if(!r.ended){
  const target=careFocus?.run===r.id&&careFocus.year===r.year&&m.targets.some(x=>x.id===careFocus.id)?careFocus.id:m.plan?.targetId??r.actorId;
  const person=m.targets.find(x=>x.id===target);
  const status=el('div','house-status');status.setAttribute('aria-live','polite');
  title(status,'Prévoir un soin ou un geste d’hygiène','h3');
  para(status,'Fonds disponibles · '+amountText(r,m.reserve)+(m.committed?' · '+amountText(r,m.committed)+' prévues pour logement et achats':''));
  if(m.plan){status.append(el('strong','','Prévu · '+m.plan.name+' · '+m.plan.title),btn('Annuler le soin',()=>change(null),'secondary'));}
  else para(status,'Une action facultative par an, après le logement et les achats, avant l’alimentation et les loisirs.','muted');
  const label=el('label','','Personne concernée');
  const picker=select(m.targets.map(x=>[x.id,x.name+' · '+x.age+' ans']));
  picker.value=target;picker.addEventListener('change',()=>{careFocus={run:r.id,year:r.year,id:picker.value};render()});
  label.append(picker);status.append(label);
  if(person)para(status,person.health===null?'Proche sans jauges individuelles : le soin sera consigné dans le carnet.':'Jauges de jeu · Santé '+person.health+'/100 · Bien-être '+person.wellbeing+'/100','muted');
  status.append(btn('Retour à ma vie',()=>go('game')));p.append(status);
  function change(id){
   if(current()!==r)return;
   try{const n=planCare(r,r.year,r.actorId,id,target);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id);}
   catch(err){notice=err.message}render();
  }
  for(const category of ['Soins de proximité','Hygiène à la maison','Hôpital et accompagnement','Prévention']){
   const offers=m.offers.filter(o=>o.category===category);if(!offers.length)continue;
   const panel=rememberedFold(r,'care-category-'+category,category+' · '+offers.length,category==='Soins de proximité'||offers.some(o=>m.plan?.id===o.id),'care-category');
   const grid=el('div','leisure-grid');
   for(const o of offers){
   const card=el('article','leisure-item care-item');
   if(o.art!==null){const art=el('div','care-art');art.style.backgroundPosition=(o.art%3)*50+'% '+Math.floor(o.art/3)*100+'%';art.setAttribute('aria-hidden','true');card.append(art);}
   title(card,o.title,'h3');para(card,o.story);
   para(card,(o.cost?amountText(r,o.cost):'Gratuit')+' · '+(person?.health===null?'Soin consigné dans le carnet':Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ')),'house-effect');
   if(o.travel&&r.region==='village')para(card,o.id==='doctor-home'?'Le déplacement du médecin est inclus dans le coût fictif.':'Le déplacement vers le praticien est inclus dans le coût fictif.','muted');
   const chosen=m.plan?.id===o.id&&m.plan.targetId===target;
   const b=btn(chosen?'Action prévue':o.blocked?'Fonds insuffisants':m.plan?'Remplacer par cette action':'Prévoir cette action',()=>change(o.id),'secondary');
   b.disabled=chosen||o.blocked;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',b.textContent+' · '+o.title);card.append(b);grid.append(card);
   }
   panel.append(grid);p.append(panel);
  }
 }else p.append(btn('Retour à ma vie',()=>go('game')));
 if(m.history.length){const log=fold('Carnet de soins · '+m.history.length,true);for(const o of m.history.slice().reverse()){log.append(el('strong','',o.year+' · '+o.name+' · '+o.title));if(o.date)para(log,o.date,'kicker');para(log,o.story)}p.append(log);}
 const timeline=fold('Les progrès de la santé publique',true);
 if(!m.milestones.length)para(timeline,'Les prochaines découvertes apparaîtront au fil des années.');
 for(const o of m.milestones.slice().reverse()){timeline.append(el('strong','',o.year+' · '+o.title));para(timeline,o.story);const source=el('p');link(source,o.source[1],o.source[0]);timeline.append(source);}
 p.append(timeline);
 const notes=fold('Sources et conventions');
 para(notes,'Les scènes et les jauges sont fictives. Les dates d’accès aux établissements et les tarifs de jeu illustrent une évolution progressive ; ils ne représentent pas les tarifs historiques, le droit individuel aux soins ou un pronostic. Aucune pratique ou prescription médicale n’est proposée.');
 for(const [name,url] of careSources){const row=el('p');link(row,url,name);notes.append(row)}p.append(notes);
}

let selectedSeason=0;
function goSeason(season){const i=['Hiver','Printemps','Été','Automne'].indexOf(season);if(i>=0)selectedSeason=i;go('seasons')}
function seasonsPage(){
 const r=current();if(!r||r.ended)return go('game');
 const m=seasons(r,annualPlan(r).budget?.bills),p=section('Mon année au fil des saisons');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'));
 const progress=el('div','season-plan-summary');title(progress,m.plans.length+'/4 activités prévues','h3');para(progress,'Une activité facultative par saison · '+amountText(r,m.plannedCost)+' prévus. Les choix sont indépendants et modifiables avant la décision annuelle.','muted');
 m.rows.forEach((row,i)=>{const b=btn(row.name,()=>{selectedSeason=i;render()},'secondary');b.setAttribute('aria-pressed',String(i===selectedSeason));b.append(el('small','',row.plan?(row.plan.recoveryBlocked?'À revoir · ':'')+row.plan.title:'À choisir'));progress.append(b)});p.append(progress);
 const budget=rememberedFold(r,'season-budget','Logement et repas · '+formatMoney(m.annual)+' par an',false,'season-budget');if(fuelStock(r))para(budget,'Le lot de combustible déjà acheté est déduit des charges affichées.','muted');
 para(budget,m.active?'Répartition indicative du budget annuel existant.':'Caisse commune inactive. Estimation indicative uniquement.');
 para(budget,'Les dépenses de chauffage sont comprises dans le logement. École et imprévus, hors de ce tableau · '+formatMoney(m.other)+'.','muted');
 const bars=el('div','season-bars');
 for(const row of m.rows){
  const line=el('div','season-bar-row'),label=el('div','season-bar-label');
  put(label,el('span','',row.name),el('strong','',formatMoney(row.total)));
  const track=el('div','season-bar-track');
  for(const [key,val] of [['rent',row.rent],['heat',row.heat],['food',row.food]]){
   const part=el('span','season-'+key);part.style.width=(m.annual?val/Math.max(...m.rows.map(x=>x.total))*100:0)+'%';track.append(part);
  }
  track.setAttribute('aria-hidden','true');put(line,label,track);bars.append(line);
 }
 budget.append(bars);para(budget,'Logement (brun) · chauffage (ocre) · repas (vert)','muted');
 const row=m.rows[selectedSeason],card=el('article','season-card season-'+selectedSeason);
 title(card,row.name,'h3');para(card,row.months,'kicker');para(card,row.scene);
 const recovering=recoveryStatus(r);if(recovering?.seasons.includes(row.name)){para(card,'Convalescence · privilégier une activité calme.','house-effect');card.append(btn('Revoir la convalescence',()=>go('care'),'secondary'));}
 para(card,'À table · '+row.menu.noon,'house-effect');
 const charges=el('dl','house-features');
 for(const [key,val] of [['Logement hors chauffage',row.rent],['Chauffage',row.heat],['Repas',row.food],['Total estimé',row.total]])put(charges,el('dt','',key),el('dd','',formatMoney(val)));
 const details=fold('Détail des dépenses de la saison',false);details.append(charges);card.append(details);
 p.append(card);
 const activities=fold('Activités de la saison',true,'season-activities');
 if(r.lifeFrom!==undefined)para(activities,'Propositions renouvelées chaque année ; effets indicatifs selon tes jauges et les activités récentes.','muted');
 para(activities,row.plan?'Prévu pour '+row.name.toLowerCase()+' · '+row.plan.title:'Une activité de loisirs facultative pour cette saison.');
 function change(id){
  if(current()!==r)return;
  try{const n=planLeisure(r,r.year,r.actorId,id,row.name);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id)}catch(err){notice=err.message}render();
 }
 if(row.plan)activities.append(btn('Annuler le loisir prévu',()=>change(null),'secondary'));
 for(const o of row.activities){
  const item=el('article','season-activity');title(item,o.title,'h4');para(item,o.story);
  para(item,(o.date?o.date+' · ':'')+(o.cost?amountText(r,o.cost):'Gratuit')+' · '+Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'muted');
  const chosen=row.plan?.id===o.id&&row.plan.actorId===r.actorId;
  const b=btn(o.recoveryBlocked?'À reporter · convalescence':chosen?'Activité prévue':o.blocked?'Fonds insuffisants':row.plan?'Remplacer le loisir de la saison':'Prévoir cette activité',()=>change(o.id),'secondary');
  b.disabled=chosen||o.blocked;b.setAttribute('aria-label',b.textContent+' · '+o.title);b.setAttribute('aria-pressed',String(chosen));item.append(b);activities.append(item);
 }
 p.append(activities);
 const onward=el('div','season-onward');
 if(selectedSeason<3)onward.append(btn('Préparer '+['Hiver','le printemps','l’été','l’automne'][selectedSeason+1],()=>{selectedSeason++;render();window.scrollTo(0,0)},'secondary'));
 onward.append(btn('Retour à mon année',()=>go('game'),'path-link'));p.append(onward);
 const extra=fold('Autres activités et préparatifs',false,'season-extras');extra.append(btn(row.action[1],()=>go(row.action[0]),'path-link'));
 if(selectedSeason===0)extra.append(btn('Préparer les habits chauds',()=>go('clothes'),'secondary'),btn('Noël et étrennes en famille',()=>go('family-events'),'secondary'));
 if(selectedSeason===3)extra.append(btn('Faire les provisions',()=>go('food'),'secondary'));
 p.append(extra,budget);
 const notes=fold('Sources et conventions');
 para(notes,'Scènes fictives. Les parts saisonnières sont des hypothèses de jeu, sans séries historiques par mois. Le total annuel reste identique ; aucun nouveau débit de chauffage ou de repas.');
 for(const [name,url] of seasonSources){const line=el('p');link(line,url,name);notes.append(line)}p.append(notes);
}

function foodPage(){
 const r=current();if(!r)return go('home');
 const m=food(r),p=section('À table !');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 const ration=m.ration==='first'?'1917–1918 · Les restrictions et les cartes de pain marquent la vie quotidienne.':m.ration==='second'?'Le rationnement et les difficultés de ravitaillement se prolongent jusque dans l’après-Libération. Les coupons ne remplacent pas le paiement.':m.war?'La guerre perturbe les approvisionnements.':'Le marché, les récoltes et les ressources de la famille rythment les repas.';
 para(p,ration);
 const b=el('div','house-status');
 title(b,'Budget alimentaire du foyer','h3');
 para(b,'Estimation annuelle (composition actuelle) · '+formatMoney(m.budget.total)+' pour '+m.count+' personne(s) comptabilisée(s).');
 if(m.budget.childSaving)para(b,'Tarif enfant avant 14 ans · réduction totale de '+formatMoney(m.budget.childSaving)+' déjà incluse.');
 if(m.budget.gardenSaving)para(b,'Économie liée aux aménagements du foyer · '+formatMoney(m.budget.gardenSaving));
 if(m.budget.pantrySaving)para(b,'Provisions de l’année précédente · économie '+formatMoney(m.budget.pantrySaving));
 para(b,monetary(r)?'Les repas courants et les préparations sont réglés par la caisse familiale. Les préparations restent facultatives.':'Cette estimation reprend le budget du foyer, si celui-ci est activé. Les préparations ci-dessous utilisent les réserves, distinctes de ce budget.','muted');
 const home=btn('Voir le budget du foyer',()=>go('household'),'secondary');b.append(home);
 if(!r.ended)b.append(btn('Mon logement · cuisine et extérieur',()=>go('dwelling'),'secondary'));
 p.append(b);
 const menu=fold('Une table au fil des saisons',true);
 para(menu,'Exemples de repas des adultes du foyer, inspirés de l’époque ; ils ne sont ni obligatoires ni des rations exactes.','muted');
 para(menu,'Au matin · '+m.breakfast);
 const list=el('div','food-menus');
 for(const o of m.examples){
  const card=el('article','food-menu');title(card,o.season,'h3');para(card,'Midi · '+o.noon);para(card,'Soir · '+o.evening);list.append(card);
 }
 menu.append(list);p.append(menu);
 const status=el('div','house-status');status.setAttribute('aria-live','polite');
 function change(id){
  if(current()!==r)return;
  try{const n=planFood(r,r.year,r.actorId,id);notice='';save(runs.map(x=>x.id===r.id?n:x),r.id);}
  catch(err){notice=err.message}render();
 }
 if(!r.ended){
  title(status,'Préparer cette année','h3');
  para(status,'Fonds disponibles · '+amountText(r,m.reserve)+(m.committed?' · '+amountText(r,m.committed)+' prévues pour logement, achats et soins':''));
  if(m.plan){status.append(el('strong','','Préparation prévue · '+m.plan.title),btn('Annuler la préparation',()=>change(null),'secondary'));}
  else para(status,'Une préparation facultative par an. Les dépenses passent après logement, achats et soins, avant les loisirs.','muted');
 }
 status.append(btn('Retour à ma vie',()=>go('game')));p.append(status);
 if(!r.ended){
  const grid=el('div','leisure-grid');
  for(const o of m.offers){
   const card=el('article','leisure-item food-item');
   const art=el('div','food-art');art.style.backgroundPosition=(o.art%3)*50+'% '+Math.floor(o.art/3)*100+'%';art.setAttribute('aria-hidden','true');card.append(art);
   title(card,o.title,'h3');para(card,o.story);
   para(card,(o.cost?amountText(r,o.cost):'Gratuit')+' · '+Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'house-effect');
   if(o.stock)para(card,'Économie sur le budget alimentaire de l’année suivante : '+formatMoney(priceAt(r,10,r.year+1))+' si le budget est actif.','muted');
   const chosen=m.plan?.id===o.id;
   const button=btn(chosen?'Préparation prévue':o.blocked?'Fonds insuffisants':m.plan?'Remplacer par cette préparation':'Prévoir cette préparation',()=>change(o.id),'secondary');
   button.disabled=chosen||o.blocked;button.setAttribute('aria-pressed',String(chosen));button.setAttribute('aria-label',button.textContent+' · '+o.title);card.append(button);grid.append(card);
  }
  p.append(grid);
 }
 if(m.history.length){const log=fold('Carnet de table · '+m.history.length,true);for(const o of m.history.slice().reverse()){log.append(el('strong','',o.year+' · '+o.title));para(log,o.story)}p.append(log);}
 const notes=fold('Sources et conventions');para(notes,'Les menus illustrent des possibilités, pas des pratiques universelles. Les montants en francs sont simulés. Aucun procédé de conservation ni ration alimentaire réelle n’est prescrit.');
 for(const [name,url] of foodSources){const row=el('p');link(row,url,name);notes.append(row)}p.append(notes);
}

function lifeStagesLog(r,open=false){
 const h=r.lifeStages;if(!h)return null;
 const names=id=>r.family.find(p=>p.id===id).name,entries=[];
 for(const e of h.work)entries.push({year:e.year,title:names(e.actorId)+' · '+workLabels[e.mode],detail:e.mode==='retired'?'Fin du salaire du métier, sans pension automatique.':e.mode==='reduced'?'50 % du salaire du métier.':'Rythme et salaire habituels du métier.'});
 for(const e of h.moves)entries.push({year:e.year,title:names(e.actorId)+' · '+residenceLabels[e.to],detail:'Résidence précédente : '+residenceLabels[e.from]});
 for(const e of h.transfers){const v=transmissionText(r,e);entries.push({year:e.year,title:v.title,detail:v.from+' → '+v.to+' · '+(v.amount!==null?formatMoney(v.amount):'+'+v.gain+' '+(e.kind==='skill'?'savoir-faire':'instruction')+' · −3 énergie')});}
 if(!entries.length)return null;
 const panel=fold('Étapes et transmissions enregistrées · '+entries.length,open,'life-stage-log');
 for(const e of entries.sort((a,b)=>b.year-a.year)){const item=el('article','entry');title(item,e.year+' · '+e.title,'h3');para(item,e.detail,'muted');panel.append(item)}return panel;
}
function lifeStagesPage(){
 const r=current();if(!r)return go('home');
 const m=stages(r),f=m.person,p=section('Les étapes de ma vie');
 const hero=el('div','life-stage-head'),words=el('div');
 put(words,el('div','kicker',m.year+' · '+m.age+' ans'),el('h3','',m.band),el('p','muted',f.name+' · '+jobSummary(r,f)));
 put(hero,portraitImage(f,m.year,'bilan-portrait',r.family),words);p.append(hero);
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'),btn('Carnet de famille',()=>go('family'),'secondary'));
 const steps=fold('Les grandes étapes',true,'life-stage-steps');
 para(steps,'Les étapes effectivement vécues sont distinctes des simples repères d’âge et des choix encore possibles.','muted');
 const shortcut={
  'Âge de l’instruction':['Mes études','jobs'],'Fin de l’obligation scolaire (repère)':['Mon parcours scolaire','jobs'],
  'Formation professionnelle':['Mes formations','jobs'],'Premier métier qualifié':['Mes métiers','jobs'],
  'Départ du foyer':['Mon foyer et mes parents','household'],'Mariage et enfants':['Famille et relations','family']
 };
 for(const step of m.steps){
  const row=el('article','life-stage-step '+step.status),body=el('div'),yearLabel=el('span','stage-year',step.year===null?'—':String(step.year));
  const tag={known:'Enregistré',age:'Âge atteint',future:'À venir',optional:'Facultatif'}[step.status];
  put(body,el('strong','',step.title),el('span','muted stage-label',tag+' · '+step.detail));
  if(!r.ended&&shortcut[step.title]&&!(step.title==='Départ du foyer'&&f.role!=='Enfant')){const [label,target]=shortcut[step.title];body.append(btn(label,()=>go(target),'secondary'))}
  put(row,yearLabel,body);steps.append(row);
 }
 p.append(steps);
 const pace=fold('Vers le retrait du travail',m.age>=55,'life-pace');
 para(pace,'Dans cette période, l’accès à une pension dépend notamment du métier, des cotisations et du régime. Le jeu ne connaît pas ces droits individuels : réduire ou cesser de travailler n’attribue aucune pension automatique.','muted');
 if(!r.ended){
  const choices=paceOptions(r),career=careerStatus(r);
  if(choices.length){
   para(pace,'Revenu du métier prévu · '+formatMoney(career.pay)+' / an. Épargne personnelle · '+formatMoney(f.cash)+'.');
   para(pace,'Choix modifiable cette année et conservé ensuite. À 55 ans, rythme réduit à 50 % du salaire et du temps de métier. À 60 ans, retrait facultatif avec possibilité de reprendre plus tard.','muted');
   for(const o of choices){
    const b=btn(o.label,()=>{try{if(current()!==r)return;updateFamily(setWorkMode(r,r.year,r.actorId,o.mode))}catch(e){notice=e.message;render()}},'secondary');
    b.disabled=o.selected||o.blocked;b.setAttribute('aria-pressed',String(o.selected));
    b.append(el('small','',o.blocked?'Événement professionnel déjà choisi cette année':o.selected?'Rythme actuel · '+o.percent+' % du salaire':o.percent+' % du salaire du métier'));
    pace.append(b);
   }
   if(career.mode==='retired')para(pace,'Les appoints rémunérés et nouveaux événements professionnels ne sont plus proposés. Les qualifications sont conservées.','muted');
   pace.append(btn('Voir le budget et mes charges',()=>go('household'),'path-link'));
  }else para(pace,m.age<55?'Disponible à partir de 55 ans, si un métier qualifié est exercé.':'Un métier qualifié, hors formation ou mobilisation, est nécessaire pour modifier ton rythme.','muted');
 }
 p.append(pace,btn('Autonomie et aide aux proches',()=>go('autonomy'),'path-link'));
 const t=fold('Transmission entre générations',m.age>=21,'life-transmission');
 para(t,'Un don d’épargne ou une transmission de connaissances à un enfant ou petit-enfant de 21 ans ou plus par foyer et par année. Ces choix sont distincts de l’accompagnement scolaire et des relations.');
 if(r.lifeStages?.transfers.some(e=>e.year===r.year))para(t,'Transmission déjà enregistrée cette année.','muted');
 else if(!r.ended){
  const targets=transmissionOptions(r);
  if(!targets.length)para(t,'Aucun descendant adulte éligible pour le moment.','muted');
  for(const a of targets){
   const item=el('article','family-occasion');title(item,a.name,'h3');
   para(item,'Épargne personnelle du destinataire · '+formatMoney(r.family.find(q=>q.id===a.targetId).cash)+'.','muted');
   const grants=el('div','house-options');
   for(const o of a.options){
    const b=btn(o.kind==='grant'?formatMoney(o.amount)+' · Aide à l’installation':o.label,()=>{
     try{if(current()!==r)return;updateFamily(transmit(r,r.year,r.actorId,a.targetId,o.kind,o.value))}catch(e){notice=e.message;render()}
    },'secondary');
    b.disabled=o.blocked;b.setAttribute('aria-label',b.textContent+' · '+a.name);
    b.append(el('small','',o.kind==='grant'?(o.blocked?'Montant indisponible':'Pris sur mon épargne personnelle'):(o.gain?'+'+o.gain+' '+labels[o.key]:'Aucun savoir supplémentaire à transmettre')+' · −3 énergie'));
    grants.append(b);
   }
   item.append(grants);t.append(item);
  }
 }
 t.append(btn('Transmettre des objets et souvenirs',()=>go('family'),'path-link'),btn('Aider les parents ou gérer le départ des enfants',()=>go('children'),'path-link'));
 if(f.role==='Enfant')t.append(btn('Mon logement et mes parents',()=>go('household'),'secondary'));
 p.append(t,btn('Patrimoine, héritage et succession',()=>go('estate'),'path-link'));
 const archive=lifeStagesLog(r,true);if(archive)p.append(archive);
 const notes=fold('Repères historiques et conventions');
 para(notes,'La scolarité obligatoire est prolongée en 1936. La majorité civile reste à 21 ans durant cette période ; le départ du foyer dès 18 ans est une convention de jeu. Les conditions de retraite historiques varient, et la réduction d’activité proposée ici est une simplification. Les dons sont des transferts fictifs d’épargne, sans simulation du droit fiscal ou successoral.');
 for(const [text,url] of lifeSources){const row=el('p');link(row,url,text);notes.append(row)}p.append(notes);
}
function familyEventsLog(r,open=false){
 const history=familyEvents(r).history;if(!history.length)return null;
 const log=fold('Souvenirs de famille · '+history.length,open,'family-event-log');
 for(const e of [...history].reverse()){
  const entry=el('article','entry');
  title(entry,e.year+' · '+e.title,'h3');para(entry,e.actor+' · '+e.label+' · '+(e.cost?amountText(r,e.cost,e.year):'Gratuit'),'muted');para(entry,e.story);log.append(entry);
 }
 return log;
}
function familyEventsPage(){
 const r=current();if(!r)return go('home');
 const m=familyEvents(r),p=section('Fêtes et événements familiaux');
 para(p,m.year+' · '+r.name,'kicker');
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'),btn('Carnet de famille',()=>go('family'),'secondary'));
 const art=(m.year>=1940?postcardFor(m.year,r.region):postcards.filter(c=>c.region==='famille'&&c.year<=m.year).sort((a,b)=>a.year-b.year).at(-1))??postcardFor(m.year,r.region);
 if(art)p.append(postcard(art,'family-event-photo'));
 const status=el('div','house-status');
 if(r.ended)para(status,'Le chapitre est terminé. Les souvenirs restent consultables.');
 else{
  para(status,'Une occasion facultative par foyer et par année, en plus des loisirs et des relations. La fête est réalisée à la validation de l’année, après les autres dépenses.');
  para(status,(monetary(r)?'Caisse disponible':'Réserves disponibles')+' avant les charges · '+cashText(r)+' · Les coûts sont simulés.','muted');
  if(m.scarce)para(status,'Guerre ou restrictions de ravitaillement : les grandes réceptions sont retirées des choix. Les petites attentions restent possibles, sans garantie de provisions.','muted');
  if(m.plan){title(status,'Prévu · '+m.plan.title,'h3');para(status,m.plan.label+' · '+(m.plan.cost?amountText(r,m.plan.cost):'Gratuit'));status.append(btn('Annuler l’événement prévu',()=>change(null),'secondary'))}
 }
 p.append(status);
 function change(kind,target=null,choice=null){
  if(current()!==r)return;
  try{const n=planFamilyEvent(r,r.year,r.actorId,kind,target,choice);updateFamily(n)}catch(err){notice=err.message;render()}
 }
 if(!r.ended){
  const groups=[['Événements de la vie',m.offers.filter(o=>!['newyear','christmas','birthday'].includes(o.kind))],['Anniversaires',m.offers.filter(o=>o.kind==='birthday')],['Traditions de l’année',m.offers.filter(o=>['newyear','christmas'].includes(o.kind))]];
  for(const [heading,events] of groups){
   if(!events.length)continue;
   const panel=fold(heading+' · '+events.length,true,'family-occasion-group');
   for(const e of events){
    const card=el('article','family-occasion'),head=el('div','relation-heading');
    const target=r.family.find(q=>q.id===e.targetId);if(target)head.append(portraitImage(target,r.year,'contact-face',r.family));
    const words=el('div');title(words,e.title,'h3');para(words,e.date,'kicker');head.append(words);card.append(head);
    para(card,e.description);
    for(const o of e.options){
     const chosen=m.plan?.kind===e.kind&&m.plan.targetId===e.targetId&&m.plan.optionId===o.id;
     const b=btn(chosen?'Prévu · '+o.label:o.label,()=>change(e.kind,e.targetId,o.id),'secondary');
     b.disabled=chosen||o.blocked;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',o.label+' · '+e.title);
     b.append(el('small','', (o.cost?amountText(r,o.cost):'Gratuit')+' · '+Object.entries(o.delta).filter(([,v])=>v).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ')+(o.blocked?' · Fonds insuffisants':'')));
     card.append(b);
    }
    panel.append(card);
   }
   p.append(panel);
  }
 }
 const log=familyEventsLog(r,true);if(log)p.append(log);
 const notes=fold('Repères historiques et choix du jeu');
 para(notes,'Les dates précises de naissance ne sont pas connues. Les anniversaires sont donc proposés à l’année. Les naissances et mariages restent dans l’arbre même sans célébration. Le baptême et les fêtes religieuses restent facultatifs, sans présumer des croyances du foyer. Les récits, les effets et les prix sont des conventions de simulation.');
 for(const [t,url] of familySources){const line=el('p');link(line,url,t);notes.append(line)}p.append(notes);
}
function leisurePage(){
 const r=current();if(!r)return go('home');
 const m=leisure(r),p=section('Mes loisirs et mes vacances');
 para(p,m.year+' · '+(r.region==='paris'?'Paris':'Village rural'),'kicker');
 if(m.year===1914||m.year===1939)para(p,'La guerre bouleverse les habitudes du foyer au fil de l’année. Les sorties suivent un calendrier simplifié.');
 else if(m.war)para(p,'Les restrictions du temps de guerre limitent les fêtes et les sorties. Les moments partagés à la maison prennent leur place.');
 else if(m.year>=1936)para(p,'Les réformes de 1936 ouvrent de nouvelles perspectives de congés pour les salariés concernés.');
 else para(p,'Le dimanche, une fête ou quelques jours libres changent le rythme de la maison.');
 const status=el('div','house-status');
 status.setAttribute('aria-live','polite');
 para(status,'Fonds disponibles pour les loisirs · '+amountText(r,m.reserve)+(m.committed?' · '+amountText(r,m.committed)+' prévues pour logement, achats, soins, alimentation, déplacements et communication':''));
 function change(id,season){
  if(current()!==r)return;
  try{
   const n=planLeisure(r,r.year,r.actorId,id,season);notice='';
   save(runs.map(x=>x.id===r.id?n:x),r.id);
  }catch(err){notice=err.message}render();
 }
 if(!r.ended){
  title(status,m.plans.length+'/4 activités prévues','h3');
  if(r.lifeFrom!==undefined)para(status,'Les propositions se renouvellent selon ton âge, les années et tes dernières activités. Les gains affichés sont indicatifs : ils diminuent avec la répétition et lorsque tes jauges sont déjà élevées.','muted');
  para(status,'Une activité facultative par saison. Total prévu · '+amountText(r,m.plannedCost)+' · Fonds non engagés · '+amountText(r,m.remaining)+'.');
  for(const plan of m.plans){
   const line=el('div','plan-row');put(line,el('strong','',plan.season+' · '+plan.title+' · '+plan.name),btn('Annuler le loisir · '+plan.season,()=>change(null,plan.season),'secondary'));status.append(line);
  }
  status.append(btn('Mon année au fil des saisons',()=>go('seasons'),'path-link'));
 }
 status.append(btn('Retour à ma vie',()=>go('game')));p.append(status);
 if(!r.ended){
  function art(o){const img=el('div','leisure-art');img.style.backgroundPosition=(o.art%3)*50+'% '+Math.floor(o.art/3)*100+'%';img.setAttribute('aria-hidden','true');return img}
  const heading='Fêtes et marchés de '+m.year;
  const groups=[[heading,m.calendar],...['Printemps','Été','Automne','Hiver'].map(season=>[season,m.offers.filter(o=>!o.date&&o.season===season)])];
  for(const [sectionName,list] of groups){
   if(!list.length)continue;
   const calendar=sectionName===heading;
   const panel=fold(sectionName+' · '+list.length,true,calendar?'festival-calendar':'leisure-season');
   if(calendar)para(panel,'Choisis au maximum une activité dans chaque saison, qu’elle provienne du calendrier ou des autres loisirs. Se promener au marché ici ne remplace pas les achats du foyer. Les mois des traditions locales sont indicatifs.','muted');
   const row=el('div',calendar?'festival-list':'leisure-grid');
   for(const o of list){
    const card=el('article','leisure-item');
    if(calendar){
     const ribbon=el('div','festival-date');
     ribbon.append(el('strong','',o.date),el('span','',o.source?'Repère historique':'Vie locale'));
     if(o.art!==null)ribbon.append(art(o));
     card.append(ribbon);
    }else if(o.art!==null)card.append(art(o));
    title(card,o.title,'h3');para(card,o.story);
    if(o.id==='montmartre'&&m.year===1934)para(card,'Pour cette première fête, des vignerons d’autres régions ont offert des grappes à Montmartre.','muted');
    if(o.source){const line=el('p','muted');link(line,o.source[1],o.source[0]);card.append(line)}
    if(o.id==='leave')para(card,'En 1936, la durée dépend du temps passé chez le même employeur. Le jeu simplifie cette condition en vérifiant le revenu professionnel de l’année.','muted');
    para(card,(o.cost?amountText(r,o.cost)+' · reste '+amountText(r,Math.max(0,o.room-o.cost)):'Gratuit')+' · '+Object.entries(o.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · '),'house-effect');
    const plan=m.plans.find(p=>p.season===o.season),chosen=plan?.id===o.id&&plan.actorId===r.actorId;
    const b=btn(o.recoveryBlocked?'À reporter · convalescence':chosen?'Activité prévue':o.blocked?'Fonds insuffisants':plan?'Remplacer par cette activité':'Prévoir cette activité',()=>change(o.id,o.season),'secondary');
    b.disabled=chosen||o.blocked;b.setAttribute('aria-pressed',String(chosen));b.setAttribute('aria-label',b.textContent+' · '+o.title);
    card.append(b);row.append(card);
   }
   panel.append(row);p.append(panel);
  }
 }
 if(m.history.length){
  const log=fold('Souvenirs de loisirs · '+m.history.length,true);
  for(const o of m.history.slice().reverse()){log.append(el('strong','',o.year+' · '+o.name+' · '+o.title));if(o.date)para(log,o.date,'kicker');para(log,o.story)}
  p.append(log);
 }
 const notes=fold('Repères historiques et règles');
 para(notes,'Les sources liées aux événements documentent le contexte historique. Les scènes familiales, les coûts et les effets sont fictifs. Les congés payés sont proposés à partir de 1936 si le personnage exerce un métier rémunéré, sans simuler précisément les contrats de travail. Les sorties de guerre sont volontairement limitées. Les objets déjà acquis débloquent la bicyclette et la TSF.');
 for(const [name,url] of leisureSources){const row=el('p');link(row,url,name);notes.append(row)}
 p.append(notes);
}
function shops(){
 const r=current();if(!r)return go('home');
 const m=market(r),p=section(r.ended?'Carnet des achats':'Les commerces'),summary=el('div','shop-summary');
 const rural=r.region==='village';
 put(summary,el('div','kicker',(rural?'Au bourg':'Paris')+' · '+m.year),el('h3','',r.name));
 para(summary,rural?'À la sortie du marché, on consulte aussi le catalogue de vente par correspondance.':'Dans la rue commerçante, les vitrines des grands magasins côtoient les petites boutiques.');
 if(!r.ended)para(summary,shopPeriod(m.year));
 para(summary,'Épargne personnelle · '+formatMoney(m.cash)+'   /   '+(monetary(r)?'Caisse familiale · ':'Réserves du foyer · ')+cashText(r));
 if(m.prior)para(summary,'Projet de logement prioritaire · '+m.prior+' points. Il reste '+m.available+' points pour les achats.','muted');
 if(m.salary)para(summary,'Métier principal · '+formatMoney(m.salary)+' par an. Les semaines indiquées comparent le prix à ce revenu avant dépenses.','muted');
 else if(!r.ended)para(summary,'Sans salaire principal cette année, tu peux comparer les prix à ton épargne et aux fonds communs.','muted');
 p.append(summary,economyPanel(r),moneyPanel(r));
 const order=el('div','shop-order');order.setAttribute('aria-live','polite');p.append(order);
 const grid=el('div','shop-grid');
 function change(id,mode){
  if(current()!==r)return;
  try{
   const n=planOrder(r,r.year,r.actorId,id,mode);
   notice='';
   save(runs.map(x=>x.id===r.id?n:x),r.id);
  }catch(err){notice=err.message}
  render();
  const status=main.querySelector?.('.shop-order');if(status)jumpTo(status);
 }
 if(m.order){
  order.append(el('strong','','Commande prévue · '+orderText(r,m.order)));
  para(order,'Le règlement aura lieu après les autres dépenses. Si les fonds ne suffisent plus, la commande sera annulée sans débit.');
  order.append(btn('Annuler la commande',()=>change(null),'secondary'));
 }else if(!r.ended)para(order,'Un achat facultatif par an pour la famille. Choisis l’épargne ou les fonds communs. Tu peux modifier la commande avant de confirmer l’année.');
 order.append(btn('Retour à ma vie',()=>go('game')));
 const receipts=r.objects.filter(o=>o.purchase);
 if(receipts.length){
  const log=fold('Carnet des achats · '+receipts.length,r.ended);
  for(const o of receipts.slice().reverse()){
   const x=m.stock.find(t=>t.id===o.purchase.id),row=el('div','shop-receipt'),info=el('div');
   const paid=o.purchase.mode==='cash'||monetary(r)&&o.year>=r.treasury.from?formatMoney(o.purchase.cost):o.purchase.cost+' points de réserves';
   info.append(el('strong','',o.year+' · '+o.label+' · '+paid));
   para(info,'Achat de '+r.family.find(t=>t.id===o.originId).name+' · Conservé par '+x.owner,'muted');
   put(row,merchandise(x),info);log.append(row);
  }
  log.append(btn('Voir les souvenirs et les transmettre',()=>go('family'),'secondary'));p.append(log);
 }
 if(!r.ended){
  const filters=el('div','shop-filter');
  const stores=[...new Set(m.stock.map(x=>x.shop))];
  const categories=[...new Set(m.stock.map(x=>x.category))];
  const store=field(filters,'Commerce',select([['all','Tous les commerces'],...stores.map(t=>[t,t])]));
  const category=field(filters,'Catégorie',select([['all','Toutes les catégories'],...categories.map(t=>[t,t])]));
  const funds=field(filters,'Afficher',select([['all','Tout le catalogue'],['recent','Nouveautés des 5 dernières années'],['owned','Déjà acquis'],['either','À ma portée'],['cash','Avec mon épargne'],['reserve',monetary(r)?'Avec la caisse familiale':'Avec les réserves']]));
  const count=el('p','muted');count.setAttribute('aria-live','polite');
  put(p,filters,count,grid);
  function display(){
   grid.replaceChildren();
   const filtered=m.stock.filter(x=>(store.value==='all'||store.value===x.shop)&&(category.value==='all'||category.value===x.category)&&
    (funds.value==='all'||(funds.value==='recent'?x.since>=m.year-4&&x.since>1884:funds.value==='owned'?!!x.owner:(!x.missing&&!x.owner&&((funds.value!=='cash'&&m.available>=x.reserve)||(funds.value!=='reserve'&&m.cash>=x.price))))));
   count.textContent=filtered.length?filtered.length+' article'+(filtered.length===1?'':'s')+' · prix en francs':'Aucun article pour ces critères.';
   for(const x of filtered){
    const card=el('article','shop-item');
    put(card,el('div','shop-place',x.shop),merchandise(x),el('h3','',x.label));
    if(x.since>1884)para(card,(x.newArrival?'Nouveau cette année · ':'')+'Au catalogue depuis '+x.since,'shop-arrival');
    if(equipmentDescriptions[x.id])para(card,equipmentDescriptions[x.id]+' Effet à partir de l’année suivant l’achat, si disponible au foyer ; règles simulées.','muted');
    if(x.owner){para(card,'Dans la famille · '+x.owner,'house-effect');grid.append(card);continue}
    if(x.missing){para(card,x.reason??'En rupture cette année','shop-missing');if(x.reason==='Logement non raccordé à l’électricité')card.append(btn('Voir le raccordement',()=>go('dwelling'),'secondary'));if(x.index>=16)para(card,x.story,'muted');grid.append(card);continue}
    card.append(el('strong','shop-price',formatMoney(x.price)));
    if(x.change)para(card,(x.change>0?'+':'')+formatMoney(x.change)+' depuis '+(m.year-1),'muted');
    if(x.weeks!==null)para(card,x.weeks<1?'Moins d’une semaine de salaire':(Math.round(x.weeks*10)/10).toLocaleString('fr-FR')+' sem. de salaire','muted');
    const info=fold('Au quotidien');para(info,x.story);
    if(x.id==='bike'&&m.year>=1909){
     para(info,'En 1909, une publicité propose un modèle de course à 125 francs.');
     link(info,shopSources[2][1],'Voir l’annonce');
    }
    card.append(info);
    para(card,labels[x.stat]+' +'+x.gain,'house-effect');
    const buttons=el('div','shop-pay');
    for(const mode of ['cash','reserve']){
     const cash=mode==='cash',cost=cash?x.price:x.reserve,balance=(cash?m.cash:m.available)-cost;
     const fmt=n=>cash?formatMoney(n):amountText(r,n);
     const selected=m.order?.id===x.id&&m.order.mode===mode&&r.actorId===m.order.actorId;
     const label=(cash?'Épargne':monetary(r)?'Caisse familiale':'Réserves')+' · '+fmt(cost);
     const b=btn(selected?'Prévu · '+label:label,()=>change(x.id,mode),'secondary');
     b.disabled=selected||balance<0;b.setAttribute('aria-pressed',String(selected));
     const note=balance<0?'Il manque '+fmt(-balance):'Reste '+fmt(balance);
     b.append(el('small','',note));
     b.setAttribute('aria-label',(selected?'Prévu':m.order?'Remplacer par':'Prévoir')+' · '+x.label+' · '+label+' · '+note);
     buttons.append(b);
    }
    card.append(buttons);grid.append(card);
   }
  }
  store.addEventListener('change',display);category.addEventListener('change',display);funds.addEventListener('change',display);display();
 }
 const notes=fold('Prix d’époque et sources');
 para(notes,'Une annonce de 1909 propose une bicyclette de course à cadre court à 125 francs. Ce prix concerne un modèle précis. Il ne sert pas de taux de conversion.');
 para(notes,'Les catalogues illustrés permettaient aussi de commander à distance. Dans ce village fictif, certaines marchandises coûtent davantage à cause du transport. Les pénuries touchent notamment les chaussures et les vêtements sous l’Occupation.');
 para(notes,'Les prix, les stocks et les dates d’arrivée en boutique sont simulés. Les appareils électriques exigent un logement raccordé depuis une année précédente. Les nouveautés arrivent plus tard au catalogue villageois ; il ne s’agit pas de dates d’invention. Le reste affiché part du solde actuel, après le projet de logement pour les réserves. Les salaires à venir et les autres dépenses annuelles peuvent modifier ce solde. Un exemplaire par famille et par article.');
 for(const [name,url] of shopSources){const row=el('p');link(row,url,name);notes.append(row)}
 p.append(notes);
}
function standardPanel(r,h=housing(r),expanded=false){
 const m=livingStandard(r,h);
 const d=fold('Niveau de vie · '+m.current,expanded,'standard-panel');
 para(d,'Milieu d’origine · '+m.origin+'   /   Adresse actuelle · '+h.sector.address);
 para(d,m.count+' personne'+(m.count===1?'':'s')+' au foyer · '+h.rooms+' pièce'+(h.rooms===1?'':'s')+' · '+m.space,'house-effect');
 if(!m.rows.length)para(d,'En attendant les premiers revenus ou comptes du foyer, le jeu conserve le milieu de départ.');
 else{
  if(m.current!==m.previous)para(d,'Évolution au dernier bilan · '+m.previous+' → '+m.current,'house-effect');
  const grid=el('div','standard-years');
  for(const x of m.rows){
   const cell=el('div','standard-year');
   put(cell,el('strong','',x.year+(x.estimated?' · estimation':'')),el('span','','Revenus · '+formatMoney(x.income)),el('span','','Dépenses · '+formatMoney(x.expenses)));
   grid.append(cell);
  }
  d.append(grid);
  if(m.rows.some(x=>x.estimated))para(d,'Sans comptes pour une année, le jeu estime le coût du logement et des repas à partir des membres actuels du foyer. Seuls les revenus enregistrés sont pris en compte.','muted');
 }
 const method=fold('Comment évolue le niveau de vie ?');
 para(method,'Le jeu compare les revenus du travail aux dépenses sur les trois dernières années disponibles. Il compte les salaires avant versement à la caisse, les activités complémentaires et les revenus des enfants.');
 para(method,'Le rapport moyen donne quatre situations de jeu. Moins de 100 % des dépenses couvertes, situation fragile. Dès 100 %, modeste. Dès 130 %, stable. Dès 200 %, à l’aise. L’épargne et les héritages ne sont pas inclus.');
 d.append(method);return d;
}
function rentText(r,h,o){
 const x=movingCosts(r,h,o);
 return (r.year===1945?'Aux prix de 1945':'En '+x.year)+' · '+formatMoney(x.before)+' → '+formatMoney(x.after)+' par an';
}
function dwelling(){
 const r=current();if(!r)return go('home');
 const h=housing(r),page=section('Mon logement'),year=Math.min(r.year,lastYear(r));
 const furnished=h.sector.id==='comfort'||h.rich&&h.sector.id==='origin'||h.items.has('salon')||h.items.has('stove')&&h.items.has('desk')&&h.items.has('bed');
 const intro=el('div','house-intro'),photo=el('figure','postcard'),view=el('div','interior '+r.region+' '+(furnished?'aise':'modeste'));
 view.setAttribute('role','img');
 view.setAttribute('aria-label',(h.city?'Intérieur parisien':'Maison rurale')+(furnished?' · intérieur confortable':' · intérieur simple'));
 put(photo,view,el('figcaption','',h.sector.address+' · illustration d’ambiance'));
 const info=el('div','house-description');
 put(info,el('div','kicker',year+' · '+(h.city?'Paris':'Village rural')),el('h3','',h.name),el('p','house-story',h.story));
 const list=el('dl','house-features');
 for(const [name,value] of h.features)put(list,el('dt','',name),el('dd','',value));
 info.append(list);
 if(!r.ended&&h.sector.id!=='origin'){const o=leisure(r).offers.find(o=>o.id===(h.sector.id==='comfort'?'salon':'sharedTools'));info.append(btn(o?'Loisir · '+o.title:'Voir les loisirs de cette année',()=>go('leisure'),'secondary'));}
 put(intro,photo,info);page.append(intro);
 const layout=el('section','evolving-house');
 title(layout,'Ma maison au fil des années','h3');
 const summary=el('div','house-overview');
 for(const [value,label] of [[h.rooms,'Pièces'],[livingStandard(r,h).count,'Au foyer'],[h.items.has('own')?'Propriétaire':'Locataire','Statut']])put(summary,put(el('div','house-overview-cell'),el('strong','',String(value)),el('span','',label)));
 layout.append(summary);
 if(h.plan?.roomsAdded||h.plan?.relocation||h.plan?.id==='move')para(layout,'Après validation, si le projet est financé · '+(h.plan.rooms??h.rooms+(h.plan.roomsAdded??1))+' pièces','house-effect');
 const map=el('div','home-rooms'),rooms=roomLayout(h),roomGoods={
  living:[['basket','Panier en osier'],['mill','Moulin à café'],['scale','Balance de cuisine'],['fridge','Réfrigérateur'],['washer','Machine à laver'],['basin','Broc et bassine']],
  sleep:[['sewing','Machine à coudre'],['iron','Fer en fonte'],['book','Livre illustré'],['typewriter','Machine à écrire']],
  salon:[['radio','Poste de TSF'],['gramophone','Gramophone'],['phonograph','Phonographe'],['vacuum','Aspirateur'],['camera','Appareil photo'],['accordion','Accordéon']]
 };
 const roomIds=new Set(rooms.map(x=>x.id));
 for(const room of rooms){
  const card=el('article','home-room '+room.id);
  title(card,room.title,'h4');
  const list=el('ul','room-items');
  const extra=Object.entries(roomGoods).filter(([key])=>key===room.id||room.id==='living'&&!roomIds.has(key)).flatMap(([,items])=>items).filter(([id])=>householdHas(r,id)).map(([,label])=>label);
  for(const item of [...room.items,...extra])list.append(el('li','',item));
  card.append(list);map.append(card);
 }
 layout.append(map);
 const gear=equipment(r);
 if(gear.items.length)para(layout,'Équipements en service · '+gear.time+' points de temps domestique libérés'+(gear.saving?' · '+formatMoney(gear.saving)+' économisés sur l’alimentation':'')+(gear.maintenance?' · entretien '+formatMoney(gear.maintenance)+'/an':''),'house-effect');
 if(!h.city){const yard=el('div','home-yard');title(yard,'Cour et jardin','h4');para(yard,[h.items.has('garden')?'Potager':'Cour de terre battue',h.items.has('hens')?'Poulailler':''].filter(Boolean).join(' · '));layout.append(yard)}
 if(h.history.length)para(layout,'Dernière évolution · '+h.history.at(-1).year+' · '+h.history.at(-1).label,'muted');
 if(!r.ended)layout.append(btn('Équiper mon logement à la boutique',()=>go('shops'),'secondary'));
 page.append(layout,standardPanel(r,h,false));
 const scenes=fold('Les gestes du quotidien · scènes fictives');
 for(const story of h.scenes)if(story!==h.story)para(scenes,story);
 page.append(scenes);
 function change(id){
  if(current()!==r)return;
  try{
   const n=planHousing(r,r.year,id);
   notice='';
   save(runs.map(x=>x.id===r.id?n:x),r.id);
  }catch(err){notice=err.message}
  render();
  const status=main.querySelector?.('.house-status');if(status)jumpTo(status);
 }
 if(!r.ended){
  const status=el('div','house-status');
  status.setAttribute('aria-live','polite');
  title(status,'Projet familial de '+year,'h3');
  para(status,(monetary(r)?'Caisse familiale · ':'Réserves du foyer · ')+cashText(r));
  if(h.plan){
   status.append(el('strong','',h.plan.label+' · −'+amountText(r,h.plan.cost)));
   para(status,'Tu peux remplacer ce projet avant de confirmer l’année. Si les fonds ne suffisent plus après les autres dépenses, il faudra le reprogrammer.');
   if(h.plan.relocation)para(status,amountText(r,h.plan.cost)+' · '+rentText(r,h,h.plan),'house-effect');
   status.append(btn('Annuler le projet',()=>change(null),'secondary'));
  }else para(status,'Un projet facultatif pour toute la famille. Les frais sont débités à la fin de l’année si les fonds suffisent.');
  status.append(btn('Retour à ma vie',()=>go('game')));
  page.append(status);
  const moves=fold(h.city?'Changer de quartier':'Déménager dans le village',true,'moving-panel');
  const alternatives=el('div','house-projects');
  if(h.items.has('own'))para(moves,'Le foyer est propriétaire. Il peut agrandir le logement dans les travaux ci-dessous. La revente reste indisponible.');
  else{
   para(moves,'Tu restes '+(h.city?'à Paris':'dans le même village')+'. Les équipements, les voisins connus et les activités sont conservés. Une seule décision de logement par an.');
   para(moves,budgetMode(r)==='off'?'Budget courant suspendu. Les charges annuelles sont indicatives ; les projets restent payants.':'Charges annuelles de logement à composition familiale constante. Le nouveau montant prendra effet après le déménagement.','muted');
   for(const o of h.projects.filter(x=>x.relocation)){
    const card=el('article','house-project'),chosen=h.plan?.id===o.id;
    title(card,o.address,'h4');para(card,o.story);
    para(card,o.rooms+' pièce'+(o.rooms===1?'':'s')+' · '+amountText(r,o.cost)+' pour déménager','house-effect');
    para(card,rentText(r,h,o));
    if(r.year<lastYear(r)&&o.id!=='origin')para(card,'Loisir dès l’année suivante · '+(o.id==='comfort'?'Recevoir les voisins au salon':'La veillée des réparations'),'muted');
    const b=btn(chosen?'Déménagement prévu':o.cost>funds(r)?'Il manque '+amountText(r,o.cost-funds(r)):h.plan?'Remplacer par ce déménagement':'Prévoir ce déménagement',()=>change(o.id),'secondary');
    b.disabled=chosen||o.cost>funds(r);b.setAttribute('aria-label',b.textContent+' · '+o.address);
    b.setAttribute('aria-pressed',String(chosen));card.append(b);alternatives.append(card);
   }
   moves.append(alternatives);
  }
  page.append(moves);
  const categories=[['Agrandir et devenir propriétaire',['move','own','extension','extension2']],['Confort et aménagement',['bed','stove','desk','kitchen','pantry','washroom','draught','salon']],['Raccordements et extérieur',['water','power','garden','hens']]];
  for(const [category,ids] of categories){
  const group=h.projects.filter(x=>ids.includes(x.id));
  if(!group.length)continue;
  const panel=rememberedFold(r,'house-'+category,category+' · '+group.filter(x=>!x.locked).length+' disponibles',group.some(x=>x.id===h.plan?.id)||category==='Confort et aménagement');
  const projects=el('div','house-projects');
  for(const o of group){
   const tile=el('article','house-project'),chosen=o.id===h.plan?.id;
   title(tile,o.label,'h4');para(tile,o.story);
   para(tile,'−'+amountText(r,o.cost)+' · '+labels[o.stat]+' +'+o.gain,'house-effect');
   if(o.bill||o.food)para(tile,'Budget actif dès l’année suivante · '+(o.food?'alimentation':'logement')+' '+((o.bill??o.food)>0?'+':'')+formatMoney(priceAt(r,o.bill??o.food,year+1))+'/an','muted');
   if(o.id==='own')para(tile,'Bien conservé par le foyer. L’achat permet ensuite les agrandissements. La revente et le partage successoral du logement restent indisponibles.','muted');
   if(o.roomsAdded)para(tile,'Après les travaux · '+(h.rooms+o.roomsAdded)+' pièces.','house-effect');
   if(o.id==='move')para(tile,'Le nouveau logement reste dans le même secteur, avec un équipement équivalent.','muted');
   const blocked=o.locked||funds(r)<o.cost;
   const b=btn(chosen?'Projet prévu':o.locked?o.reason:blocked?'Il manque '+amountText(r,o.cost-funds(r)):h.plan?'Remplacer par ce projet':'Prévoir ce projet',()=>change(o.id),'secondary');
   b.setAttribute('aria-label',b.textContent+' · '+o.label);b.setAttribute('aria-pressed',String(chosen));b.disabled=chosen||blocked;
   tile.append(b);projects.append(tile);
  }
  panel.append(projects);page.append(panel);
  }
  if(!h.projects.length)para(page,'Le foyer a réalisé tous les projets disponibles.');
 }else page.append(btn('Retour à ma vie',()=>go('game')));
 if(h.history.length){
  const log=fold('Souvenirs du logement · '+h.history.length,true);
  for(const o of h.history.slice().reverse()){
   log.append(el('strong','',o.year+' · '+o.label));para(log,o.story);
  }
  page.append(log);
 }
 const notes=fold('Repères historiques et règles du jeu');
 para(notes,h.city?'À Paris, les réseaux se développent progressivement. La présence d’une conduite dans la rue ne garantit pas un robinet dans chaque cuisine.':'Dans les campagnes, les communes s’équipent à des rythmes différents. Au village, la fontaine reste aussi un lieu de rencontres.');
 para(notes,r.lineage?'Chaque foyer aménage son logement séparément. Les dates, coûts et effets sont des conventions de jeu.':'Les dates de raccordement concernent ce lieu fictif. Le logement reste commun à la lignée, même quand un enfant part. Les coûts et les effets sont des choix de jeu.');
 for(const [name,url] of sourcesMaison){const row=el('p');link(row,url,name);notes.append(row)}
 page.append(notes);
}
function homePlanning(r,p){
 const f=activePerson(r);
 function plan(kind,id,value){
  try{
   if(current()!==r)return;
   const opened=Array.from(main.querySelectorAll?.('details')??p.children).filter(x=>x.open&&x.foldKey).map(x=>x.foldKey);
   const n=planHome(r,r.year,r.actorId,kind,id,value);
   notice='';save(runs.map(x=>x.id===r.id?n:x),r.id);render();
   for(const d of main.querySelectorAll?.('details')??[])if(opened.includes(d.foldKey))d.open=true;
  }catch(e){notice=e.message;render()}
 }
 function options(box,kind,id,items){
  const target=r.family.find(a=>a.id===id);
  const grid=el('div','house-options'),chosen=kind==='budget'?budgetMode(r):selected(r,kind,id)??(kind==='spouse'?target.houseJob:kind==='residence'?residence(r,target):null);
  for(const o of items){
   const b=btn(o.label,()=>plan(kind,id,o.id),'secondary');
   b.setAttribute('aria-pressed',String(chosen===o.id));b.disabled=!!o.blocked;
   const parts=[o.pay?'+'+formatMoney(o.pay):'',o.time?o.time+' % du temps':'',o.fatigue?'Énergie −'+o.fatigue:'',o.note??'',o.blocked?'Indisponible':''].filter(Boolean);
   if(parts.length)b.append(el('small','',parts.join(' · ')));
   grid.append(b);
  }
  box.append(grid);
  if(chosen&&r.home?.plans.some(e=>e.id===id&&e.kind===kind&&e.actorId===f.id))box.append(btn('Annuler ce choix',()=>plan(kind,id,null),'secondary'));
 }
 function independence(box,c){
  const moves=adultOptions(r,c,f,'residence');
  if(!moves.length)return;
  title(box,'Vie adulte','h3');
  para(box,r.lineage?'Le déménagement prend effet après le règlement annuel. La nouvelle caisse démarre à zéro, avec un logement distinct. Au retour, le solde, même négatif, rejoint le foyer familial.':'Le départ retire ses revenus et ses repas du budget commun. Le logement choisi est conservé. Dès les 55 ans du parent, une aide ou un hébergement devient possible.','muted');
  options(box,'residence',c.id,moves);
  options(box,'support',c.id,adultOptions(r,c,f,'support'));
 }
 return {options,independence};
}
function lineagePanel(r){
 const box=fold(r.lineage?'Les foyers de ma famille':'Activer les foyers indépendants',true,'lineage');
 const run=fn=>{if(current()!==r)return;try{updateFamily(fn())}catch(e){notice=e.message;render()}};
 if(!r.lineage){
  para(box,'Ta partie conserve ses règles actuelles. Tu peux séparer les budgets à partir de cette année. Les anciens journaux et la caisse d’origine sont conservés. Les enfants déjà partis commencent avec une caisse distincte à zéro et gardent leur épargne.');
  if(r.year<1902)para(box,'Les parents auront des métiers et des âges fictifs à partir de cette année. Les années passées restent inchangées.','muted');
  if(!r.treasury)box.append(btn('Convertir les réserves dans Mes ressources',()=>go('resources'),'secondary'));
  else if(hasDraft(r))para(box,'Termine ou annule les projets en cours avant l’activation.','muted');
  else box.append(btn('Activer pour cette lignée',()=>run(()=>enableLineage(r))));
  return box;
 }
 para(box,'Un calendrier commun. Chaque foyer occupé règle ses dépenses une fois par an. Les salaires sont versés même quand tu suis une autre branche.','muted');
 const gifts=giftOptions(r);
 for(const a of accounts(r)){
  const v=homeView(r,a),members=residents(v);
  const panel=el('article','lineage-card');
  title(panel,homeTitle(r,a.id)+(a.id===homeKey(r)?' · suivi':''),'h3');
  para(panel,members.map(x=>x.name).join(' · ')||'Logement inoccupé · compte conservé','muted');
  const h=housing(v);
  para(panel,h.name+' · '+h.sector.address);
  const b=a.home.years.at(-1);
  panel.append(el('strong','', 'Caisse · '+formatMoney(a.treasury.cash)));
  if(b?.budget)para(panel,b.year+' · apports '+formatMoney(b.budget.total)+' · charges '+formatMoney(b.budget.spent)+(b.budget.aid?' · aide '+formatMoney(b.budget.aid):''),'muted');
  if(a.id!==homeKey(r)&&!r.ended){
   const target=members.find(x=>canPlay(r,x));
   if(target){
    if(hasDraft(r))para(panel,'Termine ou annule les projets en cours pour changer de foyer.','muted');
    else panel.append(btn('Suivre '+target.name,()=>run(()=>switchPerson(r,target.id)),'secondary'));
   }
   const choices=gifts.filter(g=>g.id===a.id);
   if(choices.length){
    const support=fold('Aider ce foyer');
    para(support,'Versement immédiat depuis ta caisse, une fois par an pour toute la famille.','muted');
    for(const g of choices){
     const choice=btn('Verser '+formatMoney(g.amount),()=>run(()=>sendGift(r,r.year,r.actorId,g.id,g.amount)),'secondary');
     choice.disabled=g.amount>r.treasury.cash;support.append(choice);
    }
    panel.append(support);
   }
  }
  box.append(panel);
 }
 for(const g of r.lineage.gifts.slice(-3).reverse())para(box,g.year+' · '+(g.kind==='gift'?'Aide':'Regroupement')+' · '+homeTitle(r,g.from)+' → '+homeTitle(r,g.to)+' · '+formatMoney(g.amount),'muted');
 if(!r.ended&&r.age>=18)box.append(btn('Transmettre une aide ou un savoir',()=>go('life-stages'),'path-link'));
 return box;
}
function parentsPanel(r){
 const box=fold('Le travail de mes parents',true,'lineage');
 para(box,'Jusqu’à tes 18 ans, tu peux choisir le rythme de chacun pour l’année. Les métiers, les âges et les montants sont simulés.','muted');
 for(const p of parentsView(r)){
  const article=el('article','lineage-card');
  title(article,p.name+' · '+p.age+' ans','h3');
  para(article,p.job+' · santé '+p.health+'/100 · énergie '+p.energy+'/100');
  if(p.sick)para(article,'Indisposition cette année · revenu réduit, travail supplémentaire indisponible.','muted');
  for(const o of p.options){
   const b=btn(o.label,()=>{if(current()===r)updateFamily(planParent(r,r.year,p.id,o.id))},'secondary');
   b.setAttribute('aria-pressed',String(o.id===p.selected.id));b.disabled=o.blocked;
   b.append(el('small','',formatMoney(o.pay)+' · énergie '+signed(o.energy-(p.sick?8:0))+(o.id==='care'?' · relations +2 et '+(r.age<6?'bien-être':'instruction')+' +2':'')));article.append(b);
  }
  box.append(article);
 }
 const b=forecast(r).budget;
 if(b)para(box,'Prévision familiale · revenus '+formatMoney(b.total)+' · dépenses '+formatMoney(b.spent)+' · solde '+formatMoney(b.balance));
 else para(box,'Mode libre · les revenus et les charges des parents ne sont pas versés dans la caisse.','muted');
 return box;
}
function household(){
 const r=current();if(!r)return go('home');
 const f=activePerson(r),p=section('Mon foyer');if(parentsView(r).length)p.append(parentsPanel(r));if(!r.ended||r.lineage)p.append(lineagePanel(r));p.append(standardPanel(r),economyPanel(r));
 p.append(btn('Mon logement',()=>go('dwelling'),'path-link'),btn('Les commerces',()=>go('shops'),'path-link'));
 para(p,Math.min(r.year,lastYear(r))+' · '+f.name,'kicker');
 const recovery=recoveryPanel(r);if(recovery)p.append(recovery);
 const {options,independence}=homePlanning(r,p);
 p.append(btn('Mes enfants · éducation et avenir',()=>go('children'),'path-link'),btn('Autonomie et aide aux proches',()=>go('autonomy'),'path-link'));
 if(!r.ended&&r.age>=18){
  const jobs=partnerOptions(r,f);
  if(jobs.length){
   const q=r.family.find(a=>a.id===f.partnerId),job=jobs.find(o=>o.id===(selected(r,'spouse',q.id)??q.houseJob));
   const couple=fold(q.name+' · '+(job?.label??'Activité du conjoint'),true);
   para(couple,'Épargne personnelle · '+formatMoney(q.cash)+'. Changer de métier, ralentir ou reprendre le travail est possible chaque année. Le choix reste en vigueur et peut alléger le temps consacré aux enfants.','muted');
   options(couple,'spouse',q.id,jobs);p.append(couple);
  }
  if(f.role==='Enfant'){
   const own=fold('Mon logement et mes parents',true);
   independence(own,f);p.append(own);
  }
 }
 if(careerLife(r)&&!r.ended&&r.age>=6&&r.age<18){
  const young=childOptions(r,f,f),panel=fold('Mes activités de jeunesse',true,'youth-work');
  para(panel,youthRules(r.year).note);
  para(panel,'Le travail rémunéré fournit une épargne personnelle, mais coûte du temps et de l’énergie ; poursuivre ses études et aider sans salaire restent possibles.','muted');
  options(panel,'child',f.id,young);p.append(panel);
 }
 if(!r.ended){
  para(p,'Tes choix restent modifiables jusqu’à la validation de l’année dans « Ma vie ».','muted');
  const offers=extraJobs(r,f),extra=fold(offers.some(o=>o.regular)?'Revenu courant sans métier qualifié':'Second métier et travail d’appoint',true);
  para(extra,offers.some(o=>o.regular)?'Un travail courant pour cette année, sans qualification. Le revenu remplace un éventuel revenu générique de la décision annuelle ; la part familiale suit le budget.':offers.length?'Une activité complémentaire par personne pour cette année. Les gains sont versés dans ton épargne personnelle.':'À partir de 18 ans, hors mobilisation. Les offres dépendent du lieu, de l’année et des compétences.');
  options(extra,'extra',f.id,offers);p.append(extra);
 }
 if(!r.ended&&r.age>=18){
  const t=timeUse(r,f),time=fold('Mon temps · '+(t.free<0?'surcharge de '+(-t.free)+' %':t.free+' % libres'),true);
  const bar=el('div','time-budget');
  for(const [key,label] of Object.entries({main:'Métier et formation',extra:'Activité complémentaire',care:'Enfants',couple:'Couple',focus:'Temps choisi',elder:'Aide à un proche / autonomie',recovery:'Convalescence et aide aux proches',leisure:'Loisirs des saisons',civic:'Actualité',domestic:'Tâches domestiques',context:'Contraintes historiques'})){
   if(!t[key])continue;
   const cell=el('div','house-line'),meter=el('meter');meter.max=100;meter.value=t[key];meter.setAttribute('aria-label',label);
   put(cell,el('span','',label),meter,el('strong','',t[key]+' %'));bar.append(cell);
  }
  time.append(bar);const gear=equipment(r,f);if(gear.items.length)para(time,'Équipements en service · '+gear.time+' points de temps libérés. '+gear.items.map(id=>equipmentDescriptions[id]).join(' '),'muted');
  if(t.free<0)para(time,'Surcharge prévue · baisse d’énergie, de bien-être et de liens.','error');
  para(time,'Priorité annuelle · repos (rythme équilibré : +12 énergie et +5 santé), famille ou couple (+4 liens). Le repos ordinaire est automatique.','muted');
  options(time,'time',f.id,timeOptions(r,f));p.append(time);
  const mode=budgetMode(r),budget=fold('Budget familial · '+(mode==='off'?(budgetPolicy(r)==='historical'?'pris en charge par les parents':'mode libre'):mode==='flex'?'ajustable':rates[mode]+' %'),true);
  para(budget,'Choisis la part des salaires et appoints versée à la caisse commune. Le reste demeure dans les épargnes personnelles. Ce réglage est reconduit chaque année.','muted');
  para(budget,'En mode ajustable, la moitié des revenus adultes va au foyer. Si nécessaire, le reste des revenus de l’année couvre les factures et le déficit antérieur, au prorata des revenus disponibles. L’épargne passée et les parts individuelles choisies restent intactes.','muted');
  para(budget,budgetPolicy(r)==='historical'?'Mode historique : les charges essentielles ne peuvent pas être suspendues.':'Mode libre : les charges peuvent être suspendues ; le déficit déjà contracté reste présent.','muted');
  if(budgetPolicy(r)==='sandbox'&&monetary(r))budget.append(btn('Passer au budget historique',()=>{if(current()===r)updateFamily(setBudgetPolicy(r,'historical'))},'secondary'));
  options(budget,'budget',f.id,availableBudgetOptions(r));
  const aid=reliefOptions(r,f);if(aid.length){para(budget,'Une aide en nature du voisinage peut couvrir jusqu’à 20 % des charges, sans argent de poche, au plus une fois tous les trois ans.','muted');options(budget,'relief',f.id,aid);}
  const preview=forecast(r).budget;
  if(preview){title(budget,'Prévision pour '+r.year,'h3');showBudget(budget,preview)}
  else para(budget,'Aucune dépense automatique. Le solde antérieur reste conservé.');
  p.append(budget);
 }
 function showBudget(box,b){
  for(const x of b.incomes){
   const label=r.family.find(a=>a.id===x.id).name;
   para(box,label+' · revenus '+formatMoney(x.pay+x.bonus)+' dont activité complémentaire '+formatMoney(x.bonus)+' · foyer '+formatMoney(x.contribution)+' · part personnelle '+formatMoney(x.pay+x.bonus-x.contribution));
  }
  para(box,(monetary(r)?'Solde avant charges ':'Solde précédent ')+formatMoney(b.opening)+' · apports '+formatMoney(b.total));
  para(box,Object.entries(b.bills).map(([k,v])=>k+' '+formatMoney(v)).join(' · '),'muted');
  box.append(el('strong','', 'Dépenses '+formatMoney(b.spent)+' · solde '+formatMoney(b.balance)));if(b.prepaid)para(box,'Combustible déjà payé et déduit · '+formatMoney(b.prepaid),'muted');
  const casual=b.incomes.reduce((sum,x)=>sum+(x.casual??0),0);
  if(casual)para(box,'Petits travaux de dépannage inclus · +'+formatMoney(casual)+' contre un peu d’énergie.','muted');
  if(b.aid)para(box,'Entraide en nature · '+formatMoney(b.aid)+' de charges couvertes.','muted');
  if(b.balance<0)para(box,monetary(r)?'Le déficit est reporté dans la caisse familiale.':'Le déficit est reporté et coûte 4 points de réserves cette année.','error');
 }
 if(r.home?.years.length){
  const log=fold('Historique du foyer');
  for(const b of [...r.home.years].reverse()){
   title(log,String(b.year),'h3');if(b.budget)showBudget(log,b.budget);
   for(const l of b.lines)para(log,r.family.find(x=>x.id===l.id).name+' · '+moneyText(l.label)+' · '+formatMoney(l.amount));
  }
  p.append(log);
 }
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'));
}
function childrenPage(){
 const r=current();if(!r)return go('home');
 const f=activePerson(r),p=section('Mes enfants · éducation et avenir');
 const {options,independence}=homePlanning(r,p);
 para(p,Math.min(r.year,lastYear(r))+' · '+f.name,'kicker');
 p.append(btn('Mon foyer',()=>go('household'),'secondary'),btn('Carnet de famille',()=>go('family'),'secondary'));
 if(!childrenOf(r,f).length)para(p,'Aucun enfant pour le moment.','muted');
 {
  for(const c of childrenOf(r,f)){
   const age=r.year-c.birthYear,profile=childProfile(r,c),items=childOptions(r,c,f);
   const kid=fold(c.name+' · '+yearsText(age)+(selected(r,'child',c.id)?' · choix prévu':''),childrenOf(r,f).length===1||selected(r,'child',c.id)!=null,'child-plan');
   kid.foldKey=c.id;
   kid.append(portraitImage(c,r.year,'family-portrait',r.family));
   if(!living(c))para(kid,'Décès en '+c.deathYear,'muted');
   if(!r.ended&&living(c))independence(kid,c);
   para(kid,'Épargne · '+formatMoney(c.cash));
   if(careerLife(r)&&living(c)&&age>=6&&age<18)para(kid,youthRules(r.year).note,'muted');
   para(kid,personality(r,c).trait+' · aime '+profile.taste+' · aptitude en '+labels[profile.skill].toLowerCase());
   if(living(c)&&age>=6&&age<=20&&items.some(o=>o.id===profile.wish))para(kid,'« '+childWishes[profile.wish]+' » · Si ce souhait est respecté, bien-être +4 et liens +3.','bond-note');
   if(profile.wish==='study'&&items.some(o=>o.id==='student'))para(kid,'Un emploi de jeune aide contrarie ce souhait. Bien-être −4 et liens −2.','muted');
   const aspiration=aspirationOf(r,c.id).own;
   if(aspiration)para(kid,'Projet · '+aspirationName(aspiration.value));
   const job=occupation(r,c.id);
   if(job.work||job.training)para(kid,jobSummary(r,c));
   if(age>=schoolEnd(r.year)&&age<21&&!job.work)para(kid,'L’activité choisie ici dure un an. Pour inscrire '+c.name+' à un cursus qualifiant, utilise le bouton « Suivre » ci-dessous.','muted');
   if(!r.ended&&living(c)){
    title(kid,'Activité annuelle','h3');
    para(kid,'Temps, revenus et occupation sur l’année. Le choix reste modifiable jusqu’à la validation annuelle.','muted');
    if(items.length)options(kid,'child',c.id,items);else para(kid,'Indisponible cette année.');
   }
   const schooling=educationPanel(r,c);if(schooling){schooling.open=true;kid.append(schooling)}
   if(!r.ended&&canPlay(r,c))kid.append(btn('Suivre '+c.name,()=>{try{const next=switchPerson(current(),c.id);if(save(runs.map(x=>x.id===next.id?next:x),next.id))go('game');else render()}catch(e){notice=e.message;render()}},'secondary'));
   if(!r.ended&&living(c)&&age>=schoolEnd(r.year)&&residence(r,c)!=='leave'&&(!r.lineage||familyKey(r,c)===homeKey(r))){
    if(budgetMode(r)!=='off'){
     para(kid,'Contribution annuelle sur les revenus gagnés. Sans choix, les mineurs conservent leur revenu et les adultes suivent le taux familial.');
     options(kid,'share',c.id,shares);
    }else para(kid,'Active le budget pour répartir les revenus.','muted');
   }
   p.append(kid);
  }
  if(!r.ended&&currentEvent(r).choices.some(c=>['child','expand'].includes(c.familyAction)&&available(r,c))){
   p.append(btn('Agrandir la famille',()=>{go('game');const d=main.querySelector?.('.annual-heading');if(d)jumpTo(d)},'secondary'));
   para(p,'Sélectionne la naissance dans la décision annuelle pour choisir le prénom.','muted');
  }
 }
}
function annualAmbience(r,event){
 const spread=el('div','story-spread'),sc=el('div','scene');
 put(sc,el('div','kicker','Scène de vie · fiction'),el('h2','',event.title),el('p','',event[r.region]));
 const card=postcardFor(r.year,r.region);if(card)spread.append(postcard(card,'scene-card'));
 sc.append(btn('Explorer '+districtName(r).toLowerCase(),()=>go('visits'),'secondary'));
 const change=streetYears(r).find(([y])=>y===r.year);
 if(change&&r.year>1884)para(sc,'Dans la rue · '+change[1],'house-effect');
 const special=leisure(r).calendar.find(o=>o.date.includes(String(r.year))||o.id==='montmartre'&&r.year===1934);
 if(special)sc.append(btn('Au calendrier · '+special.title,()=>go('leisure'),'festival-shortcut'));
 spread.append(sc);
 return spread;
}
function historyPicture(year){
 const card=historicalIllustration(year);if(!card)return null;
 const frame=el('figure','history-picture'),img=el('img');
 img.src=card.src;img.alt=card.alt;img.width=384;img.height=256;img.loading='lazy';img.decoding='async';
 put(frame,img,el('figcaption','postcard-origin',card.caption));return frame;
}
function actualityLog(r){
 const records=r.actualite?.history??[];if(!records.length)return null;
 const panel=fold('Actualités traversées · '+records.length,false,'album-cards historical-album');
 for(const row of records.slice().reverse()){
  const info=actualityRecord(r,row),entry=el('article','entry historical-entry');if(!info)continue;
  const picture=historyPicture(row.year);if(picture)entry.append(picture);
  put(entry,el('h3','',row.year+' · '+info.title),el('p','',info.label),el('p','muted',info.reply));panel.append(entry);
 }
 return panel;
}
let activeActualityPanel=null;
function reopenActuality(){if(activeActualityPanel)jumpTo(activeActualityPanel);}
function annualHistory(r){
 const n=actuality(r);if(!n)return null;
 const a=el('details','historical');a.uiFoldKey=[r.id,r.actorId,r.year,'actuality'].join('|');a.open=foldStates.get(a.uiFoldKey)??false;activeActualityPanel=a;
 a.append(el('summary','','Actualité · '+n.title));
 const picture=historyPicture(r.year);if(picture)a.append(picture);
 a.append(el('p','',n.text));
 link(a,n.url,'Source historique');
 for(const ref of n.extra||[]){a.append(el('div','source-link'));link(a.lastChild,ref.url,ref.label)}
 put(a,el('h3','','Dans ton quotidien'),el('p','',n.scene));
 para(a,'Une scène fictive inspirée du fait historique. Elle sera vécue et inscrite au journal à la fin de l’année, même sans choix. '+(r.age<6?'Les adultes agissent pour toi. ':'')+'Les effets sont simulés, sans coût direct ni action saisonnière supplémentaire.','muted');
 for(const note of contextNotes(r))para(a,note,'house-effect');
 if(n.plan)para(a,'Réponse prévue · '+r.family.find(p=>p.id===n.plan.actorId).name+' : '+n.selected.label,'decision-status');
 for(const option of n.options){
  const cell=el('div','actuality-option'),chosen=n.plan?.choiceId===option.id&&n.plan.actorId===r.actorId;
  const b=btn(chosen?'✓ '+option.label:option.label,()=>change(option.id),'secondary');
  b.disabled=chosen;b.setAttribute('aria-pressed',String(chosen));cell.append(b);
  para(cell,option.reply,'muted');
  if(Object.keys(option.delta).length)cell.append(effectChips(choiceEffects(r,option)));
  a.append(cell);
 }
 if(n.plan)a.append(btn('Annuler la réponse prévue',()=>change(null),'secondary'));
 function change(id){
  if(current()!==r)return;
  try{const next=planActuality(r,r.year,r.actorId,id);foldStates.set(a.uiFoldKey,true);updateFamily(next);reopenActuality();}catch(err){notice=err.message;render();}
 }
 return a;
}
const percentRisk=x=>(100*x).toLocaleString('fr-FR',{maximumFractionDigits:2})+' %';
function riskLog(r){
 const records=r.risks?.history??[];if(!records.length)return null;
 const panel=fold('Aléas de vie · '+records.length,false,'album-cards');
 for(const record of records.slice().reverse()){
  const info=riskText(r,record),entry=el('article','entry');
  put(entry,el('h3','',record.year+' · '+info.title),el('strong','',info.name+' · '+info.severity),el('p','muted',info.description));
  panel.append(entry);
 }
 return panel;
}
function recoveryPanel(r){
 const patients=recoveryMembers(r);if(!patients.length)return null;
 const panel=rememberedFold(r,'recovery','Convalescence · '+patients.length+' proche(s) concerné(s)',true,'recovery-panel');
 para(panel,'Les conséquences de l’incident précédent se poursuivent cette année. Choisis le rythme de reprise ; le budget et les activités se recalculent immédiatement.','muted');
 for(const patient of patients){
  const card=el('article','recovery-card'),p=r.family.find(x=>x.id===patient.personId);
  title(card,patient.name+(patient.personId===r.actorId?' · Toi':''),'h3');
  para(card,riskLabels[patient.kind]+' · '+patient.sourceYear+' · '+(patient.prolonged?'Suite prolongée':patient.grave?'Convalescence importante':'Convalescence modérée'));
  para(card,'Saisons concernées : '+patient.seasons.join(', '),'muted');
  const choices=el('div','recovery-options');
  for(const mode of patient.options){
   const model=recoveryStatus(r,p.id,r.year,mode);
   const b=btn(recoveryModes[mode]+(patient.mode===mode?' · choisi':''),()=>{try{if(current()===r)updateFamily(planRecovery(r,r.year,p.id,mode))}catch(e){notice=e.message;render()}},'secondary');
   b.setAttribute('aria-pressed',String(patient.mode===mode));
   b.append(el('small','','Revenus éventuels : '+model.percent+' % · Temps réservé : '+model.time+' %'));
   b.append(el('small','',Object.entries(model.delta).filter(([,v])=>v).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ')));
   choices.append(b);
  }
  card.append(choices);panel.append(card);
 }
 para(panel,r.year>=1930?'Les assurances sociales progressent pour les salariés concernés. Aucune indemnité n’est calculée automatiquement ici.':'Une interruption de travail peut peser sur les revenus. Aucun droit à indemnité n’est calculé automatiquement.','muted');
 para(panel,'Les durées, indices et pourcentages sont des règles de jeu, non des statistiques de guérison.','muted');link(panel,recoverySource[1],recoverySource[0]);
 return panel;
}
function bereavementPanel(r,latest=false){
 const records=r.circle.events;
 const box=fold(latest?'En souvenir de '+remembered(r,records.at(-1)).name:'Registre des proches · '+records.length,latest,'memories');
 if(!records.length)para(box,'Les portraits, les dates de décès et les hommages seront conservés ici.','muted');
 for(const e of (latest?records.slice(-1):records.slice().reverse())){
  const q=remembered(r,e),card=el('article','lineage-card'),body=el('div'),row=el('div','memory-person');
  put(row,portraitImage(q,e.year,'',r.family),body);
  body.append(el('strong','',q.name));para(body,q.role+' · '+q.birthYear+' – '+e.year+' · '+(e.year-q.birthYear)+' ans','muted');
  card.append(row);
  const object=r.objects.find(o=>o.id==='memoire-'+e.id);
  if(object)para(card,'Souvenir transmis · '+object.label);
  if(e.rite)para(card,e.rite.cost?'Hommage · '+formatMoney(e.rite.cost):'Hommage avec les proches');
  if(e===records.at(-1)&&rites(r).length){
   para(card,'Un seul hommage cette année · liens +2. Les frais sont simulés et prélevés immédiatement sur la caisse du foyer suivi.','muted');
   for(const o of rites(r)){
    const b=btn(o.label,()=>{if(current()===r)updateFamily(commemorate(r,r.year,r.actorId,o.id))},'secondary');
    b.disabled=!!o.blocked;card.append(b);
   }
  }
  box.append(card);
 }
 return box;
}
function riskPanel(r){
 const panel=rememberedFold(r,'risks','Santé, accidents et risques de l’époque',false,'risk-panel');
 if(r.ended){const log=riskLog(r);if(log)panel.append(log);return panel;}
 const modes=select([['off','Aléas de santé non activés'],...Object.entries(riskModes)]);
 modes.value=r.risks?.mode??'off';
 if(r.risks)modes.children[0].disabled=true;
 const row=el('div','risk-mode');field(row,'Mode de jeu',modes);
 const explanation=el('p','muted',r.risks?riskModes[r.risks.mode]:'Les tirages de santé et de décès des anciennes parties ne changent pas sans ton accord.');
 const change=btn('Appliquer le mode',()=>{
  try{
   if(modes.value==='off'||current()!==r)return;
   const next=enableCircle(setRiskMode(r,modes.value));notice='';
   if(save(runs.map(x=>x.id===r.id?next:x),r.id)){pendingDecision=null;lastOutcome=false;render()}else render();
  }catch(e){notice=e.message;render()}
 },'secondary');change.disabled=modes.value==='off'||!!r.circle&&modes.value===r.risks?.mode;
 modes.addEventListener('change',()=>{change.disabled=modes.value==='off'||!!r.circle&&modes.value===r.risks?.mode;explanation.textContent=modes.value==='historical'?'Des proches peuvent décéder, y compris les enfants. Si le personnage actif n’a aucun successeur jouable, une épreuve grave le remplace.':modes.value==='gentle'?'Des épreuves peuvent affecter la santé, l’énergie et le bien-être. Aucun décès aléatoire.':'Aucun tirage de maladie ou de décès ; les revers ordinaires restent possibles.'});
 if(!r.circle)para(panel,'Pour inclure tes parents et ton entourage à partir de cette année, choisis ton mode puis appuie sur « Appliquer le mode ». Le passé reste inchangé.');
 row.append(explanation,change);panel.append(row);
 if(r.circle){
  for(const p of r.family.filter(p=>p.birthYear===null&&living(p))){
   const age=r.year-dated(r,p).birthYear;
   para(panel,p.name+' · '+age+' ans (âge simulé) · mortalité de référence '+percentRisk(historicalMortality(r.year,p.sex,age).probability),'muted');
  }
  panel.append(btn('Registre des proches',()=>go('family'),'secondary'));
 }
 if(r.risks)para(panel,'Un incident au maximum par année. Le tirage n’est révélé qu’après validation de l’année. Les accidents et maladies non mortels sont des conventions ludiques. Une convalescence peut limiter les activités et revenus des années suivantes.','muted');
 const people=riskMembers(r);
 title(panel,'Repères démographiques de '+r.year,'h3');
 para(panel,'Probabilité annuelle de décès estimée pour la population française, par âge et sexe ; ce n’est ni un pronostic individuel ni une statistique locale.','muted');
 const list=el('div','risk-members');
 for(const p of people){
  const profile=riskProfile(r,p);if(!profile)continue;
  const card=el('article','risk-member');
  const header=el('div','risk-member-header');
  put(header,el('strong','',p.name+(p.id===r.actorId?' · Toi':'')),el('span','',profile.age===0?'Moins d’un an':profile.age+' ans'));
  const line=el('div','risk-stat');put(line,el('span','','Mortalité historique'),el('strong','',percentRisk(profile.ref.probability)));
  const bar=el('div','risk-bar'),fill=el('i');fill.style.width=Math.max(1,Math.min(100,profile.ref.probability*100))+'%';bar.append(fill);
  put(card,header,line,bar);
  if(r.risks)para(card,r.risks.mode==='gentle'?'Décès aléatoire : désactivé':profile.protectedLife?'Décès aléatoire : lignée protégée':'Tirage initial du jeu : '+percentRisk(profile.gameDeath)+' (avant limite annuelle)','muted');
  if(r.risks)para(card,'Maladie '+percentRisk(profile.illness)+' · accident '+percentRisk(profile.accident)+' (tirages ludiques, non statistiques)','muted');
  list.append(card);
 }
 panel.append(list);
 const refs=fold('Comprendre les chiffres et les sources',false);
 para(refs,'INED : quotients de mortalité du moment, toutes causes. Avant un an, la valeur est directe ; sur quatre ou cinq âges, l’équivalent annuel suppose un risque constant au sein du groupe. Les guerres apparaissent dans ces tables : elles ne sont pas ajoutées une seconde fois. Les parents sans année de naissance connue ne sont pas tirés.');
 for(const [label,url] of riskSources){const d=el('div','source-link');link(d,url,label);refs.append(d)}
 panel.append(refs);const history=riskLog(r);if(history)panel.append(history);return panel;
}
function characterSheet(r,person){
 const f=romanticProfile(r,person),a=personality(r,f),own=f.id===r.actorId;
 const box=fold((own?'Mon caractère':'Caractère')+' · '+a.trait,false,'character-sheet');
 if(a.learned)para(box,'Au départ · '+a.birth+' · Le caractère a évolué au fil des choix.');
 para(box,f.birthYear!==null&&r.year-f.birthYear<6?'Goût naissant · '+a.taste:'Passion · '+a.taste+' · Crainte · '+a.fear);
 const age=f.birthYear===null?null:Math.min(f.deathYear??r.year,r.year)-f.birthYear;
 const pupil=f.role==='Enfant'&&age>=6&&age<21;
 const goal=pupil&&aspirationOf(r,f.id).own;
 if(age===null||age>=6)para(box,goal?'Projet · '+aspirationName(goal.value):pupil?'« '+childWishes[a.wish]+' »':'Aspiration · '+a.goal);
 if(own&&r.lineage)para(box,'Dès 6 ans, trois choix dans la même direction parmi les cinq derniers choix marquants font évoluer ton caractère. Tes goûts restent les mêmes.','muted');
 return box;
}
function bondText(r,c){
 const bond=affinity(r,activePerson(r),romanticProfile(r,c));
 return bond.text+(r.lineage&&bond.bonus&&!c.joinedYear?' · Attirance +'+bond.bonus+' par lettre ou rendez-vous':'');
}
function desirePanel(r){
 const d=desires(r);if(!d||!d.wish&&!d.concern&&!d.project)return null;
 const box=rememberedFold(r,'envies','Mes envies et préoccupations',true,'desire-panel');
 if(d.concern){const c=el('div','desire-concern');put(c,el('strong','','Ce qui me préoccupe'),el('p','',d.concern.text),btn(d.concern.label,()=>go(d.concern.view),'secondary'));box.append(c)}
 if(d.wish){const w=d.wish,c=el('div','desire-item');put(c,el('strong','','Mon envie de cette année'),el('p','opening-fiction','« '+w.text+' »'),el('p','muted',w.planned?(w.view==='relations'?'✓ Réalisée cette année':'✓ Activité prévue, à confirmer'):w.blocked?'Indisponible pour le moment · tu peux passer.':'Bien-être +2 si réalisée'),btn(w.action,()=>w.season?goSeason(w.season):go(w.view),'secondary'));box.append(c)}
 if(d.project){
  const p=d.project,pot=envelope(r),reserved=pot.label===p.label?pot.amount:0,c=el('div','desire-item'),sum=Math.max(p.cash,p.personal??0),bar=el('progress');
  bar.max=Math.max(1,p.cost);bar.value=Math.min(bar.max,sum);bar.setAttribute('aria-label','Somme disponible pour '+p.label);
  put(c,el('strong','','Un projet qui me tient à cœur'),el('p','',p.label),el('p','muted','Coût actuel · '+formatMoney(p.cost)),bar,el('p','muted',p.planned?'✓ Projet prévu · règlement en fin d’année':sum>=p.cost?'Le montant est disponible avant les charges.':'Il manque '+formatMoney(p.cost-sum)+' avant les charges.'));
  if(reserved)para(c,'Épargne réservée à ce projet · '+formatMoney(reserved)+' à débloquer dans le budget.');
  if(p.personal!==null)para(c,'Caisse '+formatMoney(p.cash)+' · Épargne personnelle '+formatMoney(p.personal)+' (financements distincts).','muted');
  put(c,btn('Voir le projet',()=>go(p.view),'secondary'),btn('Gérer mon budget',()=>go('resources'),'secondary'));box.append(c);
 }
 para(box,'Ces envies sont facultatives. Un projet réalisé apporte 3 points de bien-être supplémentaires. Aucun montant ne sera réservé automatiquement.','muted');return box;
}
function opening(r,scene){
 const wrap=el('div','year-opening'),story=el('div','opening-story'),strip=el('div','opening-stats');
 const card=historicalIllustration(r.year);
 if(card){
  const img=el('img');img.src=card.src;img.alt=card.alt+' · '+card.caption;img.width=384;img.height=256;
  story.append(img);
 }
 const intro=el('div');
 put(intro,el('div','kicker','Dans le journal · '+r.year),el('strong','',scene.headline),el('p','',scene.local),el('p','opening-fiction',scene.text));
 if(card)para(intro,card.caption,'postcard-origin');
 story.append(intro);
 for(const [name,value] of [['Santé',r.stats.sante],['Énergie',r.stats.energie],['Bien-être',r.stats.bienetre],[monetary(r)?'Caisse':'Réserves',cashText(r)]]){
  strip.append(put(el('div'),el('span','',name),el('strong','',String(value))));
 }
 const links=el('div','opening-links');
 for(const [name,page] of [['Proches','relations'],['Foyer','household'],['Métier','jobs']])links.append(btn(name,()=>go(page),'secondary'));
 return put(wrap,story,strip,links,characterSheet(r,activePerson(r)));
}
function game(){let r=current();if(!r){go('home');return}
let p=section(),line=el('div','yearline'),who=el('div','year-person');put(who,el('h2','',r.name),el('p','muted',(r.region==='paris'?'Paris':'Village rural')+' · '+(r.ended?'Chapitre terminé':r.age+(r.age===1?' an':' ans'))),el('span','portrait-caption','Portrait illustratif'));if(!r.ended)who.append(el('p','year-occupation',jobSummary(r,activePerson(r))));put(line,el('span','year',r.ended?String(lastYear(r)):String(r.year)),portraitImage(activePerson(r),r.year,'hero-portrait',r.family),who);p.append(line);
const e=r.ended?null:currentEvent(r);
if(e?.scene)p.append(opening(r,e.scene));
p.append(infoControls(p));
if(r.lineage&&!r.ended&&(parentsView(r).length||r.lineage.others.length))p.append(btn(childhood(r)?'Le travail de mes parents':homeTitle(r)+' · gérer les foyers',()=>go('household'),'path-link'));
if(r.actorId!=='p0')para(p,'Génération '+generationOf(r,activePerson(r))+' · Le calendrier de la famille continue.','muted');
if(lastOutcome&&r.journal.length)p.append(yearRecap(r));
if(rites(r).length)p.append(bereavementPanel(r,true));
for(const w of wardCare(r))para(p,w.child.name+' · accueil chez '+w.guardian+' jusqu’à 18 ans. Repas et scolarité pris en charge.','muted');
const livingNow=livingStandard(r);
if(livingNow.current!==livingNow.previous)p.append(btn('Niveau de vie · '+livingNow.previous+' → '+livingNow.current,()=>go('dwelling'),'secondary'));
const history=r.ended?null:annualHistory(r);
const guide=r.ended?null:yearGuide(r,history),rest=[];
if(guide)p.append(guide.box,guide.decision);
if(e)p.append(annualAmbience(r,e));
if(r.ended)p.append(riskPanel(r));
const profile=el('details','life-profile'),profileTitle=el('summary','','Fiche du personnage');
profileTitle.append(el('span','profile-job',jobSummary(r,activePerson(r))));
profile.append(profileTitle);rest.push(profile);
const activity=el('div','row compact');
if(r.ended)profile.append(btn(districtName(r),()=>go('visits'),'path-link'),btn('La garde-robe familiale',()=>go('clothes'),'path-link'),btn('Information et communication',()=>go('information'),'path-link'),btn('Mes déplacements',()=>go('travel'),'path-link'),btn('Hygiène et soins',()=>go('care'),'path-link'),btn('À table !',()=>go('food'),'path-link'),btn('Souvenirs de loisirs',()=>go('leisure'),'path-link'),btn('Carnet des achats',()=>go('shops'),'path-link'),btn('Mon logement',()=>go('dwelling'),'path-link'),btn('Mon foyer · enfants, temps et budget',()=>go('household'),'path-link'),btn('Mon parcours scolaire et professionnel',()=>go('jobs'),'path-link'));
const currentCareer=careerStatus(r);if(currentCareer&&!r.ended)activity.append(el('span','tag',currentCareer.mode==='retired'?'Retrait du métier · aucun salaire':currentCareer.paused?'Revenu du métier suspendu':currentCareer.grade.name+' · '+formatMoney(currentCareer.pay)+' / an'));
if(r.age>=14)activity.append(btn('Voir mon patrimoine',()=>go('estate'),'secondary'));
if(!r.ended&&r.family.some(f=>f.parents.includes(r.actorId)&&living(f)&&personAge(r,f)>=6&&personAge(r,f)<=20))activity.append(btn('Éducation des enfants',()=>go('children'),'secondary'));profile.append(activity);
let g=el('div','stats');for(let [k,label]of Object.entries(labels)){if(k==='reserve'&&monetary(r))continue;let cell=el('div','stat');put(cell,el('strong','',String(r.stats[k])),el('span','',label));let b=el('div','bar'),i=el('i');i.style.width=r.stats[k]+'%';b.append(i);cell.append(b);g.append(cell)}profile.append(g);para(profile,'Indices de simulation de 0 à 100. Les réserves sont communes au foyer. Les autres indices sont personnels. Les gains sont progressifs et les épreuves peuvent faire reculer les jauges.','muted');
profile.append(put(el('div','row'),btn('Mes relations',()=>go('relations'),'secondary'),btn('Mes objectifs et mon bilan',()=>goBilan(r.actorId),'secondary')));
const mail=mailPanel(r);if(mail)rest.push(mail);
if(guide&&mail){
 const {first,last,a,b}=mailState(r);
 const target=first?(a.id===r.actorId?b.id:a.id):relatives(r)[0]?.id;
 guide.open(first?'Correspondance familiale':'Séparation et retrouvailles',mailOptions(r,target).length?mail:null,last?.year===r.year);
}
const memories=r.longStory?.records??[],waiting=memories.filter(x=>!x.outcome);
if(memories.length){const memory=fold('Échos du passé · '+waiting.length+' à venir',false,'memory-summary');put(memory,el('p','muted',waiting.length+' conséquence'+(waiting.length!==1?'s':'')+' à venir · '+(memories.length-waiting.length)+' souvenir'+(memories.length-waiting.length!==1?'s':'')+' résolu'+(memories.length-waiting.length!==1?'s':'')));memory.append(btn('Voir les échos du passé',()=>go('journal'),'secondary'));rest.push(memory)}

if(r.ended){
 p.append(...rest);
 title(p,'Ton récit de 1884 à '+lastYear(r)+' est écrit');
 para(p,'Les '+r.journal.length+' décisions et les souvenirs de ta famille sont conservés.');
 if(!r.chapter1940){
  para(p,'Le chapitre suivant retrace six années de vie civile, de l’exode à la reconstruction. Tu retrouveras ta famille, tes biens et ton métier.');
  p.append(btn('Poursuivre en 1940',()=>{try{const live=current();if(live.id!==r.id)throw Error('Partie modifiée.');const next=enableCareerLife(enableSocial(enableLivingRhythm(continue1940(live))));notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))go('game');else render()}catch(e){notice=e.message;render()}}));
 }else p.append(btn('Découvrir le bilan de la lignée',()=>goBilan(r.actorId)));put(p,el('div','row'));p.lastChild.append(btn('Lire mon album',()=>go('journal')),btn('Voir ma famille',()=>go('family'),'secondary'),btn('Exporter ma vie',()=>download(r),'secondary'));return}
const side=personalEventFor(r),record=r.sideStory?.entries.find(x=>x.year===r.year);
if(side){
 const panel=fold('Épisode personnel · '+side.title,false,'episode');guide.open('Épisode personnel',panel);panel.append(el('p','',side.text));const reason=contextReason(r,side);if(reason)para(panel,reason,'story-context');
 function resolve(index){try{const next=resolvePersonalEvent(current(),r.year,r.actorId,side.id,index);notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))lastOutcome=false;render()}catch(error){notice=error.message;render()}}
 side.choices.forEach((c,i)=>{const b=btn(c.label,()=>resolve(i),'side-choice');b.disabled=!personalChoiceAvailable(r,c);const min=Object.entries(c.min).map(([k,v])=>k==='reserve'&&monetary(r)?'Caisse · '+amountText(r,v)+' minimum':labels[k]+' : '+v+' minimum');if(monetary(r)&&c.delta.reserve)min.push('Caisse '+(c.delta.reserve>0?'+':'−')+amountText(r,Math.abs(c.delta.reserve)));if(min.length)b.append(el('small','',min.join(' · ')));const effects=choiceEffects(r,c);if(effects.length)b.append(effectChips(effects));panel.append(b)});
 panel.append(btn('Passer cet événement',()=>resolve(null),'secondary'));para(panel,'Tu peux aussi passer directement à la décision annuelle.','muted');rest.push(panel);
}else if(record){
 guide.open('Épisode personnel',null,true);
 const words=personalRecordText(record),panel=fold('Épisode personnel · '+words.title,true,'episode');
 put(panel,el('div','kicker','Épisode personnel · enregistré'),el('p','',r.family.find(f=>f.id===record.actorId).name+' · '+words.choice),el('p','',words.reply));
 const dif=Object.entries(record.changes).filter(([k,v])=>v&&!(k==='reserve'&&monetary(r))).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ');if(dif)para(panel,dif,'muted');rest.push(panel);
}
const workEvent=careerEventPanel(r);if(workEvent)rest.push(workEvent);
guide.open('Événement professionnel',workEvent,workEvent&&!careerEventFor(r));
guide.fill();
para(p,e.title+' · Choisis ta réponse · les effets indiqués sont ceux du choix seul, avant les autres actions de l’année.'+(balanced(r)?' Les compétences avancées progressent plus lentement.':''),'choice-intro');
if(r.chapter1940){
 const shortage=fold('Pénuries · jusqu’à −'+amountText(r,shortages[r.year-1940]));
 para(shortage,'La baisse des ressources du foyer précède les effets de ton choix annuel.');p.append(shortage);
}
function playChoice(i,givenName,successorId){const live=current();try{if(live!==r||pendingDecision!==selected)return;const next=choose(live,e.year,i,givenName,successorId);notice='';pendingDecision=null;if(save(runs.map(x=>x.id===next.id?next:x),next.id)){lastOutcome=true;render();window.scrollTo(0,0)}else render()}catch(err){notice=err.message;render()}}
const selected=draftFor(r);
const dock=btn(selected?.type==='annual'?guide.advance:selected?'Revoir et confirmer':'Choisir ma réponse · '+r.year,()=>{
 if(current()!==r)return;
 if(selected?.type==='annual')playChoice(selected.index);
 else jumpTo(main.querySelector?.(selected?'.branch-confirm':'.choice-intro')??guide.decision);
},'year-dock');
dock.append(el('small','',selected?selected.label:'Décision obligatoire · 1 sur 2'));
p.append(dock);
function cancelDecision(){pendingDecision=null;focusDecision=false;render();jumpTo(main.querySelector?.('.annual-heading')??main)}
e.choices.forEach((c,i)=>{
 if(c.familyAction==='partner'&&(activePerson(r).partnerId||r.love?.some(x=>x.actorId===r.actorId))){
  para(p,'Retrouve les rencontres et le couple dans « Vie sociale ».','muted');return;
 }
 const branch=['death','widow'].includes(c.familyAction);
 const b=btn('',()=>{
  pendingDecision={runId:r.id,actorId:r.actorId,year:r.year,index:i,label:c.label,type:branch?'branch':['child','expand'].includes(c.familyAction)?'child':'annual'};
  focusDecision=true;render();
 },'choice'+(branch?' branch':''));
 b.setAttribute('aria-pressed',String(selected?.index===i));

 put(b,el('b','',String.fromCharCode(65+i)+'.'),document.createTextNode(c.label));
 if(c.daily)b.append(el('small','memory-hint','Ta scène de vie · '+e.scene.text));
 for(const note of c.notes??[])b.append(el('small','personality-note',note));
 if(c.tendency)b.append(el('small','direction-note','Favorise · '+c.tendency.toLowerCase()));
 let costs=Object.entries(c.min||{}).map(([k,v])=>k==='reserve'&&monetary(r)?'Caisse · '+amountText(r,v)+' minimum':labels[k]+' : '+v+' minimum');if(c.requires&&requirementText[c.requires])costs.push(requirementText[c.requires]);if(c.minAge)costs.push(c.minAge+' ans minimum');if(c.estate?.kind==='earn'&&currentCareer&&!currentCareer.paused)costs.push('Revenu du métier : '+formatMoney(currentCareer.pay));else if(c.estate?.amount)costs.push((c.estate.kind==='earn'?'Épargne +':c.estate.kind==='buy'?'Achat ':c.estate.kind==='credit'?'Crédit ':'Remboursement jusqu’à ')+formatMoney(c.estate.kind==='earn'?recoveryPay(r,r.actorId,c.estate.amount):c.estate.amount));if(costs.length)b.append(el('small','',costs.join(' · ')));const effects=choiceEffects(r,c);if(effects.length)b.append(effectChips(effects));if(c.object)b.append(el('small','memory-hint','Souvenir · '+c.object));if(annualLongRule(e.year,e.title,c.label))b.append(el('small','memory-hint','Ce choix aura un écho dans quelques années.'));b.disabled=!available(r,c);p.append(b)});
if(selected){
 const summary=el('div','year-confirm');
 put(summary,el('strong','','Ton choix · '+e.choices[selected.index].label),el('p','','La confirmation clôture '+r.year+' pour toute la famille.'));
 const projection=annualPlan(r,selected.index);
 if(selected.type==='annual'){
  para(summary,'Étape 2 sur 2 · Valider mon année','kicker');
  if(projection.money)para(summary,'Caisse prévue · '+formatMoney(projection.balance),'muted');
  put(summary,btn(guide.advance,()=>playChoice(selected.index),'advance-year'),btn('Modifier mon choix',cancelDecision,'secondary'));
 }else para(summary,'Après confirmation · '+guide.advance);
 const effects=netEffects(r,projection.changes);
 const changes=el('div','projected-effects');
 put(changes,el('h3','','Bilan personnel prévu · '+r.name));
 if(effects.length)changes.append(effectChips(effects));else para(changes,'Aucune variation nette des indices personnels.','muted');
 para(changes,'Prévision de l’année entière, y compris les activités prévues et les plafonds.'+(r.risks||r.lifeFrom!==undefined?' Hors aléas imprévisibles.':''),'muted');
 summary.append(changes,annualBudget(projection),planList(projection,true));
 if(guide.list.children.length)summary.append(btn('Revoir les activités de '+r.year,()=>jumpTo(guide.list.parentElement??guide.box),'secondary'));
 p.append(summary);guide.setConfirmation(summary);if(focusDecision&&selected.type==='annual')jumpTo(summary);
}
if(selected?.type==='branch'){
 const a=el('div','branch-confirm'),death=e.choices[selected.index].familyAction==='death';
 put(a,el('strong','','Confirmer cette branche de récit ?'),el('p','','Il s’agit d’un décès fictif, pas d’un choix de mourir du personnage. Rien ne sera enregistré avant confirmation.'));
 if(death){
  const candidates=successorCandidates(r);
  if(!candidates.some(q=>q.id===selected.successorId))selected.successorId=candidates[0].id;
  const picker=select(candidates.map(q=>[q.id,q.name+' · '+personAge(r,q)+' ans · '+(q.parents.includes(r.actorId)?'Enfant':'Génération '+generationOf(r,q))]));
  picker.value=selected.successorId;field(a,'Avec qui poursuivre en '+(r.year+1)+' ?',picker);
  const info=el('p','muted');
  function describe(){selected.successorId=picker.value;const f=candidates.find(q=>q.id===picker.value);info.textContent=f?jobSummary(r,f)+' · '+formatMoney(f.cash)+' d’épargne actuelle. Le personnage choisi ne reçoit pas davantage d’héritage.':''}
  picker.addEventListener('change',describe);describe();a.append(info);
 }
 const preview=successionPreview(r,selected.index,death?selected.successorId:undefined);
 if(preview){
  title(a,'Prévision de la succession de '+r.family.find(q=>q.id===preview.record.personId).name,'h3');
  para(a,'Estimation après les choix et activités prévus cette année. Reviens ici si tu modifies une action.','muted');
  a.append(successionCard(r,preview,{preview:true}));
 }
 const row=el('div','row');put(row,btn('Confirmer la branche',()=>playChoice(selected.index,undefined,death?selected.successorId:undefined)),btn('Annuler',cancelDecision,'secondary'));a.append(row);p.append(a);guide.setConfirmation(a);if(focusDecision)jumpTo(a);
}
if(selected?.type==='child'){
 const candidate=childIdentity(r),panel=el('div','branch-confirm'),form=el('form'),given=el('input');
 title(panel,'Choisir le prénom de l’enfant','h3');
 para(panel,(candidate.sex==='f'?'Fille':'Garçon')+' · '+candidate.year+(candidate.surname?' · '+candidate.surname:' · patronyme non renseigné'));
 given.required=true;given.maxLength=40;given.value=selected.givenName??candidate.givenName;field(form,'Prénom',given);given.addEventListener('input',()=>{selected.givenName=given.value});
 form.append(btn('Autre prénom d’époque',()=>{given.value=generateGiven(candidate.sex,Math.min(candidate.year,1939),r.region);selected.givenName=given.value},'secondary'));
 const error=el('p','error');error.hidden=true;error.setAttribute('role','alert');form.append(error);
 const row=el('div','row'),confirm=el('button','','Confirmer la naissance');confirm.type='submit';
 put(row,confirm,btn('Annuler',cancelDecision,'secondary'));form.append(row);
 form.addEventListener('submit',event=>{event.preventDefault();const index=selected.index;try{childIdentity(r,given.value);playChoice(index,given.value)}catch(e){error.textContent=e.message;error.hidden=false}});
 panel.append(form);p.append(panel);guide.setConfirmation(panel);if(focusDecision)jumpTo(panel);
}
focusDecision=false;para(p,'Les décisions confirmées sont enregistrées automatiquement.','muted');if(history)p.append(history);p.append(riskPanel(r),guide.domains,...rest);if(r.family.some(f=>f.id!==r.actorId&&canPlay(r,f))){p.append(btn('Changer de personnage dans la famille',()=>go('family'),'secondary'));}}
function jobSummary(r,f){
 const {work,training}=occupation(r,f.id);
 if(training)return 'En formation · '+jobName(training.job,f.sex)+' ('+training.finish+')';
 if(work){const pace=workMode(r,f.id);return (pace==='retired'?'Retiré du travail · ':pace==='reduced'?'Activité réduite · ':'Métier · ')+jobName(work.job,f.sex);}
 const age=Math.min(r.year,lastYear(r))-f.birthYear;
 if(age<6)return 'Petite enfance';
 if(age<schoolEnd(Math.min(r.year,lastYear(r))))return 'Instruction primaire';
 return f.track==='enfance'?'Projet à définir':'Orientation · '+trackName(f.track);
}
function educationPanel(r,f){
 const own=f.id===r.actorId,age=personAge(r,f),goal=aspirationOf(r,f.id),opts=educationOptions(r,f.id),canGoal=goalAvailable(r,f.id),learning=own?learningProfile(r,f.id):null;
 const history=(r.education??[]).filter(e=>e.targetId===f.id);
 if(!f.stats||(!opts.length&&!canGoal&&!history.length&&!learning&&(age<6||age>20||!living(f))))return null;
 const panel=el('details','album-cards education-panel');
 panel.append(el('summary','',own?'Mes apprentissages et aspirations':f.name+' · Éducation et avenir'));
 panel.open=history.some(e=>e.year===r.year);
 if(learning){para(panel,(learning.finish>r.year?'Formation en cours · ':'Métier exercé · ')+jobName(learning.job,f.sex));para(panel,'Projet actuel · '+(careerProject(r,f.id)??learning.job.sector));}
 if(goal.own)para(panel,(learning?'Aspiration enregistrée · ':'Souhait scolaire · ')+aspirationName(goal.own.value),learning?'muted':undefined);
 if(goal.suggestion)para(panel,'Conseil familial : '+aspirationName(goal.suggestion.value)+' · '+r.family.find(p=>p.id===goal.suggestion.actorId).name,'muted');
 if(!learning&&!goal.own&&!goal.suggestion&&age>=10)para(panel,'Aucun projet déclaré.','muted');
 const update=action=>{try{
  const live=current();if(live.id!==r.id)throw Error('Partie modifiée.');
  const next=action(live);notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))lastOutcome=false;render();
  if(view==='children')for(const card of main.querySelectorAll?.('details')??[])if(card.foldKey===f.id)card.open=true;
 }catch(e){notice=e.message;render()}};
 if(opts.length){
  para(panel,learning?'Perfectionnement dans ce métier · une action par année, sans avancer le calendrier.':'Accompagnement scolaire ponctuel · une action par année, sans avancer le calendrier.','muted');
  for(const a of opts){
   const b=btn(a.label,()=>update(live=>supportEducation(live,r.year,r.actorId,f.id,a.id)),'secondary');
   b.disabled=!a.available;
   const effects=Object.entries(a.delta).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v);
   if(a.cost)effects.push('Coût −'+amountText(r,a.cost)+(a.available?'':' (insuffisantes)'));
   if(a.jobId)effects.unshift(jobName(jobs.find(j=>j.id===a.jobId),r.sex));
   b.append(el('small','',effects.join(' · ')));panel.append(b);
  }
 }else if(history.some(e=>e.kind==='support'&&e.year===r.year))para(panel,'Accompagnement déjà enregistré cette année.','muted');
 else if(age>=6&&age<=20&&!r.ended)para(panel,'Accompagnement indisponible cette année.','muted');
 if(canGoal){
  const selection=select(aspirations.map(v=>[v,aspirationName(v)]));
  selection.value=(own?(learning?careerProject(r,f.id):goal.own?.value):goal.suggestion?.value)??'libre';
  field(panel,own?(learning?'Mon prochain projet professionnel':'Mon secteur souhaité'):'Secteur à suggérer',selection);
  panel.append(btn(own?'Enregistrer mon aspiration':'Conseiller cette orientation',()=>update(live=>setAspiration(live,r.year,r.actorId,f.id,selection.value)),'secondary'));
  para(panel,own?(learning?'Tu peux évoluer vers un autre secteur sans perdre ta formation ni ton métier actuel.':'Ce souhait actualise le secteur de ton projet. Ta formation et ton métier sont conservés.'):'Le conseil ne remplace jamais le projet personnel de l’enfant.','muted');
 }
 if(history.length&&view==='children'){
  const log=el('details','album-cards');log.append(el('summary','','Historique éducatif'));
  for(const e of [...history].reverse())para(log,e.year+' · '+educationRecordText(r,e),'muted');
  panel.append(log);
 }
 return panel;
}
function trackName(track){
 return {etudes:'Études',atelier:'Atelier',foyer:'Foyer',enfance:'Non définie'}[track];
}
const yearsText=n=>n+(n===1?' an':' ans');
function pathHistory(r,f,path,year){
 const school=[],trade=[];
 for(const j of r.journal){
  if(j.actorId!==f.id)continue;
  const age=j.year-f.birthYear;
  const event=currentEvent({...r,ended:false,year:j.year,age,chapter1940:j.year>=1940});
  const choice=event?.choices.find(c=>c.label===j.choice);
  if(choice?.track||choice?.career){
   school.push([j.year,'Orientation du récit',j.choice]);
  }else if(age>=6&&age<schoolEnd(j.year)&&(choice?.delta?.savoir>0||choice?.delta?.habilete>0)){
   school.push([j.year,'Apprentissage',j.choice]);
  }
 }
 for(const e of r.education??[])if(e.targetId===f.id){
  school.push([e.year,e.kind==='support'?'Accompagnement':e.actorId===f.id?'Projet personnel':'Conseil familial',educationRecordText(r,e)]);
 }
 for(const [i,e] of path.entries()){
  const name=jobName(e.job,f.sex);
  trade.push([e.year,'Inscription · '+name,e.job.course+' · '+yearsText(e.job.years)]);
  if(e.interrupted)trade.push([path[i+1].year,'Formation interrompue · '+name,'Nouvelle inscription avant la fin du cursus.']);
  else if(e.finish<=year)trade.push([e.finish,'Début du métier · '+name,e.job.sector]);
 }
 for(const e of r.careerEvents?.entries??[])if(e.actorId===f.id){
  const words=careerRecordText(e);
  trade.push([e.year,words.title,words.choice]);
 }
 for(const e of r.trade??[])if(e.actorId===f.id&&['raise','independent','search'].includes(e.action)){
  trade.push([e.year,tradeLabels[e.action],jobName(jobs.find(j=>j.id===e.jobId),f.sex)]);
 }
 function timeline(label,entries,empty){
  const d=fold(label+(entries.length?' · '+entries.length+' étape'+(entries.length===1?'':'s'):''),false,'path-history');
  if(!entries.length)para(d,empty,'muted');
  const list=el('ol','path-steps');
  for(const [date,heading,detail] of entries.sort((a,b)=>a[0]-b[0])){
   const body=el('div');
   put(body,el('strong','',heading),el('p','',detail));
   list.append(put(el('li'),el('time','',String(date)),body));
  }
  d.append(list);return d;
 }
 return [timeline('Parcours scolaire et orientation',school,'Les apprentissages et les décisions d’orientation de ce personnage apparaîtront ici.'),
  timeline('Parcours professionnel',trade,'Aucune inscription à une formation professionnelle pour le moment.')];
}
function professionalPanel(r,career){
 const v=tradeView(r);
 if(!v)return null;
 const card=el('div','path-state trade-panel');
 const launching=v.current==='independent'||r.careerEvents?.entries.some(t=>t.year===r.year&&t.actorId===r.actorId&&careerRecordText(t).enterprise);
 const status=v.current==='search'?'En remplacement':v.unemployed?'En recherche d’emploi':v.owner?'À mon compte':launching?'Installation en cours':'En poste';
 title(card,'Vie professionnelle · '+status,'h3');
 const last=career.records.at(-1);
 if(last)para(card,'Dernier revenu · '+formatMoney(last.amount)+' en '+last.year,'muted');
 const meter=el('progress','course-progress');
 meter.max=100;meter.value=v.score;meter.setAttribute('aria-label','Réputation professionnelle');
 put(card,el('strong','','Réputation professionnelle · '+v.score+'/100'),meter);
 para(card,'+3 par année rémunérée dans ce métier. Une reconversion ouvre un nouveau parcours.','muted');
 if(v.owner||v.raised)para(card,v.owner?'Activité indépendante · +25 %':'Augmentation acquise · +10 %','house-effect');
 if(!v.current&&v.unemployed)para(card,'Si tu ne trouves pas de remplacement, aucun salaire ne sera versé pour ce métier cette année.','muted');
 if(v.current){
  const effect={search:'50 % de la rémunération habituelle cette année.',extra:'Le supplément de 8 % est compris dans la prévision.',service:'+6 de réputation l’an prochain.',raise:'+10 % dès l’an prochain dans cet emploi.',independent:'Investissement de '+formatMoney(1500)+'. Hausse de 25 % dès l’an prochain.'};
  para(card,tradeLabels[v.current]+' · '+effect[v.current],'house-effect');
 }else if(v.waiting)para(card,'Consulte l’interruption d’activité ci-dessous pour choisir comment retrouver du travail.');
 else{
  para(card,'Un choix facultatif pour '+r.year,'kicker');
  para(card,v.unemployed?'Une place se libère pour quelques mois.':v.scene);
  const plans=v.options.filter(o=>['raise','independent'].includes(o.id));
  const projects=fold(plans.length===1?plans[0].label:'Salaire et installation à mon compte',false);
  for(const o of v.options){
   const later=['raise','independent'].includes(o.id);
   const target=later?projects:card;
   const button=btn(o.label,()=>{
    if(current()!==r)return;
    try{updateFamily(takeTradeAction(r,r.year,r.actorId,o.id))}
    catch(error){notice=error.message;render()}
   },'secondary');
   button.disabled=!!o.blocked;
   target.append(button);
   para(target,(o.cost?'Coût personnel de '+formatMoney(o.cost)+' · épargne de '+formatMoney(activePerson(r).cash)+' · ':'')+o.effect+(o.blocked?' · '+o.blocked:''),'muted');
  }
  if(plans.length)card.append(projects)
 }
 if(v.history.length){
  const log=fold('Décisions dans ce métier ('+v.history.length+')');
  for(const t of [...v.history].reverse())para(log,t.year+' · '+tradeLabels[t.action]);
  card.append(log);
 }
 return card;
}
function jobPicture(job,sex,variant=''){
 const picture=el('img','job-picture'+(variant?' '+variant:''));
 picture.src='cartes/metiers/'+job.id+'.webp';picture.alt='Illustration du métier : '+jobName(job,sex);
 picture.loading='lazy';picture.width=384;picture.height=256;
 return picture;
}
function professions(){
 const r=current();if(!r){go('home');return}
 const f=activePerson(r),year=Math.min(r.year,lastYear(r)),path=pathFor(r),{work,training}=occupation(r);
 const age=year-f.birthYear,career=careerStatus(r),project=careerProject(r),engaged=!!(training||work);
 const p=section('Études et métier');
 para(p,year+' · '+f.name+' · '+yearsText(age),'kicker');
 const state=el('div','path-state'),future=educationPanel(r,f);
 const accessible=projectJobs(r).filter(j=>!access(r,j).errors.length).length;
 const summary=training?'En formation · '+jobName(training.job,f.sex):jobSummary(r,f);
 title(state,summary,'h3');
 if(training||work)state.append(jobPicture((training??work).job,f.sex,'job-state-image'));
 if(training){
  const progress=el('progress','course-progress');
  progress.max=training.job.years;progress.value=year-training.year;
  progress.setAttribute('aria-label','Années de formation terminées');
  put(state,el('p','',training.job.course+' · '+training.year+' → '+training.finish),progress);
  para(state,yearsText(training.finish-year)+' avant de commencer le métier. La formation avance à chaque changement d’année.');
  if(work)para(state,'Métier conservé pendant la reconversion · '+jobName(work.job,f.sex));
 }
 if(career){
  const artistic=artistExperience(work.jobId,career.experience);
  para(state,(artistic??career.grade.name)+' · '+yearsText(career.experience)+' d’expérience');
  if(!r.ended){
   para(state,career.mode==='retired'?'Retiré du travail rémunéré · aucune pension automatique.':career.paused?'Revenu du métier suspendu pendant la mobilisation.':'Revenu prévu en '+year+' · '+formatMoney(career.pay)+(career.mode==='reduced'?' · activité réduite':''));
   if(!career.paused&&career.capacity<100)para(state,'Capacité de travail liée aux jauges en début d’année : '+career.capacity+' % du revenu prévu. Le repos permet de récupérer.','house-effect');
   if(!career.paused&&career.recoveryPercent<100){para(state,'Convalescence et capacité de travail · '+formatMoney(career.pay)+' au lieu de '+formatMoney(career.normalPay)+' cette année.','house-effect');state.append(btn('Adapter ma reprise',()=>go('care'),'secondary'));}
   if(paceOptions(r).length)state.append(btn('Adapter mon rythme de travail',()=>go('life-stages'),'secondary'));
   if(career.grade.next!==null)para(state,'Prochaine promotion après '+yearsText(career.grade.next-career.experience)+' de travail rémunéré.','muted');
   else para(state,'Dernier échelon atteint.','muted');
   if(career.specialty)para(state,'Spécialité · '+career.specialty.label+' · '+(career.specialty.payPercent>100?'+10 % de revenu, +6 % du temps':'6 % du temps libéré'),'house-effect');
   const special=specialtyOptions(r);if(special.length){title(state,'Choisir une spécialité','h3');para(state,'Après trois années rémunérées dans ce métier, une spécialité est choisie pour ce parcours.','muted');for(const o of special)state.append(btn(o.label+(o.payPercent>100?' · +10 % revenu / +6 % temps':' · 6 % de temps libéré'),()=>{if(current()===r)updateFamily(selectSpecialty(r,r.year,r.actorId,o.type))},'secondary'));}
  }
 }
 if(!work&&!training&&!['inconnu','enfance'].includes(f.career))para(state,'Activité du récit · '+careers[f.career]);
 if(f.track!=='enfance'&&(training||work))para(state,'Orientation du récit · '+trackName(f.track),'muted');
 const art=artContext((training??work)?.jobId,year);if(art)para(state,art,'muted');
 if(project)para(state,'Projet professionnel · '+project);
 p.append(state);
 if(career&&!r.ended){
  const panel=professionalPanel(r,career);if(panel)p.append(panel);
 }else if(!engaged&&!r.ended&&age>=18&&extraJobs(r,f).length){
  state.append(btn('Chercher un travail sans formation',()=>go('household'),'secondary'));
 }
 const offer=careerEventPanel(r);if(offer)p.append(offer);
 const next=el('div','path-next'),actions=el('div','path-actions');
 next.append(el('strong','',r.ended?'Fin du chapitre':'Prochaine étape'));
 if(r.ended)para(next,'Tu peux consulter ton parcours et les métiers. Les inscriptions sont closes.');
 else if(!engaged&&r.actorId==='p0'&&year===1897){
  para(next,'Choisis entre études, atelier et foyer dans la décision de 1897. Pour apprendre un métier précis, inscris-toi séparément à sa formation.');
  actions.append(btn('Aller au choix d’orientation',()=>{go('game');const dest=main.querySelector?.('.annual-heading');if(dest)jumpTo(dest)}));
 }else if(age<6)para(next,'Les apprentissages commencent à 6 ans, en '+(f.birthYear+6)+'.');
 else if(age<schoolEnd(year)){
  const threshold=schoolEnd(f.birthYear+13);
  para(next,r.actorId==='p0'?'En 1897, à 13 ans, tu choisiras ton orientation dans « Ma vie ».':'Les formations peuvent commencer à partir de '+yearsText(threshold)+', selon leurs conditions.');
 }else if(training)para(next,'Ta formation se poursuit automatiquement chaque année. Tu peux suivre ta progression ci-dessus.');
 else if(work)para(next,career.mode==='retired'?'Tu as conservé tes qualifications. Tu peux reprendre ton métier dans Les étapes de ma vie.':career.mode==='reduced'?'Tu exerces à rythme réduit. Reprends le rythme habituel avant une nouvelle formation.':career.paused?'Ton activité est suspendue pendant la mobilisation.':'Tu exerces déjà un métier. Une reconversion reste possible en conservant ton emploi pendant la formation.');
 else if(!project)para(next,'Choisis un secteur pour découvrir les métiers qui correspondent à ton projet.');
 else para(next,accessible?'Choisis une formation dans ton secteur. Ton inscription laisse la décision annuelle disponible.':'Aucune formation accessible dans ton projet cette année. Consulte les conditions de chaque métier.');
 if(future&&!r.ended&&(goalAvailable(r,f.id)||educationOptions(r,f.id).some(o=>o.available))){
  actions.append(btn(learningProfile(r,f.id)?'Mes apprentissages professionnels':'Mes choix scolaires',()=>jumpTo(future),'secondary'));
 }
 const panel=fold(project?'Métiers de mon projet · '+project:'Mon projet professionnel',false,'catalogue');
 if(!engaged&&accessible)actions.append(btn('Voir '+accessible+' formation'+(accessible===1?' accessible':'s accessibles'),()=>showJobs('yes')));
 if(project)actions.append(btn('Voir les métiers de mon projet',()=>showJobs('all'),'secondary'));
 if(!r.ended&&age>=10)actions.append(btn(project?'Changer de parcours professionnel':'Définir mon projet professionnel',()=>showJobs('all',true),'secondary'));
 next.append(actions);p.append(next);
 p.append(infoControls(p));
 if(future)p.append(future);
 const [school,professional]=pathHistory(r,f,path,year);
 put(p,school,professional);
 const paid=(r.professional?.entries??[]).filter(e=>e.actorId===f.id);
 if(career||paid.length){
  const paylog=fold('Historique des revenus professionnels');
  if(career?.factors.business>100)para(paylog,'Activité indépendante · +25 % de revenu de base');
  if(r.trade?.some(t=>t.actorId===f.id&&t.year===r.year&&t.action==='search'))para(paylog,'Remplacement · 50 % du revenu habituel');
  else if(career&&career.factors.event!==100)para(paylog,'Événement de cette année · '+career.factors.event+' % du revenu habituel');
  if(!r.ended&&work&&r.careerEvents?.entries.some(e=>e.actorId===f.id&&e.jobId===work.jobId&&e.startYear===work.year&&e.year===r.year&&careerRecordText(e).enterprise))para(paylog,'Activité indépendante lancée · bonus à partir de l’année prochaine.');
  if(!paid.length)para(paylog,'Aucun revenu professionnel enregistré.');
  for(const entry of [...paid].reverse())para(paylog,entry.year+' · '+jobName(jobs.find(j=>j.id===entry.jobId),f.sex)+' · +'+formatMoney(entry.amount));
  p.append(paylog);
 }
 if(careerLife(r)&&!r.ended&&age>=6&&age<18&&childOptions(r,f,f).length)p.append(btn('Mes activités de jeunesse',()=>go('household'),'path-link'));
 if(project||(!r.ended&&age>=10))p.append(panel);
 let changing=false;
 const editor=el('div','project-editor'),tools=el('div','grid'),search=el('input');
 const sector=select([['','Choisir un secteur'],...aspirations.filter(v=>v!=='libre').map(v=>[v,v])]);
 field(editor,'Secteur du projet professionnel',sector);
 para(editor,'Explorer un secteur ou enregistrer un projet conserve ta situation actuelle. Seule une nouvelle inscription confirmée change ta formation.','muted');
 const confirmProject=btn('Enregistrer ce projet',()=>{
  try{
   if(current()!==r||!changing||confirmProject.disabled)return;
   const n=setCareerProject(r,year,f.id,sector.value);
   notice='';if(save(runs.map(x=>x.id===n.id?n:x),n.id))go('jobs');else render();
  }catch(err){notice=err.message;render()}
 });
 put(editor,confirmProject,btn('Annuler le changement',()=>{if(project)showJobs('all');else go('jobs')},'secondary'));
 editor.hidden=true;panel.append(editor);
 search.type='search';search.placeholder='Nom du métier';field(tools,'Rechercher un métier',search);
 const mode=select([['all','Métiers du secteur'],['yes','Formations accessibles'],['no','Conditions à remplir']]);field(tools,'Disponibilité',mode);panel.append(tools);
 const count=el('p','muted'),grid=el('div','job-grid');count.setAttribute('aria-live','polite');put(panel,count,grid);
 const normalize=x=>x.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
 function fill(){
  grid.replaceChildren();let total=0;
  const area=changing?sector.value:project;
  confirmProject.disabled=!area||area===project;
  tools.hidden=!area;
  if(!area){count.textContent='Choisis un secteur pour voir ses métiers.';return}
  const matching=changing?jobsForYear(year).filter(j=>j.sector===area):projectJobs(r);
  for(const j of matching){
   const {errors,age,need,away}=access(r,j),ok=!errors.length;
   if(mode.value==='yes'&&!ok||mode.value==='no'&&ok||!normalize(j.names+' '+j.sector).includes(normalize(search.value.trim())))continue;
   total++;const label=jobName(j,f.sex),d=el('details','job-card'),summary=el('summary','job-summary'),words=el('div','job-summary-words');
   put(words,el('strong','',label),el('span',ok?'job-ok':'muted',(ok?'Accessible':errors[0])+' · '+yearsText(j.years)));put(summary,jobPicture(j,f.sex),words);d.append(summary);
   para(d,j.description);para(d,j.sector+' · '+j.course+' · '+j.years+' ans');
   para(d,'Revenu de départ : '+formatMoney(wageAt(r,basePay(j.id),year))+' / an');
   const checks=el('ul','job-checks');
   function requirement(label,enough){
    checks.append(el('li',enough?'met':'missing',(enough?'Acquis · ':'À atteindre · ')+label));
   }
   requirement('Âge '+yearsText(year-f.birthYear)+' / '+yearsText(age),year-f.birthYear>=age);
   if(j.knowledge)requirement('Instruction '+r.stats.savoir+' / '+j.knowledge,r.stats.savoir>=j.knowledge);
   if(j.skill)requirement('Savoir-faire '+r.stats.habilete+' / '+j.skill,r.stats.habilete>=j.skill);
   if(need)requirement('Fonds '+amountText(r, funds(r))+' / '+amountText(r,need)+' ou relations '+r.stats.liens+' / 60',funds(r)>=need||r.stats.liens>=60);
   d.append(checks);
   if(ok&&(!engaged||changing))para(d,'Début du métier en '+(year+j.years)+' si tu t’inscris cette année.');
   if(away)para(d,'Déplacement pour se former, inclus dans le seuil financier.','muted');
   for(const reason of errors.slice(1))if(!/^(Âge minimum|Instruction |Savoir-faire |Réserves |Fonds )/.test(reason))para(d,reason,'muted');
   if(ok&&(!engaged||changing)){const controls=el('div');d.append(controls);controls.append(btn('Choisir cette formation',()=>{
    const check=el('div','branch-confirm');para(check,label+' · '+year+' → '+(year+j.years));
    if(area!==project)para(check,'Nouveau projet · '+area);
    if(training)para(check,'Cette inscription interrompt ta formation de '+jobName(training.job,f.sex)+' prévue jusqu’en '+training.finish+'.');
    if(work)para(check,'Tu conserves ton métier de '+jobName(work.job,f.sex)+' pendant la formation.');
    put(check,btn(engaged?'Confirmer la réorientation':'Confirmer mon choix',()=>{try{
     if(current()!==r||!Array.from(grid.children).includes(d)||controls.lastChild!==check||(engaged&&!changing)||area!==(changing?sector.value:project))return;
     const live=area===project?r:setCareerProject(r,year,f.id,area);
     const next=enroll(live,r.year,r.actorId,j.id);notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))go('jobs');else render()}catch(err){notice=err.message;render()}}),btn('Annuler',()=>{controls.replaceChildren(start)},'secondary'));controls.replaceChildren(check);
   }));const start=controls.lastChild}
   grid.append(d);
  }
  count.textContent=area+' · '+(total?total+' sur '+matching.length:'Aucun résultat. Essaie un autre filtre.');
 }
 function showJobs(filter,edit=false){
  changing=edit;editor.hidden=!edit;sector.value=project??'';
  panel.children[0].textContent=edit?'Projet professionnel · choix du secteur':'Métiers de mon projet · '+project;
  mode.value=filter;search.value='';fill();jumpTo(panel);
 }
 search.addEventListener('input',fill);
 sector.addEventListener('change',()=>{search.value='';mode.value='all';fill()});
 mode.addEventListener('change',fill);
 if(view!=='jobs-available'){
  if(!project&&!r.ended&&age>=10){changing=true;editor.hidden=false}
  fill();
 }
 const refs=fold('Règles du jeu et repères historiques');p.append(refs);
 para(refs,'Une inscription par année et par personnage. Les seuils financiers ne sont pas des frais. La formation commence à l’inscription et mène automatiquement au métier à la date indiquée.');
 para(refs,'Les salaires en francs sont simulés. Chaque année, la rémunération du métier remplace le revenu générique après la décision annuelle. Seules les années rémunérées comptent pour les promotions.');
 para(refs,'Les illustrations des métiers sont des cartes postales fictives générées pour le jeu, et non des photographies d’archives.');
 para(refs,'Les durées, seuils et déplacements sont des règles de jeu. Les diplômes et recrutements sont simplifiés. Le modèle ne reproduit pas toutes les inégalités d’accès de l’époque.');
 for(const [name,url] of [
 ['Instruction primaire et loi de 1936','https://www.education.gouv.fr/sites/default/files/imported_files/document/loi_sur_l_instruction_primaire_obligatoire_du_9_aout_1936_569407.pdf'],
 ['Travail des enfants et loi de 1892','https://www.archivespasdecalais.fr/encadrer-le-travail-des-enfants'],
 ['Repères historiques du cinéma','https://histoiredesarts.culture.gouv.fr/Fiches-reperes/Cinema'],
 ['Histoire de l’école de danse','https://www.operadeparis.fr/artistes/ecole-de-danse/histoire'],
 ['Population active et professions en 1906','https://www.bnsp.insee.fr/ark%3A/12148/bc6p06z1nr7.pdf#page=15'],
 ['Formation professionnelle et apprentissage','https://media.education.gouv.fr/file/77/9/20779.pdf'],
 ['Médecine, chirurgie dentaire et sages-femmes en 1892','https://education.persee.fr/doc/revin_1775-6014_1893_num_25_1_2916'],
 ['Madeleine Brès, docteure en médecine en 1875','https://catalogue.bnf.fr/ark%3A/12148/cb10521235w'],
 ['Accès des femmes à la gendarmerie','https://www.gendarmerie.interieur.gouv.fr/gendinfo/histoire/1983-2023-40e-anniversaire-de-l-entree-des-femmes-dans-les-corps-des-sous-officiers-et-des-officiers-de-gendarmerie'],
 ['Ouverture du métier de sage-femme aux hommes','https://www.senat.fr/rap/r03-448/r03-448_mono.html']]){const line=el('p');link(line,url,name);refs.append(line)}
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'));
 if(view==='jobs-available')showJobs(project?'yes':'all',!project);
}
function neighbourPanel(r,locals){
 const score=localStanding(r),friends=locals.filter(t=>t.score>=60).length,rivals=locals.filter(t=>t.score<20).length;
 const box=fold('Réputation locale · '+score+'/100',false,'neighbour-panel');
 const grid=el('div','annual-metrics');
 for(const [label,value] of [['Amitiés',friends],['Rivalités',rivals],['Énergie',r.stats.energie]]){
  const cell=el('div','annual-metric');
  put(cell,el('span','',label),el('strong','',String(value)));grid.append(cell);
 }
 box.append(grid);
 para(box,'Chaque personnage commence à 50. Les services et les réconciliations améliorent sa réputation auprès des habitants. Une dispute publique lui fait perdre 8 points.');
 para(box,'Une amitié commence à 60 d’affinité. En dessous de 20, une rivalité s’installe. Tu peux alors proposer de faire la paix.');
 para(box,'Pour demander de l’aide, il faut '+(score>=60?'45 d’affinité grâce à ta réputation.':'60 d’affinité, ou 45 si ta réputation atteint 60.')+' Un service rendu suffit dès 20 d’affinité. Après une demande, attends trois ans ou rends un nouveau service.');
 const past=(r.relations?.entries??[]).filter(e=>e.actorId===r.actorId&&e.energyBefore!==undefined);
 if(past.length){
  const log=fold('Souvenirs de voisinage · '+past.length);
  for(const entry of past.reverse())log.append(relationEntry(r,entry));
  box.append(log);
 }
 return box;
}
function relationEntry(r,record){
 const info=relationRecordText(r,record),entry=el('article','entry');
 const contact=contactAt(r,record.actorId,record.targetId,record.year);
 if(contact)entry.append(portraitImage(contact,record.year,'contact-memory',r.family));
 entry.className+=' contact-entry';
 put(entry,el('h3','',record.year+' · '+info.actor+' et '+info.target),el('p','',info.label),el('p','muted',info.reply+' · Affinité '+record.before+' → '+record.after));
 if(record.energyBefore!==undefined){
  const score=localStanding({...r,relations:{entries:r.relations.entries.slice(0,r.relations.entries.indexOf(record)+1)}},record.actorId);
  para(entry,'Énergie '+record.energyBefore+' → '+record.energyAfter+' · Réputation locale '+score+'/100','muted');
 }
 return entry;
}
function lovePanel(r,p){
 const story=loveState(r),year=Math.min(r.year,lastYear(r)),last=story.memories.at(-1);
 const box=el('section','romance'),who=story.contact??story.partner;
 if(!story.partner)title(box,'Rencontres et couple','h3');
 p.append(box);
 if(year-activePerson(r).birthYear<romanceAge(r,year)){para(box,'Les rencontres amoureuses commencent à '+romanceAge(r,year)+' ans.','muted');return}
 const profile=(c,info)=>{
  const row=el('div','love-profile'),bio=el('div');
  put(bio,el('strong','',c.name),el('p','',yearsText(year-c.birthYear)+(c.trade?' · '+c.trade:'')));
  if(c.character)para(bio,c.character,'muted');
  para(bio,bondText(r,c),'bond-note');
  if(info)para(bio,info,'muted');
  put(row,portraitImage(c,year,'family-portrait',r.family),bio);return row;
 };
 const act=(action,place)=>{
  try{
   if(current()!==r)return;
   const n=loveChoice(r,year,r.actorId,action,place);
   notice='';
   if(save(runs.map(x=>x.id===n.id?n:x),n.id))render();else render();
  }catch(e){notice=e.message;render()}
 };
 if(who){
  const status=story.partner?'Mariage en '+who.joinedYear:{meeting:'Premiers échanges',couple:'En couple',engaged:'Fiançailles'}[story.stage];
  if(story.partner){
   para(box,status+' · '+story.partner.name,'muted');
   box.append(characterSheet(r,story.partner));para(box,bondText(r,story.partner),'bond-note');
  }else box.append(profile(who,status));
  if(story.contact){
   for(const [label,value] of [['Ton attirance',story.mine],['Son attirance',story.theirs]]){
    const gauge=el('meter');gauge.min=0;gauge.max=100;gauge.value=value;
    box.append(put(el('label','love-score'),el('span','',label+' · '+value+'/100'),gauge));
   }
   if(!r.ended&&!story.used&&story.stage==='meeting')para(box,story.mine<55?'Une lettre ou un rendez-vous vous aidera à mieux vous connaître.':'Tu peux déclarer tes sentiments. L’autre personne peut avoir besoin de temps.','muted');
   if(!r.ended&&!story.used&&story.stage==='couple')para(box,'Vous pouvez vous fiancer à partir de 21 ans pour chacun, lorsque les sentiments sont assez forts des deux côtés.','muted');
  }
 }else para(box,partnerOf(r)?.deathYear?'Après le deuil, tu peux choisir de refaire ta vie.':'Tu es célibataire.');
 if(last)para(box,last.year+' · '+last.text,'last');
 if(!r.ended){
  para(box,story.used?'Choix enregistré. Continue dans « Ma vie » pour passer à la suite.':'Un choix sentimental facultatif par an et par personnage. Le calendrier reste inchangé.','muted');
  if(story.actions.includes('meet')){
   const places=fold('Faire une rencontre',true,'love-places');
   para(places,'Choisis un lieu pour faire connaissance. Tu garderas ensuite la main sur ta vie sentimentale, à la place des mariages proposés par le récit.','muted');
   for(const {place,label,contact} of prospects(r)){
    const card=el('article','love-card');
    put(card,profile(contact,contact.situation),btn(label,()=>act('meet',place)));
    places.append(card);
   }
   box.append(places);
  }
  const choices=el('div','path-actions'),confirm=el('div');
  for(const action of story.actions.filter(a=>a!=='meet')){
   const important=['separate','leave','marry'].includes(action);
   choices.append(btn(loveLabels[action],()=>{
    if(!important){act(action);return}
    const question={separate:'Mettre fin au mariage avec '+who.name+' ? Les enfants et les souvenirs restent dans la famille.',leave:'Mettre fin à ta relation avec '+who.name+' ?',marry:'Épouser '+who.name+' et partager le même foyer ?'}[action];
    confirm.replaceChildren(el('p','',question),btn('Confirmer',()=>act(action)),btn('Annuler',()=>confirm.replaceChildren(),'secondary'));
    jumpTo(confirm);
   },['single','leave','separate'].includes(action)?'secondary':''));
  }
  put(box,choices,confirm);
 }
 if(last){
  const log=fold('Carnet sentimental · '+story.memories.length);
  for(const e of [...story.memories].reverse()){
   const row=el('article','entry');
   put(row,el('strong','',e.year+' · '+loveLabels[e.action]+(e.name?' · '+e.name:'')),el('p','',e.text));log.append(row);
  }
  box.append(log);
 }
}
function chronicleLog(r,onlyActor=false){
 const records=(r.chronicles??[]).filter(e=>!onlyActor||e.actorId===r.actorId);
 if(!records.length)return null;
 const log=fold('Histoires des rencontres · '+records.length,false,'chronicle-log');
 for(const e of [...records].reverse()){
  const c=chronicleText(r,e),card=el('article','entry');
  put(card,el('h3','',e.year+' · '+c.title+' · '+c.chapter+'/3'),el('p','muted',c.actor+' et '+c.name),el('p','',c.label),el('p','muted',c.reply));
  log.append(card);
 }
 return log;
}
function chroniclePanel(r){
 const offer=chronicleOffer(r),waiting=chronicleWaiting(r),log=chronicleLog(r,true);
 if(!offer&&!waiting&&!log)return null;
 const card=el('article','chronicle-panel');
 if(offer){
  put(card,el('div','kicker','Histoire de rencontre · '+(offer.stage+1)+'/3'),el('h3','',offer.title));
  const contact=contactAt(r,r.actorId,offer.targetId,r.year),head=el('div','chronicle-head');
  if(contact)head.append(portraitImage(contact,r.year,'contact-face',r.family));
  head.append(el('strong','',offer.name));put(card,head,el('p','',offer.text));
  for(const [i,[label]] of offer.choices.entries()){
   card.append(btn(label,()=>{try{if(current()===r)updateFamily(resolveChronicle(r,r.year,r.actorId,offer.targetId,offer.kind,offer.stage,i))}catch(e){notice=e.message;render()}},'side-choice'));
  }
  para(card,'Facultatif · un chapitre par année au maximum, sans réduire tes actions de relations. Tes réponses façonnent la suite.','muted');
 }else if(waiting&&!r.ended){
  put(card,el('h3','',waiting.title),el('p','',waiting.name+' · chapitre '+waiting.chapter+'/3'));
  para(card,waiting.earliest>r.year?'Suite possible à partir de '+waiting.earliest+'.':'La suite attend un prochain moment disponible.','muted');
 }else card.append(el('h3','','Souvenirs des rencontres'));
 if(log)card.append(log);
 return card;
}
function inboxPanel(r){
 const m=incoming(r);
 if(!m)return null;
 const panel=fold((m.answer?'Réponse à ':'Un mot de ')+m.name+' · '+m.title,!m.answer,'inbox');
 para(panel,m.body,'message-body');
 if(m.answer){
  para(panel,m.answer.label+' · '+m.answer.reply,'house-effect');
  return panel;
 }
 para(panel,'Répondre est facultatif. Tes actions de famille et de quartier restent disponibles.','muted');
 m.options.forEach((a,i)=>{
  const effects=[];
  if(a.cost)effects.push(formatMoney(a.cost)+' sur ton épargne personnelle');
  if(a.bond)effects.push('Affinité '+(a.bond>0?'+':'')+a.bond+' l’an prochain');
  for(const [k,d] of Object.entries(a.delta))effects.push(labels[k]+' '+(d>0?'+':'')+d);
  for(const [k,d] of Object.entries(a.child))effects.push(m.name+' · '+labels[k]+' +'+d);
  const b=btn(a.label,()=>{
   if(current()!==r)return;
   try{updateFamily(answerMessage(r,m,i))}catch(e){notice=e.message;render()}
  },i===2?'secondary':'side-choice');
  b.disabled=activePerson(r).cash<a.cost;
  if(b.disabled)effects.push('Épargne insuffisante');
  panel.append(b);
  if(effects.length)para(panel,effects.join(' · '),'muted');
 });
 return panel;
}
function relations(){
 const r=current();if(!r){go('home');return}
 const p=section('Vie sociale'),targets=relationTargets(r),year=Math.min(r.year,lastYear(r));
 para(p,year+' · Les affinités sont propres à chaque lien. Elles sont distinctes de ton indice général Relations.','muted');
 const records=(r.relations?.entries??[]).filter(e=>e.year===r.year),quota=relationQuota(r);
 if(r.ended)para(p,'Le chapitre est terminé : tu peux consulter les liens, sans nouvelle interaction.','muted');
 else if(r.age<6)para(p,socialRules(r)?'Les choix avec tes parents sont adaptés à ton âge. Les autres liens s’ouvrent à six ans.':'Tu pourras agir sur tes relations dès l’âge de six ans.','muted');
 else{
  const quotas=el('div','social-quotas');
  for(const [label,left] of [['Famille et conjoint',quota.familyLeft],['Quartier et entourage',quota.localLeft]]){
   const tile=el('div','estate-stat');put(tile,el('span','muted',label),el('strong','',left+' / '+quota.limit+' restantes'));quotas.append(tile);
  }
  p.append(quotas);para(p,'Deux budgets d’actions indépendants pour le foyer. Selon ton niveau Relations ('+quota.level+'/100), 1 action par groupe, 2 dès 60, 3 dès 80. Un échange par lien et par an.','muted');
 }
 if(records.length)para(p,'Interactions de cette année ('+records.length+')','muted');
 const message=inboxPanel(r);if(message)p.append(message);
 const received=(r.inbox??[]).filter(e=>e.actorId===r.actorId&&e.year<r.year);
 if(received.length){
  const log=fold('Courrier et invitations · '+received.length);
  for(const e of received.reverse()){
   const m=messageText(r,e);
   log.append(el('strong','',m.year+' · '+m.name+' · '+m.title));
   para(log,m.body);para(log,m.answer.label+' · '+m.answer.reply,'muted');
  }
  p.append(log);
 }
 const chronicles=chroniclePanel(r);if(chronicles)p.append(chronicles);
 const localPlaces=targets.some(t=>t.visits)?district(r).history:[];
 let focusCard=null;
 const actor=activePerson(r),isChild=t=>r.family.find(q=>q.id===t.id)?.parents.includes(actor.id);
 const groups=[
  ['partner','Conjoint et rencontres',targets.filter(t=>t.id===actor.partnerId)],
  ['children','Enfants',targets.filter(t=>t.family&&t.id!==actor.partnerId&&isChild(t))],
  ['family','Famille',targets.filter(t=>t.family&&t.id!==actor.partnerId&&!isChild(t))],
  ['district','Mon quartier',targets.filter(t=>!t.family).sort((a,b)=>Number(!!b.visits)-Number(!!a.visits))]
 ];
 for(const [key,heading,group] of groups){
  const panel=rememberedFold(r,'social-'+key,heading+' · '+group.length,key==='partner','social-group');
  if(key==='district'&&localFocus)panel.open=true;
  const list=el('div','relation-grid');
  if(key==='district'){
   panel.append(btn('Explorer '+districtName(r),()=>go('visits'),'secondary'));
   if(localPlaces.length||r.relations?.entries.some(e=>e.actorId===r.actorId&&e.energyBefore!==undefined))panel.append(neighbourPanel(r,targets.filter(t=>t.visits)));
  }
  if(!group.length&&key!=='partner')para(panel,key==='district'?'Les connaissances apparaîtront progressivement à mesure que tu grandiras.':'Aucun proche disponible.','muted');
  for(const t of group){
   const card=el('article','relation-card'),row=el('div','relation-heading'),name=el('div'),level=el('strong','relation-score',String(t.score));
   card.setAttribute('data-relation-id',t.id);
   put(name,el('h3','',t.name),el('span','muted',t.role+(t.dead?' · Décédé(e)':'')));const contact=contactAt(r,r.actorId,t.id,year);
   if(contact)row.append(portraitImage(contact,year,'contact-face',r.family));
   put(row,name,level);card.append(row);
   const bar=el('div','bar'),fill=el('i');fill.style.width=t.score+'%';bar.append(fill);card.append(bar);
   para(card,affinityLabel(t.score,t.family)+(t.last?' · Dernier échange : '+t.last.year:''),'relation-label');
   if(t.visits){
    const total=t.visits.length;
    const lastVisit=localPlaces.find(v=>v.year===t.visits.at(-1).year);
    para(card,lastVisit.place+' · '+t.age+' ans · '+total+(total===1?' visite':' visites')+' depuis '+t.visits[0].year,'muted');
    const memory=fold('Dernière visite · '+lastVisit.year);
    para(memory,lastVisit.title);para(memory,lastVisit.scene,'muted');
    card.append(memory);
    if(localFocus===t.id)focusCard=card;
   }
   if(t.dead)para(card,'Le lien reste dans les souvenirs.','muted');
   else if(!r.ended&&(r.age>=6||actionsFor(t,r).length>0)&&(t.family?quota.familyLeft:quota.localLeft)>0&&t.last?.year!==r.year){
    const details=el('details','relation-actions');details.append(el('summary','','Interagir avec '+t.name));details.open=t.id===activePerson(r).partnerId;
    if(t.visits){
     para(details,'Effet immédiat · compte dans les actions du quartier.','muted');
     for(const a of localOptions(r,t)){
      const b=btn(a.label,()=>{
       if(current()!==r)return;
       try{updateFamily(resolveRelation(r,r.year,r.actorId,t.id,a.id))}catch(e){notice=e.message;render()}
      },'neighbour-action');
      b.disabled=!relationAvailable(r,t,a);
      const effects=['Affinité '+t.score+' → '+a.scoreAfter];
      if(a.energy)effects.push('Énergie '+r.stats.energie+' → '+a.energyAfter);
      if(a.standing)effects.push('Réputation locale '+localStanding(r)+' → '+a.standingAfter);
      b.append(el('span','',a.reason||effects.join(' · ')));
      details.append(b);
     }
    }
    for(const action of actionsFor(t,r)){
     const label=action.label+(action.min?' (affinité ≥ '+action.min+')':'');
     const b=btn(label,()=>{try{if(current()!==r)return;updateFamily(resolveRelation(r,r.year,r.actorId,t.id,action.id))}catch(e){notice=e.message;render()}},'secondary');b.disabled=!relationAvailable(r,t,action);if(socialRules(r))b.append(el('small','','Affinité '+t.score+' → '+Math.max(0,Math.min(100,t.score+bondGain(r,r.year,t.score,action.delta)))));details.append(b)
    }
    card.append(details);
   }else if(!r.ended&&(r.age>=6||actionsFor(t,r).length>0))para(card,t.last?.year===r.year?'Échange déjà réalisé cette année.':'Toutes les actions de ce groupe sont utilisées.','muted');
   list.append(card)
  }panel.append(list);if(key==='partner')lovePanel(r,panel);
  const ids=new Set(group.map(t=>t.id)),log=records.filter(e=>e.actorId===r.actorId?ids.has(e.targetId):e.targetId===r.actorId&&ids.has(e.actorId));
  if(log.length){const history=fold('Échanges de cette année · '+log.length);for(const e of log)history.append(relationEntry(r,e));panel.append(history)}p.append(panel);
 }
 localFocus=null;
 if(focusCard)jumpTo(focusCard);
 para(p,'Sans échanges, les connaissances extérieures reviennent graduellement vers leur affinité initiale. Les relations familiales évoluent lentement : les désaccords peuvent les fragiliser et les échanges attentifs les renforcer. Les portraits fictifs de l’entourage utilisent six modèles à quatre âges.','muted');
 p.append(btn('Retour à ma vie',()=>go('game'),'secondary'),btn('Lire le journal',()=>go('journal'),'secondary'));
}
function familyTraces(r){
 const past=traceHistory(r);
 if(!past.length)return null;
 const panel=fold('D’une génération à l’autre · '+past.length,false,'family-traces');
 for(const e of past){
  const card=el('article','entry memory-entry');
  const middle=e.kind==='inherit'&&r.journal[1914-1884]?.actorId===e.actorId?r.journal[1914-1884]:null;
  title(card,e.source+(middle?' → 1914':'')+' → '+e.year+' · '+e.title,'h3');
  para(card,e.origin+' · '+e.decision,'muted');
  if(middle)para(card,'1914 · '+middle.choice,'muted');
  para(card,e.text);
  const changes=Object.entries(e.changes).filter(([,v])=>v).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v);
  para(card,e.target+' · '+(changes.join(' · ')||'Jauges déjà au maximum'),'house-effect');panel.append(card);
 }
 return panel;
}
function memoryPanel(r){
 const records=r.longStory?.records??[];
 const panel=el('details','album-cards memory-panel');panel.open=records.length>0;
 panel.append(el('summary','','Mémoire et conséquences ('+records.length+')'));
 if(!records.length){para(panel,'Certains choix, épisodes, liens et transmissions laisseront une trace qui pourra se manifester des années plus tard.','muted');return panel}
 const groups=[['À venir',records.filter(x=>!x.outcome).sort((a,b)=>a.dueYear-b.dueYear)],['Souvenirs réalisés ou non aboutis',records.filter(x=>x.outcome).sort((a,b)=>b.dueYear-a.dueYear)]];
 for(const [heading,items] of groups){
  if(!items.length)continue;title(panel,heading,'h3');
  for(const record of items){
   const info=longStoryText(r,record),entry=el('article','entry memory-entry'),state=longStoryStatus(record,lastYear(r));
   put(entry,el('h3','',info.title),el('span','tag',state),el('p','muted',record.sourceYear+' · '+info.origin+' : '+info.source));
   para(entry,(record.outcome?'Échéance : ':'Prévu : ')+record.dueYear+' · '+info.target);
   if(record.outcome?.status==='applied'){
    para(entry,info.text);const changes=Object.entries(record.outcome.changes).filter(([k,v])=>v&&!(k==='reserve'&&monetary(r))).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ');
    para(entry,changes||'Aucun changement d’indice (limite déjà atteinte).','muted');
   }else if(record.outcome?.status==='missed')para(entry,'Le personnage est décédé avant que cette conséquence puisse se manifester.','muted');
   else if(record.kind==='transmission')para(entry,'Un souvenir de famille reçu de '+info.origin+'.','muted');
   panel.append(entry)
  }
 }
 return panel;
}
function journal(){let r=current();if(!r){go('home');return}let p=section('Album de la famille de '+r.family.find(f=>f.id==='p0').name);para(p,r.journal.length+(r.journal.length===1?' décision conservée. ':' décisions conservées. ')+'Les souvenirs de chaque génération restent accessibles.');if(!r.journal.length)para(p,'Ton histoire vient de commencer.');const mail=mailPanel(r,true);if(mail){mail.open=true;p.append(mail)}const traces=familyTraces(r);if(traces)p.append(traces);p.append(memoryPanel(r));const illustratedNews=actualityLog(r);if(illustratedNews)p.append(illustratedNews);const riskArchive=riskLog(r);if(riskArchive)p.append(riskArchive);const chronicles=chronicleLog(r);if(chronicles)p.append(chronicles);const familyLog=familyEventsLog(r);if(familyLog)p.append(familyLog);const stagesLog=lifeStagesLog(r);if(stagesLog)p.append(stagesLog);const aideLog=autonomyLog(r);if(aideLog)p.append(aideLog);if(r.education?.length){const panel=el('details','album-cards');panel.append(el('summary','','Éducation et aspirations ('+r.education.length+')'));for(const record of [...r.education].reverse()){const entry=el('article','entry');put(entry,el('h3','',String(record.year)),el('p','',educationRecordText(r,record)));if(record.kind==='support'){const effects=Object.entries(record.changes).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v);if(record.cost)effects.push('Coût −'+amountText(r,record.cost,record.year));para(entry,effects.join(' · '),'muted')}panel.append(entry)}p.append(panel)}if(r.careerEvents?.entries.length){const panel=el('details','album-cards');panel.append(el('summary','','Événements professionnels ('+r.careerEvents.entries.length+')'));for(const record of [...r.careerEvents.entries].reverse()){const words=careerRecordText(record),entry=el('article','entry');put(entry,el('h3','',record.year+' · '+words.title),el('span','tag',r.family.find(f=>f.id===record.actorId).name),el('p','',words.choice),el('p','muted',words.reply));if(words.cost)para(entry,'Investissement : '+formatMoney(words.cost),'muted');panel.append(entry)}p.append(panel)}let cards=postcardAlbum(r.journal,r.region);if(cards.length){let cp=el('details','album-cards');put(cp,el('summary','','Cartes postales de ta vie ('+cards.length+')'));para(cp,'Les lieux et les scènes de famille illustrent les années traversées.','muted');let cg=el('div','postcard-grid');for(const card of cards)cg.append(postcard(card));cp.append(cg);p.append(cp);}if(r.sideStory?.entries.length){const panel=el('details','album-cards');panel.append(el('summary','','Épisodes personnels ('+r.sideStory.entries.length+')'));for(const record of r.sideStory.entries.slice().reverse()){const words=personalRecordText(record),entry=el('article','entry');put(entry,el('h3','',record.year+' · '+words.title),el('span','tag',r.family.find(f=>f.id===record.actorId).name),el('p','',words.choice),el('p','muted',words.reply));const diff=Object.entries(record.changes).filter(([k,v])=>v&&!(k==='reserve'&&monetary(r))).map(([k,v])=>labels[k]+' '+(v>0?'+':'')+v).join(' · ');if(diff)para(entry,diff,'muted');panel.append(entry)}p.append(panel)}if(r.relations?.entries.length){const panel=el('details','album-cards');panel.append(el('summary','','Relations et rencontres ('+r.relations.entries.length+')'));for(const record of r.relations.entries.slice().reverse())panel.append(relationEntry(r,record));p.append(panel)}for(let j of r.journal.slice().reverse()){let d=el('article','entry');const header=el('div','journal-portrait-row'),words=el('div');const actor=r.family.find(f=>f.id===j.actorId);if(actor)header.append(portraitImage(actor,j.year,'journal-portrait',r.family));put(words,el('h3','',j.year+' · '+j.title),el('span','tag',j.actorName));header.append(words);put(d,header,el('p','',j.choice),el('p','muted',j.reply));for(let e of j.echoes)para(d,'Écho du passé : '+moneyText(e),'muted');p.append(d)}let a=section('Objets et souvenirs');if(!r.objects.length)para(a,'Ton carnet ne contient encore aucun objet.');for(let o of r.objects){let d=el('article','entry');put(d,el('h3','',o.year+' · '+o.label),el('p','muted','Détenteur : '+r.family.find(f=>f.id===o.ownerId).name));for(let t of o.transfers)para(d,t.year+' · '+(t.kind==='heritage'?'Succession : ':'Don : ')+''+r.family.find(f=>f.id===t.from).name+' à '+r.family.find(f=>f.id===t.to).name,'muted');a.append(d)}a.append(btn('Exporter cette famille en JSON',()=>download(r),'secondary'))}
const roleLabel=f=>f.unionEnd?(f.deathYear?'Conjoint décédé':f.sex==='f'?'Ancienne conjointe':'Ancien conjoint'):f.role==='Fondateur'?(f.sex==='f'?'Fondatrice':'Fondateur'):f.role==='Conjoint'?(f.sex==='f'?'Conjointe':'Conjoint'):f.role;
function updateFamily(next){notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))render();else render()}
function family(){
 let r=current();if(!r){go('home');return}
 let p=section('Carnet de famille'),root=r.family.find(f=>f.id==='p0');
 para(p,(r.ended?'Prochaine année du foyer : ':'Année du foyer : ')+r.year+' · Les âges affichés suivent le calendrier de la partie.','muted');
 para(p,portraitNotice+(r.circle?' Les années de naissance des deux premiers parents sont simulées.':' Les dates de naissance inconnues ne sont pas inventées.'),'muted');
 if(r.circle)p.append(bereavementPanel(r));
 p.append(btn('Les étapes de ma vie',()=>go('life-stages'),'path-link'),btn('Autonomie et aide aux proches',()=>go('autonomy'),'path-link'),btn('Mes enfants · éducation et avenir',()=>go('children'),'path-link'),btn('Fêtes et événements familiaux',()=>go('family-events'),'path-link'),btn('Gérer mon foyer',()=>go('household'),'secondary'));
 const mail=mailPanel(r);if(mail)p.append(mail);
 p.append(btn('Exporter l’arbre en SVG',()=>exportPortraitTree(r),'secondary'));

 const generation=(heading,people)=>{
  title(p,heading,'h3');let g=el('div','family generation');
  for(const f of people){
   let a=el('article','person'+(f.id===r.actorId?' you':'')+(!living(f)?' deceased':''));
   if(r.lineage&&f.birthYear!==null&&living(f))para(a,homeTitle(r,familyKey(r,f)),'muted');
   const visible=dated(r,f),age=personAge(r,visible);put(a,portraitImage(visible,r.year,'family-portrait',r.family),el('strong','',f.name),el('div','muted',roleLabel(f)+(age!==null?' · '+age+' ans':'')));
   if(f.id===r.actorId)a.append(el('span','tag playing','Personnage joué'));
   a.append(characterSheet(r,f));
   const parent=parentsView(r).find(x=>x.id===f.id);if(parent)para(a,parent.job+' · '+parent.age+' ans (fiction)','muted');
   if(visible.birthYear!==null)para(a,'Né'+(f.sex==='f'?'e':'')+' en '+visible.birthYear,'muted');
   if(!living(f))para(a,'Décès en '+f.deathYear+' (fiction)','muted');
   else if(f.war)para(a,f.war==='mobilise'?'Mobilisé (fiction)':f.war==='retour-attendu'?'Retour attendu (fiction)':'Démobilisé (fiction)','muted');
   const spouse=partnerOf(r,f);if(f.unionEnd)para(a,'Union avec '+spouse.name+' · '+f.joinedYear+' – '+f.unionEnd,'muted');else if(spouse)para(a,'Conjoint : '+spouse.name+(!living(spouse)?' (décès)':''),'muted');
   if(f.role==='Enfant')para(a,'Parents : '+f.parents.map(id=>r.family.find(q=>q.id===id).name).join(' et '),'muted');
   if(f.stats){const t=el('div','person-skills');put(t,el('span','','Instruction : '+f.stats.savoir),el('span','','Savoir-faire : '+f.stats.habilete));a.append(t);if(age>=13)para(a,jobSummary(r,f),'muted')}
   if(f.id!==r.actorId&&canPlay(r,f))a.append(btn('Suivre '+f.name,()=>{try{const next=switchPerson(current(),f.id);notice='';if(save(runs.map(x=>x.id===next.id?next:x),next.id))go('game');else render()}catch(e){notice=e.message;render()}},'secondary'));
   else if(f.role==='Enfant'&&living(f)&&!canPlay(r,f))para(a,'Jouable à 6 ans','muted');
   if(f.stats){const project=careerProject(r,f.id);if(project)para(a,'Projet professionnel · '+project,'muted');}
   a.append(btn('Bilan de '+f.name,()=>goBilan(f.id),'secondary'),portraitHistory(visible,r.year,r.family));
   g.append(a)
  }p.append(g);
 };
 const groups=new Map();for(const f of r.family){let gen=generationOf(r,f);if(!groups.has(gen))groups.set(gen,[]);groups.get(gen).push(f)}
 for(const [gen,people] of [...groups].sort(([a],[b])=>a-b))generation(gen===0?'Les parents de '+root.name:gen===1?'Première génération':gen===2?'Deuxième génération':gen===3?'Troisième génération':'Génération '+gen,people);
 if(!groups.has(2))para(p,'Aucun enfant dans cette lignée pour le moment. Tu peux aussi poursuivre une vie sans descendance.','muted');
 para(p,'Changer de personnage ne fait pas avancer le temps. Chaque personne conserve ses compétences, biens et souvenirs ; l’indice des ressources du foyer est partagé. Les dates de naissance des parents de départ ne sont pas connues.','muted');
 p.append(btn('Voir le patrimoine et les successions',()=>go('estate'),'secondary'));
 let a=section('Souvenirs à transmettre');para(a,'Transmets un objet unique à un enfant en âge de le recevoir. Le don change son détenteur, sans copie ni compétence gagnée automatiquement.');
 const owned=r.objects.filter(o=>o.ownerId===r.actorId);if(!owned.length)para(a,'Aucun souvenir détenu par '+r.name+'.','muted');
 for(let o of owned){let d=el('article','entry');put(d,el('h3','',o.label),el('p','muted','Conservé depuis '+o.year));const targets=r.family.filter(f=>canTransfer(r,o,f));let row=el('div','row');for(let f of targets)row.append(btn('Transmettre à '+f.name,()=>{try{updateFamily(transferObject(current(),o.id,f.id))}catch(e){notice=e.message;render()}},'secondary'));if(targets.length)d.append(row);else para(d,'Aucun enfant vivant de six ans ou plus à qui le transmettre.','muted');a.append(d)}
 let b=section('Mémoire transmise');const given=r.objects.filter(o=>o.transfers.length);if(!given.length)para(b,'Pas encore de transmission.','muted');
 for(let o of given){let d=el('article','entry');put(d,el('h3','',o.label),el('p','muted','Détenteur : '+r.family.find(f=>f.id===o.ownerId).name));for(let t of o.transfers)para(d,t.year+' · '+(t.kind==='heritage'?'Succession : ':'Don : ')+r.family.find(f=>f.id===t.from).name+' transmet à '+r.family.find(f=>f.id===t.to).name);b.append(d)}
}
function bilan(){
 const r=current();if(!r){go('home');return}
 const selected=r.family.some(f=>f.id===bilanId)?bilanId:r.actorId;
 const data=lifeSummary(r,selected),f=data.person;
 const p=section('Bilan de vie'),personPicker=select(r.family.map(p=>[p.id,p.name]));
 personPicker.value=selected;field(p,'Personnage à consulter',personPicker);if(selected===r.actorId)p.append(btn('Les étapes de ma vie',()=>go('life-stages'),'secondary'));personPicker.addEventListener('change',()=>goBilan(personPicker.value));
 const head=el('div','bilan-head');put(head,portraitImage(f,data.year,'bilan-portrait',r.family),el('h3','',f.name));p.append(head);
 para(p,(f.birthYear===null?'Naissance non renseignée':'Né'+(f.sex==='f'?'e':'')+' en '+f.birthYear+' · '+data.knownAge+' ans')+(f.deathYear!==null?' · Décès en '+f.deathYear:r.ended?' · Chapitre terminé':' · Bilan provisoire en '+data.year),'muted');
 if(f.stats){
  const grid=el('div','estate-grid');
  for(const [label,value]of [['Décisions annuelles',data.annualDecisions],['Métiers acquis',data.jobs.length],['Années rémunérées',data.paidYears],['Enfants',data.children.length]]){
   const tile=el('div','estate-stat');put(tile,el('span','muted',label),el('strong','',String(value)));grid.append(tile);
  }
  p.append(grid);
  if(data.work)para(p,'Dernier métier qualifié : '+jobName(data.work.job,f.sex));
  if(data.jobs.length){const d=el('details','album-cards');d.append(el('summary','','Qualifications et parcours'));for(const j of data.jobs)para(d,j.finish+' · '+jobName(j.job,f.sex));p.append(d)}
  if(data.aspiration.own)para(p,'Dernier souhait scolaire · '+aspirationName(data.aspiration.own.value));
 }else para(p,'La simulation ne renseigne pas les décisions et compétences de ce membre. Seuls les liens et événements connus sont affichés.','muted');
 if(data.children.length)para(p,'Enfants : '+data.children.map(x=>x.name).join(', ')+'.');
 const goals=section('Objectifs personnels et familiaux');
 para(goals,'Choisis tes propres objectifs. Seuls les événements enregistrés depuis l’année de choix comptent ; aucun score ni récompense artificielle.','muted');
 for(const [scope,label] of [['personal','Objectif personnel'],['family','Objectif familial']]){
  title(goals,label,'h3');
  const log=data.goals.filter(x=>x.scope===scope),currentGoal=log.findLast(g=>g.current);
  if(currentGoal){
   const card=el('article','goal-card');put(card,el('strong','',currentGoal.goal.label),el('span','tag',currentGoal.status),el('p','muted',currentGoal.goal.description));
   const progress=el('progress');progress.max=currentGoal.goal.target;progress.value=currentGoal.value;progress.setAttribute('aria-label',currentGoal.goal.label+' : '+currentGoal.value+' sur '+currentGoal.goal.target);
   put(card,progress,el('p','',currentGoal.value+' / '+currentGoal.goal.target+(currentGoal.completedYear!==null?' · Accompli en '+currentGoal.completedYear:'')));goals.append(card);
  }else para(goals,'Aucun objectif actif.','muted');
  if(f.id===r.actorId&&!r.ended){
   const options=goalChoices(r,scope).filter(g=>canSetLifeGoal(r,scope,g.id));
   const clear=canSetLifeGoal(r,scope,null);
   if(options.length||clear){
    const sel=select([...(clear?[['none','Retirer l’objectif actuel']]:[]),...options.map(g=>[g.id,g.label])]);
    field(goals,'Choisir '+(scope==='personal'?'un objectif personnel':'un objectif familial'),sel);
    const explanation=el('p','muted');const describe=()=>{explanation.textContent=options.find(g=>g.id===sel.value)?.description??'L’ancien objectif reste dans l’historique.'};sel.addEventListener('change',describe);describe();goals.append(explanation);
    goals.append(btn('Enregistrer '+(scope==='personal'?'mon objectif personnel':'mon objectif familial'),()=>{
     try{const live=current();if(live.id!==r.id)throw Error('Partie modifiée.');const next=setLifeGoal(live,r.year,r.actorId,scope,sel.value==='none'?null:sel.value);
      notice='';save(runs.map(x=>x.id===next.id?next:x),next.id);render();
     }catch(e){notice=e.message;render()}
    },'secondary'));
   }
  }
  const earlier=log.filter(g=>!g.current);if(earlier.length){const d=el('details','album-cards');d.append(el('summary','','Objectifs précédents'));for(const g of earlier.reverse())para(d,g.year+' · '+g.goal.label+' · '+g.status+' · '+g.value+'/'+g.goal.target);goals.append(d)}
 }
 const legacy=section('Ce que cette vie transmet');
 if(f.stats){
  para(legacy,'Épargne actuelle : '+formatMoney(f.cash)+' · Biens détenus : '+formatMoney(data.assetValue)+' · Dettes : '+formatMoney(f.debt));
  para(legacy,'Revenus du métier enregistrés : '+formatMoney(data.totalIncome)+' (montants fictifs, non rétroactifs).','muted');
 }
 const items=[['Souvenirs acquis',data.objectsCreated.length],['Souvenirs détenus',data.objectsHeld.length],['Dons effectués',data.given.length],['Souvenirs reçus',data.received.length],['Héritages reçus',data.inherited.length],['Accompagnements éducatifs',data.supported.length],['Transmissions du métier familial',data.mentored.length]];
 for(const [label,value] of items)if(f.stats||value)para(legacy,label+' : '+value);
 if(data.succession){
  para(legacy,'Succession : '+(data.succession.status==='settled'?'partage effectué':'en attente de règlement')+' · Liquidités constatées '+formatMoney(data.succession.cash)+'.');
  if(data.succession.successorId)para(legacy,'Le récit s’est poursuivi avec '+r.family.find(q=>q.id===data.succession.successorId).name+'.');
 }
 const inheritances=r.successions.filter(x=>x.heirs.some(h=>h.personId===f.id));
 if(inheritances.length){
  const d=fold('Héritages patrimoniaux reçus · '+inheritances.length,false,'inheritances');
  for(const record of inheritances){const h=successionDetails(r,record).heirs.find(q=>q.personId===f.id);para(d,record.year+' · '+r.family.find(q=>q.id===record.personId).name+' : '+formatMoney(h.cash)+' en argent et '+formatMoney(h.assetValue)+' en parts de biens.');}
  para(d,'Montants au moment du partage, pas le solde actuel.','muted');legacy.append(d);
 }
 if(data.succession||inheritances.length)legacy.append(btn('Voir les successions',()=>go('estate'),'secondary'));
 if(data.given.length||data.received.length){
  const d=el('details','album-cards');d.append(el('summary','','Souvenirs transmis ou reçus'));
  for(const t of [...data.given,...data.received].sort((a,b)=>b.year-a.year))para(d,t.year+' · '+t.label+' · '+r.family.find(p=>p.id===t.from).name+' → '+r.family.find(p=>p.id===t.to).name);
  legacy.append(d);
 }
 const timeline=section('Chronologie illustrée de la lignée'),filters=el('div','grid');
 const person=select([['all','Toute la lignée'],...r.family.map(p=>[p.id,p.name])]),kind=select([['all','Tous les événements'],...timelineCategories.map(c=>[c,c])]);
 person.value=selected===r.actorId?'all':selected;field(filters,'Filtrer par personne',person);field(filters,'Type d’événement',kind);timeline.append(filters);
 para(timeline,'Les portraits et cartes postales illustrent les époques ; ils ne sont pas des photographies de ces événements fictifs.','muted');
 const out=el('div','lineage-timeline');timeline.append(out);let limit=20;
 function draw(reset=false){
  if(reset)limit=20;
  const events=lineageTimeline(r,person.value,kind.value);out.replaceChildren();para(out,events.length+' événement(s) documenté(s) dans ta partie.','muted');
  for(const event of events.slice(0,limit)){
   const row=el('article','timeline-entry'),words=el('div');
   if(event.card){const img=el('img','timeline-card');img.src=event.card;img.alt='Carte postale illustrative de la période';img.loading='lazy';row.append(img)}
   put(words,el('span','kicker',event.year+(event.year>lastYear(r)?' · Après le chapitre':'')),el('h3','',event.title),el('span','tag',event.kind));
   if(event.detail)para(words,event.detail,'muted');
   const known=event.people.map(id=>r.family.find(p=>p.id===id)).filter(p=>p&&p.birthYear!==null&&p.birthYear<=event.year);
   if(known.length){const faces=el('div','timeline-faces');for(const q of known.slice(0,3))faces.append(portraitImage(q,event.year,'timeline-face',r.family));words.append(faces)}
   row.append(words);out.append(row);
  }
  if(events.length>limit)out.append(btn('Afficher davantage',()=>{limit+=20;draw()},'secondary'));
 }
 person.addEventListener('change',()=>draw(true));kind.addEventListener('change',()=>draw(true));draw();
}
// A single renderer for future estimates, annual projections and recorded estates.
function successionCard(r,data,{preview=false}={}){
 const {record,assetValue,net,heirs,objects}=data,settled=record.status==='settled',d=el('div','succession-card');
 d.append(el('span','tag '+(settled?'settled':'pending'),preview?(settled?'Partage simple possible':'Partage non simulé'):(settled?'Partage effectué':'En attente de règlement')));
 para(d,record.reason);
 const grid=el('div','estate-grid');
 for(const [label,value]of [['Liquidités',record.cash],['Parts de biens',assetValue],['Dettes',record.debt],['Actif net',net]]){const box=el('div','estate-stat');put(box,el('span','muted',label),el('strong','',formatMoney(value)));grid.append(box)}d.append(grid);
 if(settled){
  para(d,(preview?'Dettes à régler : ':'Dettes réglées : ')+formatMoney(record.paidDebt)+' · '+heirs.length+' part'+(heirs.length===1?'':'s')+' égale'+(heirs.length===1?'':'s')+'.');
  for(const h of heirs){
   const f=r.family.find(q=>q.id===h.personId),item=el('article','succession-heir'),words=el('div');
   put(words,el('strong','',h.name),el('span','muted',formatMoney(h.cash)+' en argent · '+formatMoney(h.assetValue)+' en parts de biens'),el('span','',formatMoney(h.net)+' au total'));
   put(item,portraitImage(f,record.year,'succession-portrait',r.family),words);d.append(item);
  }
  if(data.holdings.length){
   const detail=fold('Détail des parts de biens',false,'succession-holdings');
   for(const a of data.holdings){title(detail,a.label,'h4');para(detail,formatMoney(a.value)+' dans la succession · '+(a.share/100).toLocaleString('fr-FR')+' % du bien','muted');for(const h of heirs){const share=h.holdings.find(x=>x.assetId===a.assetId);para(detail,h.name+' : '+(share.share/100).toLocaleString('fr-FR')+' % du bien · '+formatMoney(share.value));}}
   d.append(detail);
  }
  if(objects.length){const detail=fold('Souvenirs '+(preview?'à répartir':'transmis')+' · '+objects.length,false,'succession-objects');for(const o of objects)para(detail,o.label+' → '+(o.name??'Destinataire non renseigné'));para(detail,'Répartition fictive des objets sans valeur comptable.','muted');d.append(detail)}
 }else{
  para(d,preview?'Aucun transfert ne serait simulé : les avoirs, dettes et souvenirs resteraient au compte de la personne.':'Aucun transfert automatique : les avoirs, dettes et souvenirs restent au compte du défunt dans le jeu.','muted');
  if(objects.length||data.holdings.length){const detail=fold('Biens et souvenirs non répartis',false,'succession-pending');for(const h of data.holdings)para(detail,h.label+' · '+formatMoney(h.value));for(const o of objects)para(detail,o.label);d.append(detail)}
 }
 if(!preview&&record.successorId)para(d,'Le récit s’est poursuivi avec '+r.family.find(q=>q.id===record.successorId).name+'.');
 return d;
}
function estate(){
 const r=current();if(!r){go('home');return}const actor=activePerson(r),p=section('Patrimoine de '+actor.name),b=estateSummary(r,actor.id);
 para(p,'À partir de 1919, les décisions peuvent faire évoluer l’épargne, les biens et les dettes personnelles. Les montants sont simulés. L’épargne, les biens et les dettes sont personnels : la caisse familiale est distincte.','muted');
 const grid=el('div','estate-grid');for(const [label,value]of [['Épargne',b.cash],['Biens détenus',b.assetValue],['Dettes',b.debt],['Actif net',b.net]]){const d=el('div','estate-stat');put(d,el('span','muted',label),el('strong','',formatMoney(value)));grid.append(d)}p.append(grid);
 p.append(economyPanel(r),moneyPanel(r,true));
 p.append(btn(r.ended?'Carnet des achats':'Les commerces',()=>go('shops'),'path-link'));
 if(r.year<1919)para(p,'Les investissements patrimoniaux s’ouvrent en 1919. Les achats courants sont déjà disponibles dans les commerces.','muted');
 if(!r.ended&&r.age>=21){
  const t=rememberedFold(r,'estate-prepare','Préparer la transmission',r.age>=45,'succession-prepare');
  para(t,'Un aperçu à partir du patrimoine actuel, sans provoquer de décès ni attribuer d’héritage. Les futurs revenus, dépenses et naissances peuvent le modifier.','muted');
  const estimate=successionEstimate(r);t.append(successionCard(r,successionDetails(r,estimate,{estimate:true}),{preview:true}));
  t.append(btn('Transmettre de mon vivant',()=>go('life-stages'),'path-link'),btn('Donner un souvenir',()=>go('family'),'secondary'));
  p.append(t);
 }
 if(!r.ended){
  const next=rememberedFold(r,'estate-generation','Poursuivre avec une autre génération',false,'succession-generation'),candidates=successorCandidates(r);
  para(next,'Tu peux changer de personnage de ton vivant dans Famille, sans faire avancer le calendrier ni déplacer les biens. Le personnage suivi et les bénéficiaires d’un héritage sont deux choix distincts.','muted');
  if(candidates.length){for(const q of candidates)para(next,q.name+' · '+personAge(r,q)+' ans · Génération '+generationOf(r,q));next.append(btn('Choisir un personnage dans Famille',()=>go('family'),'path-link'))}
  else para(next,'Aucun autre proche jouable actuellement.','muted');
  p.append(next);
 }
 const a=section('Biens de la lignée');if(!r.assets.length)para(a,'Aucun bien économique enregistré. Les souvenirs du carnet restent disponibles dans Famille.');
 for(const asset of r.assets){let d=el('article','entry');put(d,el('h3','',asset.label),el('p','muted',asset.year+' · Valeur de jeu '+formatMoney(asset.value)));for(const [id,share] of Object.entries(asset.shares)){const f=r.family.find(p=>p.id===id);para(d,f.name+(!living(f)?' (succession en attente)':'')+' · '+(share/100).toLocaleString('fr-FR')+' % · '+formatMoney(asset.value*share/10000));}a.append(d)}
 let m=section('Comptes des membres');for(const f of r.family.filter(f=>f.birthYear!==null)){const b=estateSummary(r,f.id),d=el('article','entry');put(d,el('h3','',f.name+(!living(f)?' · décès '+f.deathYear:'')),el('p','muted','Épargne '+formatMoney(b.cash)+' · Biens '+formatMoney(b.assetValue)+' · Dettes '+formatMoney(b.debt)+' · Net '+formatMoney(b.net)));m.append(d)}
 let z=section('Successions enregistrées');if(!r.successions.length)para(z,'Aucune succession enregistrée.');
 for(const record of [...r.successions].reverse()){
  const f=r.family.find(q=>q.id===record.personId),d=rememberedFold(r,'estate-'+record.id,record.year+' · '+f.name+' · '+(record.status==='settled'?'Partage effectué':'En attente'),record===r.successions.at(-1),'succession-record');
  d.append(successionCard(r,successionDetails(r,record)),btn('Bilan de '+f.name,()=>goBilan(f.id),'secondary'));z.append(d);
 }
 para(z,'Le partage automatique ne concerne que le cas simplifié des enfants directs vivants, sans conjoint survivant, sans testament, et avec des dettes réglables. Les cas complexes restent non répartis. Le jeu ne simule pas les droits matrimoniaux, les frais, impôts ni toutes les règles successorales.','muted');
 link(z,successionSource,'Code civil, article 745 (version 1938)');
}
function settings(){
 const p=section('Installer Vivre l’Histoire'),status=pwaStatus();
 put(p,el('p','',status.installed?'L’application est ouverte en mode installé.':'Tu peux ajouter le jeu à l’écran d’accueil et l’ouvrir comme une application.'),el('span','tag '+(status.offlineReady?'settled':'pending'),status.offlineReady?'Mode hors ligne prêt':status.failed?'Hors ligne indisponible':'Préparation du hors ligne…'));
 if(status.offline)para(p,'Tu es actuellement hors connexion. Les parties locales restent jouables si le jeu a été préparé.','muted');
 if(status.installable)p.append(btn('Installer l’application',async()=>{try{const accepted=await installPWA();notice=accepted?'Demande d’installation acceptée par le navigateur.':'Installation non terminée. Tu peux réessayer depuis le menu du navigateur.';render()}catch(e){notice="Le navigateur n’a pas pu lancer l’installation. Essaye son menu ou Samsung Internet.";render()}}));
 else if(!status.installed){
  if(status.embedded)para(p,'Le jeu est ouvert dans une fenêtre intégrée. Ouvre son adresse directement dans Chrome ou Samsung Internet.');
  else if(!status.secure)para(p,'L’installation nécessite une page HTTPS sécurisée.');
  else if(status.manifestState==='failed')para(p,'Chrome ne reçoit pas correctement les informations d’installation. Vérifie que le jeu est ouvert et connecté dans le navigateur, puis recharge la page.');
  else if(status.manifestState==='checking')para(p,'Vérification des informations d’installation…','muted');
  else para(p,'Le navigateur n’a pas encore proposé l’installation directe. En mode normal (pas en navigation privée), attends quelques secondes après avoir utilisé le jeu.','muted');
  para(p,'Android / Chrome : menu ⋮ → Ajouter à l’écran d’accueil → Installer l’application ou Créer un raccourci. Si Chrome refuse, ouvre la même adresse dans Samsung Internet, puis Menu → Ajouter la page à → Écran d’accueil.');
  para(p,'iPhone / iPad : dans Safari, utilise Partager puis « Sur l’écran d’accueil ». Sur ordinateur, utilise l’icône d’installation du navigateur si elle est proposée.','muted');
  const direct=el('a','action','Ouvrir le jeu dans un nouvel onglet');direct.href=new URL('./',location.href).href;direct.target='_blank';direct.rel='noopener noreferrer';p.append(direct);
  para(p,'Si tu changes de navigateur, les familles locales ne sont pas transférées : exporte d’abord le JSON et importe-le dans le nouveau navigateur.','muted');
 }
 if(status.manifestState==='ready')para(p,'Informations d’installation : accessibles. L’autorisation finale dépend de ton navigateur et de ton appareil.','muted');
 if(status.update)p.append(btn('Installer la mise à jour et recharger',()=>activateUpdate(),'secondary'));
 para(p,'Les documents et sources externes nécessitent une connexion. La sauvegarde du jeu se fait sur cet appareil, pas dans un compte distant. Pour retrouver une famille de l’édition ChatGPT, exporte son JSON dans cette ancienne édition, puis importe-le ci-dessous.','muted');
 const a=section('Sauvegardes');para(a,runs.length+' famille(s) actuellement enregistrée(s). Exporte une copie globale pour conserver tes parties ou les transférer vers un autre appareil.');
 let row=el('div','row');const all=btn('Exporter toutes mes familles (JSON)',()=>downloadFile('vivre-histoire-sauvegarde-'+new Date().toISOString().slice(0,10)+'.json',JSON.stringify(exportBackup(runs),null,2),'application/json'));all.disabled=!runs.length;row.append(all);if(current())row.append(btn('Exporter la famille active',()=>download(current()),'secondary'));a.append(row);
 addImport(a,'Importer une famille ou une sauvegarde globale');
 para(a,'L’import vérifie toutes les données avant de les ajouter. Il ne remplace ni ne supprime les familles existantes. Les formats V0.1 et V0.2 sont migrés automatiquement.','muted');
 if(invalidRaw!==null)a.append(btn('Exporter les anciennes données sans validation',()=>downloadFile('vivre-histoire-recuperation.json',invalidRaw,'application/json'),'secondary'));
 try{for(const v of [1,2]){const raw=localStorage.getItem(KEY+'-backup-v'+v);if(raw)a.append(btn('Exporter la copie locale V0.'+v,()=>{const data=JSON.parse(raw);downloadFile('vivre-histoire-copie-v0'+v+'.json',JSON.stringify({format:'vivre-histoire-backup',version:1,runs:data.runs},null,2),'application/json')},'secondary'))}}catch{}
}
function sources(){let p=section('Repères historiques');para(p,'Les faits datés sont documentés. Les personnages, leurs dialogues et les indices de simulation sont des inventions. Le jeu propose un patrimoine en francs et un cas de succession simplifié, sans économie historique chiffrée ni simulation exhaustive du droit. Les situations militaires et les décès individuels sont des fictions. Les événements personnels facultatifs sont des scènes inventées ; leur fréquence et leurs effets ne représentent pas des statistiques historiques. Les connaissances et les affinités individuelles sont également fictives ; leurs noms utilisent le générateur d’époque. Les échos différés sont des mécanismes narratifs, pas des prévisions historiques ou des aptitudes héréditaires.');for(const [year,n]of Object.entries(news)){let d=el('article','entry');put(d,el('h3','',year+' · '+n.title),el('p','',n.text));link(d,n.url,'Consulter la référence');for(const ref of n.extra||[]){d.append(el('div','source-link'));link(d.lastChild,ref.url,ref.label)}p.append(d)}title(p,'Noms d’époque','h3');para(p,'Le générateur emploie une liste éditoriale de prénoms par génération et de patronymes. Elle ne reproduit pas les fréquences statistiques. Les patronymes des nouveaux enfants suivent celui du père dans le modèle simplifié ; les noms déjà enregistrés restent intacts.');link(p,nameSources.given,'Insee — fichier des prénoms (depuis 1900)');p.append(el('div','source-link'));link(p.lastChild,nameSources.surnames,'Insee — fichier des noms (depuis 1891)');p.append(el('div','source-link'));link(p.lastChild,nameSources.archives,'Archives de Paris — tables décennales');para(p,'Cartes postales : illustrations originales générées pour le jeu, inspirées de la photographie d’époque. Ni archives authentiques ni portraits des personnages réels. Les portraits familiaux restent stables. La banque des rencontres est élargie et contextualisée selon le lieu et la période : aucune nationalité ou origine ne se déduit d’un visage, et aucune proportion ethnique exacte n’est prétendue.');for(const [label,url] of portraitSources){const d=el('div','source-link');link(d,url,label);p.append(d)}}
initNavigation();render();

initPWA(()=>{if(view==='settings')render()});
