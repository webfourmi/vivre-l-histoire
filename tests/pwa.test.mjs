import {jobs} from '../docs/metiers.mjs';
import {historicalAssets} from '../docs/illustrations-histoire.mjs';
import {streetPhotoAssets} from '../docs/illustrations-rue.mjs';
import {createHash} from 'node:crypto';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import vm from 'node:vm';
import {familyTreeSVG} from '../docs/family-svg.mjs';
import {migrate} from '../docs/engine.mjs';
import {postcards} from '../docs/postcards.mjs';
import {portraitPaths} from '../docs/portraits.mjs';
const dist=new URL('../docs/',import.meta.url);
test('manifest installability metadata, assets exist, PNG dimensions, SVG preserved',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('manifest.webmanifest',dist),'utf8'));
 assert.equal(manifest.display,'standalone');assert.equal(manifest.start_url,'./');assert.equal(manifest.scope,'./');
 for(const size of [192,512]){const i=manifest.icons.find(x=>x.sizes===size+'x'+size);assert.ok(i);const png=await fs.readFile(new URL(i.src,dist));assert.equal(png.readUInt32BE(16),size);assert.equal(png.readUInt32BE(20),size)}
 assert.ok(manifest.icons.some(i=>i.type==='image/svg+xml'));
});
test('service worker precaches all application modules, serves offline and leaves other caches intact',async()=>{
 const source=await fs.readFile(new URL('sw.js',dist),'utf8'),handlers=new Map(),storage=new Map([['unrelated-cache',new Map()],['vivre-histoire-github-shell-old',new Map()]]);let claimed=false,skipped=false,networkCalls=0;
 const scope='https://game.example/vivre-l-histoire/';
 const self={registration:{scope},clients:{claim(){claimed=true}},skipWaiting(){skipped=true},addEventListener(k,f){handlers.set(k,f)}};
 const caches={async open(k){if(!storage.has(k))storage.set(k,new Map());const map=storage.get(k);return {async addAll(urls){for(const req of urls){const path=new URL(req.url).pathname.slice(new URL(scope).pathname.length)||'index.html';const data=await fs.readFile(new URL(path,dist));map.set(req.url,data)}},async match(url){return map.get(String(url))}}},async keys(){return [...storage.keys()]},async delete(k){return storage.delete(k)}};
 vm.runInNewContext(source,{self,caches,URL,Request,fetch:()=>{networkCalls++;throw Error('offline')}});
 let pending;handlers.get('install')({waitUntil(p){pending=p}});await pending;
 handlers.get('activate')({waitUntil(p){pending=p}});await pending;assert.ok(claimed);assert.ok(storage.has('unrelated-cache'));assert.ok(!storage.has('vivre-histoire-github-shell-old'));
 const response=async(path,mode)=>{let response;handlers.get('fetch')({request:{method:'GET',url:scope+path,mode},respondWith(p){response=p}});return response?await response:undefined};
 const html=await response('','navigate');assert.match(html.toString(),/V0.19.3/);
 for(const file of ['seasonal-growth.mjs','revers.mjs','traces.mjs','nouvelles.mjs','profession.mjs','finances.mjs','envies.mjs','personnalites.mjs','scenes-vie.mjs','proches.mjs','aines-data.mjs','lignees.mjs','actualite.mjs','actualite-data.mjs','cartes/objets-epoques.webp','convalescence.mjs','aleas.mjs','mortalite-data.mjs','ui.mjs','chroniques.mjs','equilibre.mjs','carnet.mjs','autonomie.mjs','etapes-vie.mjs','famille-fetes.mjs','entraide.mjs','habitants.mjs','rue-svg.mjs','rues.mjs','quartier.mjs','economie.mjs','monnaie.mjs','cartes/monnaie.webp','vetements.mjs','annual-plan.mjs','information.mjs','cartes/information.webp','transports.mjs','cartes/transports.webp','hygiene.mjs','cartes/hygiene.webp','alimentation.mjs','cartes/alimentation.webp','foyer.mjs','fetes.mjs','loisirs.mjs','cartes/loisirs.webp','commerces.mjs','cartes/mercerie.webp','ressources.mjs','saisons.mjs','mobilite.mjs','logement.mjs','cartes/interieurs.webp','sentiments.mjs','engine.mjs','metiers.mjs','carrieres.mjs','evenements-metiers.mjs','education.mjs','bilan.mjs','correspondance.mjs','calendrier.mjs','occupation.mjs','personal-events.mjs','relations.mjs','long-story.mjs','names.mjs','postcards.mjs','portraits.mjs','legacy-v2.mjs','content.mjs','pwa.mjs','family-svg.mjs','style.css','manifest.webmanifest','icon-192.png','icon-512.png','illustration.svg'])assert.ok(await response(file,'cors'),file);
 for(const card of postcards)assert.ok(await response(card.src,'cors'),card.src);
 for(const file of await fs.readdir(new URL('entourage/',dist)))assert.ok(await response('entourage/'+file,'cors'),file);
 for(const src of portraitPaths)assert.ok(await response(src,'cors'),src);
 const hashes=new Set();for(const j of jobs){const path='cartes/metiers/'+j.id+'.webp',image=await response(path,'cors');assert.ok(image,path);assert.equal(image.toString('ascii',8,12),'WEBP');hashes.add(createHash('sha256').update(image).digest('hex'))}
 assert.equal(hashes.size,jobs.length,'une illustration différente par métier');assert.ok(await response('career-life.mjs','cors'));
 const newHashes=new Set();for(const path of new Set([...historicalAssets,...streetPhotoAssets])){const image=await response(path,'cors');assert.ok(image,path);assert.equal(image.toString('ascii',8,12),'WEBP');if(/^cartes\/(histoire|rues)\//.test(path))newHashes.add(createHash('sha256').update(image).digest('hex'));}
 assert.equal(newHashes.size,32);for(const path of ['illustrations-histoire.mjs','illustrations-rue.mjs'])assert.ok(await response(path,'cors'));
 assert.equal(networkCalls,0);assert.equal(await response('not-game-data.json','cors'),undefined);
 handlers.get('message')({data:{type:'ACTIVATE_UPDATE'}});assert.ok(skipped);
});
test('SVG tree is exported as vector markup with escaped family names and generations',async()=>{
 const raw=JSON.parse(await fs.readFile(new URL('./fixtures/v02-complete.json',import.meta.url),'utf8'));
 // Escaping test on the output generator itself: the rendering must not interpret a name as markup.
 const s=migrate(raw);s.family.find(p=>p.id==='p0').name='<Louise & famille>';
 const svg=familyTreeSVG(s);assert.match(svg,/^<svg xmlns="http:\/\/www.w3.org\/2000\/svg"/);assert.match(svg,/Génération 2/);assert.match(svg,/&lt;Louise &amp; famille&gt;/);assert.ok(!svg.includes('<Louise'));assert.match(svg,/<path d=/);
});
test('private-site manifest requests credentials and remains installable',async()=>{
 const html=await fs.readFile(new URL('index.html',dist),'utf8');
 assert.match(html,/<link rel="manifest" href="manifest\.webmanifest" crossorigin="use-credentials">/);
 const manifest=JSON.parse(await fs.readFile(new URL('manifest.webmanifest',dist),'utf8'));
 assert.equal(manifest.prefer_related_applications,false);
 const source=(await fs.readFile(new URL('pwa.mjs',dist),'utf8')).replace(/export /g,'')+'\n;globalThis.pwa={initPWA,pwaStatus,installPWA};';
 const handlers=new Map(),window={isSecureContext:true,addEventListener:(event,fn)=>handlers.set(event,fn)};window.top=window.self=window;
 const document={querySelector:()=>({href:'https://game.example/manifest.webmanifest'}),addEventListener(){}};
 let auth=true,options,called=0;
 const registration={addEventListener(){},update:async()=>{}};
 const navigator={onLine:true,serviceWorker:{addEventListener(){},register:async()=>registration,ready:Promise.resolve()}};
 const sandbox={window,document,navigator,matchMedia:()=>({matches:false}),fetch:async(url,opts)=>{assert.equal(url,'https://game.example/manifest.webmanifest');options=opts;return {ok:true,json:async()=>{if(!auth)throw Error('login HTML');return manifest}}}};
 vm.runInNewContext(source,sandbox);
 sandbox.pwa.initPWA(()=>{});
 await new Promise(resolve=>setImmediate(resolve));
 assert.equal(options.credentials,'include');assert.equal(sandbox.pwa.pwaStatus().manifestState,'ready');
 assert.equal(sandbox.pwa.pwaStatus().offlineReady,true);
 handlers.get('beforeinstallprompt')({preventDefault(){},async prompt(){called++},userChoice:Promise.resolve({outcome:'accepted'})});
 assert.ok(sandbox.pwa.pwaStatus().installable);
 assert.equal(await sandbox.pwa.installPWA(),true);assert.equal(called,1);
 assert.equal(await sandbox.pwa.installPWA(),false);
 auth=false;handlers.get('online')();await new Promise(resolve=>setImmediate(resolve));
 assert.equal(sandbox.pwa.pwaStatus().manifestState,'failed');
});
test('GitHub Pages app starts and caches within a repository subdirectory, not the shared origin root',async()=>{
 const manifest=JSON.parse(await fs.readFile(new URL('manifest.webmanifest',dist),'utf8'));
 const base='https://webfourmi.github.io/vivre-l-histoire/manifest.webmanifest';
 assert.equal(new URL(manifest.start_url,base).href,'https://webfourmi.github.io/vivre-l-histoire/');
 assert.equal(new URL(manifest.scope,base).href,'https://webfourmi.github.io/vivre-l-histoire/');
 for (const icon of manifest.icons) assert.ok(new URL(icon.src,base).pathname.startsWith('/vivre-l-histoire/'));
 const html=await fs.readFile(new URL('index.html',dist),'utf8');
 assert.match(html,/src="ui\.mjs"/);assert.match(html,/href="style\.css"/);
 assert.ok(await fs.stat(new URL('.nojekyll',dist)));
 const sw=await fs.readFile(new URL('sw.js',dist),'utf8');assert.match(sw,/const PREFIX='vivre-histoire-github-shell-'/);
});
