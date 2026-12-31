import {seededRandom} from './names.mjs';
import {sideSeed} from './personal-events.mjs';
import {livingRhythm} from './equilibre.mjs';
import {occupation,schoolEnd} from './metiers.mjs';
// Fictional setbacks, not historical incidence rates. Independent seeded stream;
// no new random draw on reload and no mortality effects.
const events=[
 {id:'child',title:'Un jeu tourne mal',min:4,max:10,delta:{bienetre:-7,energie:-3},story:'Un jeu s’interrompt sur une déception. Il faudra du temps pour retrouver le plaisir de jouer.'},
 {id:'lesson',title:'Des semaines de classe manquées',min:6,max:18,school:true,delta:{savoir:-6,bienetre:-5},story:'Une interruption des apprentissages rend la reprise difficile.'},
 {id:'exam',title:'Une épreuve décevante',min:12,max:25,school:true,delta:{savoir:-5,bienetre:-8},story:'Tu dois retravailler des notions que tu croyais acquises.'},
 {id:'practice',title:'Un geste perdu faute de pratique',min:12,max:99,delta:{habilete:-6,bienetre:-4},story:'Un geste autrefois familier demande à nouveau de l’entraînement.'},
 {id:'work',title:'Une commande manquée',min:16,max:75,work:true,delta:{habilete:-5,reputation:-4,bienetre:-5},story:'Un travail ne répond pas aux attentes. Tu dois revoir ta méthode.'},
 {id:'strain',title:'Une période de fatigue',min:6,max:99,delta:{energie:-9,bienetre:-6},story:'Le quotidien devient plus pesant et les occupations habituelles demandent davantage d’efforts.'},
 {id:'conflict',title:'Un désaccord avec l’entourage',min:6,max:99,delta:{liens:-5,bienetre:-7},story:'Un malentendu laisse des tensions dans le cercle des proches.'},
 {id:'worry',title:'Des nouvelles préoccupantes',min:4,max:99,delta:{bienetre:-9,energie:-4},story:'L’inquiétude prend le pas sur les projets habituels.'},
 {id:'war',title:'Un quotidien bouleversé par la guerre',min:6,max:99,war:true,delta:{savoir:-4,habilete:-3,bienetre:-10},story:'Les contraintes de la période interrompent tes habitudes et tes apprentissages.'},
 {id:'crisis',title:'Des projets contrariés par la crise',min:16,max:99,crisis:true,delta:{habilete:-4,bienetre:-8,reputation:-2},story:'L’incertitude économique te contraint à remettre tes projets à plus tard.'},
 {id:'elder',title:'Des gestes moins assurés',min:55,max:99,delta:{habilete:-5,energie:-5,bienetre:-3},story:'Certains gestes demandent plus de patience qu’avant.'}
];
export function annualSetback(s){
 if(!livingRhythm(s)||s.ended||s.age<4)return null;
 const p=s.family.find(q=>q.id===s.actorId),war=s.year>=1914&&s.year<=1918||s.year>=1939&&s.year<=1944,crisis=s.year>=1931&&s.year<=1935;
 const occupationNow=occupation(s),school=s.age<schoolEnd(s.year)||!!occupationNow.training||p.track==='etudes';
 const pool=events.filter(e=>s.age>=e.min&&s.age<=e.max&&(!e.school||school)&&(!e.work||occupationNow.work)&&(!e.war||war)&&(!e.crisis||crisis));
 const seed=sideSeed(s)+'|revers-v1|'+p.id+'|'+s.year;
 if(seededRandom(seed+'|chance')()>=(war?.40:crisis?.34:.27))return null;
 const recent=s.journal.slice(-4).flatMap(j=>j.echoes);
 const fresh=pool.filter(e=>!recent.some(x=>x.startsWith('Revers · '+e.title+' · ')));
 const eligible=fresh.length?fresh:pool;
 // A relevant historical pressure gets an additional chance, not a guaranteed event.
 const weighted=eligible.flatMap(e=>e.war||e.crisis?[e,e,e]:[e]);
 return weighted[Math.floor(seededRandom(seed+'|event')()*weighted.length)]??null;
}
