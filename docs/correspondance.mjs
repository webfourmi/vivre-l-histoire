// Un seul récit par foyer. Les dates de réponse sont des conventions narratives.
const person=(s,id)=>s.family.find(p=>p.id===id);
const letters=['carte','lettre'];
const log=s=>s.mail??[];
export function relatives(s,actorId=s.actorId,year=s.year){
 const p=person(s,actorId);
 if(!p?.stats||p.deathYear!==null&&p.deathYear<year||year-p.birthYear<6)return [];
 return s.family.filter(q=>q.id!==actorId&&(q.deathYear===null||q.deathYear>=year)&&(q.birthYear===null||year-q.birthYear>=6)&&
  ((p.partnerId===q.id&&q.joinedYear<=year)||(q.partnerId===p.id&&q.unionEnd>=year&&q.joinedYear<=year)||p.parents.includes(q.id)||q.parents.includes(p.id)||q.parents.some(id=>p.parents.includes(id))));
}
export function mailState(s){
 const rows=log(s),first=rows[0],last=rows.at(-1),reunion=rows.find(e=>e.action==='retour');
 const sent=rows.filter(e=>letters.includes(e.action));
 return {first,last,reunion,sent,received:sent.filter(e=>e.year<s.year),waiting:!!first&&!reunion,
  a:first&&person(s,first.actorId),b:first&&person(s,first.targetId)};
}
export function mailOptions(s,targetId){
 if(!s.chapter1940||s.ended||s.year<1940||s.year>1945)return [];
 const {first,last,reunion,received}=mailState(s);
 if(last?.year>=s.year||!relatives(s).some(p=>p.id===targetId))return [];
 if(!first)return s.year<=1943?[{id:'depart',label:'Raconter la séparation',delta:{bienetre:-3}}]:[];
 if(!((first.actorId===s.actorId&&first.targetId===targetId)||(first.actorId===targetId&&first.targetId===s.actorId)))return [];
 if(reunion)return s.year===1945?[{id:'memoire',label:'Raconter les années de séparation',delta:{savoir:3,liens:3}}]:[];
 const choices=[];
 if(s.year<1945)choices.push({id:'carte',label:'Envoyer une carte de nouvelles',delta:{liens:2}},
  {id:'lettre',label:'Écrire un souvenir de la maison',delta:{liens:3,energie:-2}});
 if(s.year>=1944)choices.push({id:'retour',label:'Organiser les retrouvailles',delta:{bienetre:received.length?6:3,liens:received.length?4:2}});
 choices.push({id:'attendre',label:s.year===1945?'Garder la porte ouverte':'Attendre des nouvelles',delta:{energie:2}});
 return choices;
}
export function mailText(s,e){
 const a=person(s,e.actorId).name,b=person(s,e.targetId).name;
 const rank=log(s).filter(x=>x.action===e.action&&x.year<e.year).length;
 const cards=[
  ['Je vais bien. Nous avons trouvé où loger. Donne vite de tes nouvelles.','Ta carte est arrivée. J’ai reconnu ton écriture avant de lire ton nom. Je conserve chaque ligne.'],
  ['Un mot à la hâte. Je garde ton adresse dans la poche de mon manteau. Je pense à toi.','J’ai glissé ta carte dans mon livre. À chaque page, je la retrouve.'],
  ['Il a plu tout le jour. On a rentré le linge juste à temps. Et chez toi ?','Ici aussi ! On a tendu une corde dans la cuisine. Il faut se baisser pour passer.'],
  ['Mon adresse reste la même. La tienne aussi ? Je t’embrasse.','Oui, toujours la même. Le facteur me connaît maintenant.']
 ];
 const memories=[
  s.region==='paris'?['Ce matin, le bruit des pas dans l’escalier m’a rappelé nos courses pour arriver le premier au palier. Tu te souviens de la marche qui craquait ?','Oui, la troisième marche ! Je l’entends encore. En rentrant, nous la franchirons ensemble.']:['J’ai repensé au chemin creux derrière la maison. Les mûres tachaient nos manches. Il y a des choses que je voudrais te raconter de vive voix.','Je me souviens du chemin et des mûres. Nous y retournerons quand ce sera possible.'],
  ['Le pied de la table boite ici aussi. Tu te rappelles ce que nous glissions sous le nôtre ?','Un valet de trèfle plié en quatre ! Pendant des mois nous avons joué avec trente et une cartes.'],
  ['J’ai entendu siffler un air que nous chantions en faisant la vaisselle. Je ne retrouve plus la fin.','Nous ne la savions pas non plus. On inventait un couplet différent chaque soir.'],
  ['Je dessine de mémoire notre cuisine. La pendule était-elle au-dessus de la porte ?','Au-dessus du buffet. J’ajoute sur ton dessin la petite clé pour la remonter.']
 ];
 const exchange=(e.action==='carte'?cards:memories)[rank];
 const text={
  depart:[a+' et '+b+' se séparent',e.year===1940?'Au moment du départ, chacun recopie la même adresse sur un bout de papier. Les deux bagages prennent des chemins différents.':'Un hébergement se libère chez des proches. Il faut vivre séparément pour un temps. On convient de se donner des nouvelles.'],
  carte:['Une carte de '+a+' à '+b,exchange?.[0]],
  lettre:['Une lettre de '+a+' à '+b,exchange?.[0]],
  attendre:['L’attente de '+a,e.year===1945?'La guerre est finie, mais on ignore encore quand le voyage sera possible. Le carnet reste ouvert.':'Les jours passent sans nouvel envoi. On garde l’adresse à portée de main.'],
  retour:['Les retrouvailles de '+a+' et '+b,log(s).some(x=>letters.includes(x.action)&&x.year<e.year)?'Avant même de poser les valises, on ressort le courrier. Certaines phrases sont restées en mémoire.':'Un long silence, puis les premières nouvelles échangées autour de la table. Peu à peu, les gestes familiers reviennent.'],
  memoire:['Le récit de '+a+' et '+b,'Chacun raconte la même journée de son point de vue. Les deux souvenirs trouvent leur place dans le carnet.']
 }[e.action];
 return {title:text[0],body:text[1],reply:!letters.includes(e.action)?null:e.year>=s.year?null:
  b+' à '+a+' · '+exchange[1]};
}
export function validateMail(s){
 if(!Object.hasOwn(s,'mail'))return true;
 if(!s.chapter1940||!Array.isArray(s.mail)||!s.mail.length||s.mail.length>6)return false;
 const past=[];
 for(const e of s.mail){
  if(!e||!Number.isInteger(e.year)||e.year>Math.min(s.year,1945)||typeof e.actorId!=='string'||typeof e.targetId!=='string')return false;
  const choice=mailOptions({...s,year:e.year,ended:false,actorId:e.actorId,mail:past},e.targetId).find(c=>c.id===e.action);
  if(!choice||!e.changes||Object.keys(e.changes).length!==Object.keys(choice.delta).length)return false;
  for(const [k,d] of Object.entries(choice.delta)){
   const v=e.changes[k];if(!Number.isInteger(v)||v<Math.min(0,d)||v>Math.max(0,d))return false;
  }
  past.push(e);
 }
 return true;
}
