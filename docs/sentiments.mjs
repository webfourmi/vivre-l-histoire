import {socialRules,romanceAge} from './social-rules.mjs';
import {affinity} from './personnalites.mjs';
import {historicalFace} from './portraits-historiques.mjs';
// Fiction familiale. La cadence, les seuils et les lieux sont des conventions de jeu.
import {seededRandom,generateIdentity} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {lastYear} from './calendrier.mjs';
const get=(s,id)=>s.family.find(p=>p.id===id);
const pick=(rng,items)=>items[Math.floor(rng()*items.length)];
export const loveLabels={meet:'Faire une rencontre',date:'Proposer un rendez-vous',letter:'Écrire une lettre',declare:'Avouer mes sentiments',engage:'Proposer des fiançailles',marry:'Se marier',leave:'Mettre fin à la relation',separate:'Se séparer',single:'Rester célibataire'};
const war=y=>y>=1914&&y<=1918||y>=1940&&y<=1944;
export function venues(s,year=s.year,actorId=s.actorId){
 const city=s.region==='paris',teen=socialRules(s,year)&&year-get(s,actorId).birthYear<18;
 return [
  ...(!war(year)?[['bal',city?'Au bal du quartier':'Au bal du village','La musique s’arrête. Au lieu de repartir, vous restez à bavarder près de la porte.']]:[]),
  ...(!teen?[['travail',war(year)?'À l’atelier d’entraide':'Au travail','Vous rangez les outils ensemble. Une plaisanterie suffit à engager la conversation.']]:[]),
  ['marche',city?'Au marché couvert':'Sur la place du marché',war(year)?'La file avance lentement. Vous parlez de ce que chacun prépare avec si peu.':'Un panier se renverse. En ramassant les pommes, vous éclatez de rire.'],
  ['amis',s.wealth==='aise'?'Lors d’un dîner chez des amis':'Chez des amis',s.wealth==='aise'?'Votre hôte vous place côte à côte. Le dessert arrive sans que vous ayez vu passer le temps.':'Une voisine a mis une chaise de plus autour de la table. Vous partagez le pain et des souvenirs.']
 ];
}
function candidate(s,p,e){
 const rng=seededRandom([sideSeed(s),'coeur',p.id,e.year,e.place].join('|'));
 const sex=p.sex==='f'?'m':'f',offset=Math.floor(rng()*11)-5,young=e.young===true,birthYear=young?Math.max(1884,e.year-20,Math.min(e.year-16,p.birthYear+Math.max(-1,Math.min(1,offset)))):Math.max(1884,Math.min(e.year-21,p.birthYear+offset));
 const identity=generateIdentity(sex,birthYear,s.region,rng);
 const pool=e.place==='marche'?['Maraîcher|Maraîchère','Épicier|Épicière','Fleuriste|Fleuriste']:
  e.place==='travail'?['Relieur|Relieuse','Tailleur|Couturière','Horloger|Horlogère']:
  s.region==='village'?['Instituteur|Institutrice','Cultivateur|Cultivatrice','Boulanger|Boulangère']:
  s.wealth==='aise'?['Libraire|Libraire','Pianiste|Pianiste','Professeur|Professeure']:['Imprimeur|Brodeuse','Employé|Employée','Boulanger|Boulangère'];
 const rawTrade=pick(rng,pool).split('|')[sex==='f'?1:0],trade=young?'Études ou apprentissage':rawTrade;
 const character=pick(rng,['Un peu timide, passion de lecture','Esprit vif, goût de la danse','Grande patience, passion du jardin','Tempérament indépendant, goût des voyages']);
 const rawSituation=pick(rng,['Célibataire, vit chez ses parents','Célibataire, vit de son travail',sex==='f'?'Veuve, vit avec sa sœur':'Veuf, vit avec sa sœur']),situation=young?'Jeune célibataire, vit au foyer familial':rawSituation;
 const oldFace=Math.floor(rng()*3);
 const face=e.portraitVersion===2?historicalFace(s.region,e.year,sideSeed(s)+'|coeur|'+p.id+'|'+e.year+'|'+e.place):oldFace;
 return {...identity,id:'coeur-'+p.id+'-'+e.year,sex,birthYear,trade,character,situation,face,family:false,preference:rng()<.5?'date':'letter',interest:25+Math.floor(rng()*26)};
}
export function romanticProfile(s,p){
 if(!p?.id.startsWith('coeur-')||p.character)return p;
 const meet=(s.love??[]).find(e=>e.action==='meet'&&'coeur-'+e.actorId+'-'+e.year===p.id);
 return meet?{...p,character:candidate(s,get(s,meet.actorId),meet).character}:p;
}
const unionAt=(s,id,y)=>s.family.find(q=>q.role==='Conjoint'&&q.partnerId===id&&q.joinedYear<=y&&(q.unionEnd??Infinity)>=y&&(q.deathYear??Infinity)>=y);
const rows=(s,id)=>(s.love??[]).filter(e=>e.actorId===id);
function options(s,p,year,state,partner){
 if(year-p.birthYear<romanceAge(s,year)||year>(p.deathYear??Infinity))return [];
 if(partner)return ['separate'];
 if(!state.contact)return ['meet','single'];
 const a=['letter'];
 if(year<1914||year>1918||!p.war)a.push('date');
 if(state.stage==='meeting'&&state.mine>=55)a.push('declare');
 const adult=year-p.birthYear>=21&&year-state.contact.birthYear>=21;
 if(state.stage==='couple'&&adult)a.push('engage');
 if(state.stage==='engaged'&&adult)a.push('marry');
 return [...a,'leave'];
}
function replay(s,p,history,validate=false){
 const state={contact:null,mine:0,theirs:0,stage:'single',memories:[]};
 let letters=0,dates=0;
 for(const e of history){
  const q=unionAt(s,p.id,e.year);
  if(validate){
   if(!options(s,p,e.year,state,e.action==='marry'?null:q).includes(e.action))throw Error('Étape sentimentale incohérente.');
   if(e.action!=='meet'&&Object.hasOwn(e,'place'))throw Error('Lieu inattendu.');
   if(e.action==='meet'&&!venues(s,e.year,p.id).some(v=>v[0]===e.place))throw Error('Lieu inconnu.');
   if(e.action==='separate'&&(q.unionEnd!==e.year||q.deathYear!==null))throw Error('Séparation incohérente.');
   if(e.action==='marry'&&(!q||q.id!==state.contact.id||q.joinedYear!==e.year||q.name!==state.contact.name||q.sex!==state.contact.sex||q.givenName!==state.contact.givenName||q.surname!==state.contact.surname||q.birthYear!==state.contact.birthYear||q.loveFace!==state.contact.face))throw Error('Mariage incohérent.');
  }
  let text='',name=state.contact?.name??q?.name;
  if(e.action==='meet'){
   const c=candidate(s,p,e);state.contact=c;name=c.name;letters=0;dates=0;
   state.stage='meeting';state.mine=40;state.theirs=c.interest;
   const [,place,story]=venues(s,e.year,p.id).find(v=>v[0]===e.place);
   text=place+' · '+story;
  }else if(['date','letter'].includes(e.action)){
   const likes=state.contact.preference===e.action;
   const bond=e.affinityVersion===1?affinity(s,p,state.contact,e.year):null;
   const slow=socialRules(s,e.year);state.mine=Math.min(100,state.mine+(slow?8:20));state.theirs=Math.min(100,state.theirs+(slow?(likes?12:7):(likes?27:16))+(bond?.bonus??0));
   if(e.action==='letter'){
    const notes=[
     '« J’ai gardé le souvenir de notre première conversation. »',
     '« Je t’envoie un brin de lavande pour parfumer ton livre. »',
     '« À quoi ressemblerait un dimanche à deux ? »'
    ];
    const replies=likes?['« J’ai relu ta lettre trois fois. Quand pourrons-nous nous revoir ? »','« Chaque fois que je tourne une page, je pense à toi. »','« Une table près de la fenêtre et tout le temps de bavarder. »']:
     ['« Je me souviens surtout de ton sourire. »','« Merci pour ce parfum d’été. »','« Allons marcher pour en parler. »'];
    const i=letters++%notes.length;
    text='Ta lettre · '+notes[i]+' Réponse · '+replies[i];
   }else{
    const walks=[s.region==='paris'?'Sur les quais de la Seine, vous regardez passer les péniches.':'Le sentier longe les prés. Vous vous arrêtez sur un petit pont.',
     'Un orage vous oblige à partager le même abri. Vous évoquez vos familles.','Vous échangez vos livres préférés et convenez de les rapporter dimanche.'];
    text=walks[dates++%walks.length]+(likes?' Le retour paraît bien court.':' La conversation reste prudente.');
   }
  if(bond?.bonus)text+=' '+bond.text+' (attirance +'+bond.bonus+').';
  }else if(e.action==='declare'){
   if(state.theirs>=60){state.stage='couple';text='« Moi aussi, j’attendais ce moment. » Vous décidez de vous fréquenter.'}
   else text='« Laisse-moi encore un peu de temps. » Vous restez en contact, sans engagement.';
  }else if(e.action==='engage'){
   if(state.theirs>=75){state.stage='engaged';text='Vous annoncez vos fiançailles aux proches.'}
   else text='« Je tiens à toi, mais je préfère attendre. » Les fiançailles sont reportées.';
  }else{
   text={marry:'Vous vous mariez et commencez une vie commune.',separate:'Vos chemins se séparent. Les enfants gardent leurs liens avec leurs deux parents.',leave:'Vous prenez congé et reprenez chacun votre chemin.',single:'Tu choisis de rester célibataire cette année.'}[e.action];
   if(e.action==='marry')state.marriedContact=state.contact;
   state.stage='single';state.contact=null;
  }
  state.memories.push({...e,name,text});
 }
 return state;
}
export function loveState(s,id=s.actorId){
 const p=get(s,id),history=rows(s,id),state=replay(s,p,history);
 const spouse=get(s,p.partnerId),partner=spouse?.deathYear===null?spouse:null;
 const last=history.at(-1),used=last?.year===s.year;
 const actions=s.ended||used||!p.stats||p.deathYear!==null?[]:options(s,p,s.year,state,partner);
 return {...state,partner,used,actions,last};
}
export function loveChoice(s,year,id,action,place){
 if(year!==s.year||id!==s.actorId)throw Error('Cette rencontre n’est plus disponible.');
 const state=loveState(s);
 if(!state.actions.includes(action))throw Error('Décision sentimentale indisponible.');
 const n=structuredClone(s),p=get(n,id),entry={year,actorId:id,action};
 if(s.lineage&&['letter','date'].includes(action))entry.affinityVersion=1;
 if(action==='meet'){
  if(!venues(n).some(v=>v[0]===place))throw Error('Lieu indisponible.');
  entry.place=place;entry.portraitVersion=2;if(socialRules(s)&&s.age<21)entry.young=true;
 }
 if(action==='separate'){
  get(n,p.partnerId).unionEnd=year;p.partnerId=null;
 }
 if(action==='marry'){
  const c=state.contact,old=get(n,p.partnerId);
  if(old)old.unionEnd=old.deathYear;
  const {name,givenName,surname,sex,birthYear}=c;
  n.family.push({id:c.id,name,givenName,surname,sex,birthYear,role:'Conjoint',parents:[],stats:null,track:null,war:null,deathYear:null,partnerId:id,joinedYear:year,career:'inconnu',cash:0,debt:0,loveFace:c.face});
  p.partnerId=c.id;
 }
 n.love??=[];n.love.push(entry);
 return n;
}
export function validateLove(s){
 if(Object.hasOwn(s,'love')&&(!Array.isArray(s.love)||!s.love.length||s.love.length>62*s.family.length))return false;
 let year=1883;const seen=new Set();
 for(const e of s.love??[]){
  const p=get(s,e?.actorId);
  if(Object.hasOwn(e,'affinityVersion')&&(e.affinityVersion!==1||!['date','letter'].includes(e.action)||!s.lineage||e.year<s.lineage.from))return false;
  if(Object.hasOwn(e,'young')&&(e.young!==true||e.action!=='meet'||!socialRules(s,e.year)||e.year-p.birthYear>=21||e.year-p.birthYear<16))return false;
  if(e.action==='meet'&&p&&e.year-p.birthYear<21&&e.young!==true)return false;
  if(Object.hasOwn(e,'portraitVersion')&&(e.action!=='meet'||e.portraitVersion!==2))return false;
  if(!p?.stats||!Number.isInteger(e.year)||e.year<year||e.year>Math.min(s.year,lastYear(s))||seen.has(p.id+':'+e.year))return false;
  seen.add(p.id+':'+e.year);year=e.year;
 }
 for(const p of s.family){
  if(p.role!=='Conjoint'&&(Object.hasOwn(p,'unionEnd')||Object.hasOwn(p,'loveFace')))return false;
  if(!p.stats)continue;
  const history=rows(s,p.id);
  const spouses=s.family.filter(q=>q.role==='Conjoint'&&q.partnerId===p.id).sort((a,b)=>a.joinedYear-b.joinedYear);
  for(const [i,q] of spouses.entries()){
   if(i&&spouses[i-1].unionEnd>=q.joinedYear)return false;
   if(q.id.startsWith('coeur-')!==history.some(e=>e.action==='marry'&&e.year===q.joinedYear))return false;
   if(!q.id.startsWith('coeur-')&&(Object.hasOwn(q,'loveFace')||history.some(e=>e.year<=q.joinedYear)))return false;
   if(Object.hasOwn(q,'unionEnd')){
    if(!Number.isInteger(q.unionEnd)||q.unionEnd<=q.joinedYear||q.unionEnd>s.year||q.id===p.partnerId)return false;
    if(q.unionEnd===q.deathYear&&!spouses[i+1])return false;
    if(q.unionEnd!==q.deathYear&&!history.some(e=>e.action==='separate'&&e.year===q.unionEnd))return false;
   }else if(p.partnerId!==q.id)return false;
  }
  replay(s,p,history,true);
 }
 return true;
}
export function prospects(s){
 const p=get(s,s.actorId);
 if(!loveState(s).actions.includes('meet'))return [];
 return venues(s).map(([place,label])=>({place,label,contact:candidate(s,p,{year:s.year,place,portraitVersion:2,...(socialRules(s)&&s.age<21?{young:true}:{})})}));
}

// Retrouver la personne fiancée avant la première décision amoureuse de l’année.
export function engagedBefore(s,id,year){
 const state=replay(s,get(s,id),rows(s,id).filter(e=>e.year<year));
 return state.stage==='engaged'?state.contact:null;
}
