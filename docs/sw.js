/* V0.9.5 — only the static game shell is cached. Player data remains in localStorage. */
const CACHE='vivre-histoire-github-shell-v095-20261227-1';
const PREFIX='vivre-histoire-github-shell-';
const FILES=['./entraide.mjs','./habitants.mjs','./rue-svg.mjs','./rues.mjs','./quartier.mjs','./economie.mjs','./monnaie.mjs','./cartes/monnaie.webp','./vetements.mjs','./annual-plan.mjs','./information.mjs','./cartes/information.webp','./transports.mjs','./cartes/transports.webp','./hygiene.mjs','./cartes/hygiene.webp','./alimentation.mjs','./cartes/alimentation.webp','./fetes.mjs','./loisirs.mjs','./cartes/loisirs.webp','./commerces.mjs','./cartes/mercerie.webp','./mobilite.mjs','./logement.mjs','./cartes/interieurs.webp','./foyer.mjs','./sentiments.mjs','./correspondance.mjs','./calendrier.mjs','./occupation.mjs','./cartes/paris-1940.webp','./cartes/paris-1941.webp','./cartes/paris-1942.webp','./cartes/paris-1943.webp','./cartes/paris-1944.webp','./cartes/paris-1945.webp','./cartes/village-1940.webp','./cartes/village-1941.webp','./cartes/village-1942.webp','./cartes/village-1943.webp','./cartes/village-1944.webp','./cartes/village-1945.webp','./entourage/f-0-ado.webp','./entourage/f-0-adulte.webp','./entourage/f-0-enfant.webp','./entourage/f-0-mature.webp','./entourage/f-1-ado.webp','./entourage/f-1-adulte.webp','./entourage/f-1-enfant.webp','./entourage/f-1-mature.webp','./entourage/f-2-ado.webp','./entourage/f-2-adulte.webp','./entourage/f-2-enfant.webp','./entourage/f-2-mature.webp','./entourage/m-0-ado.webp','./entourage/m-0-adulte.webp','./entourage/m-0-enfant.webp','./entourage/m-0-mature.webp','./entourage/m-1-ado.webp','./entourage/m-1-adulte.webp','./entourage/m-1-enfant.webp','./entourage/m-1-mature.webp','./entourage/m-2-ado.webp','./entourage/m-2-adulte.webp','./entourage/m-2-enfant.webp','./entourage/m-2-mature.webp','./','./index.html','./style.css','./ui.mjs','./engine.mjs','./metiers.mjs','./carrieres.mjs','./evenements-metiers.mjs','./education.mjs','./bilan.mjs','./personal-events.mjs','./relations.mjs','./long-story.mjs','./names.mjs','./postcards.mjs','./portraits.mjs','./legacy-v2.mjs','./content.mjs','./pwa.mjs','./family-svg.mjs','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./illustration.svg','./cartes/paris-1889.webp','./cartes/paris-1895.webp','./cartes/paris-1906.webp','./cartes/paris-1913.webp','./cartes/paris-1920.webp','./cartes/paris-1938.webp','./cartes/village-1889.webp','./cartes/village-1895.webp','./cartes/village-1906.webp','./cartes/village-1913.webp','./cartes/village-1920.webp','./cartes/village-1938.webp','./cartes/famille-1890.webp','./cartes/famille-1897.webp','./cartes/famille-1903.webp','./cartes/famille-1916.webp','./cartes/famille-1928.webp','./cartes/famille-1936.webp','./cartes/paris-1884.webp','./cartes/village-1884.webp','./cartes/paris-1900.webp','./cartes/village-1900.webp','./cartes/paris-1916.webp','./cartes/village-1916.webp','./cartes/paris-1925.webp','./cartes/village-1925.webp','./cartes/paris-1935.webp','./cartes/village-1935.webp','./cartes/famille-1908.webp','./cartes/famille-1933.webp','./portraits/f-a-bebe.webp','./portraits/f-a-enfant.webp','./portraits/f-a-ado.webp','./portraits/f-a-adulte.webp','./portraits/f-a-mature.webp','./portraits/f-a-aine.webp','./portraits/f-b-bebe.webp','./portraits/f-b-enfant.webp','./portraits/f-b-ado.webp','./portraits/f-b-adulte.webp','./portraits/f-b-mature.webp','./portraits/f-b-aine.webp','./portraits/m-a-bebe.webp','./portraits/m-a-enfant.webp','./portraits/m-a-ado.webp','./portraits/m-a-adulte.webp','./portraits/m-a-mature.webp','./portraits/m-a-aine.webp','./portraits/m-b-bebe.webp','./portraits/m-b-enfant.webp','./portraits/m-b-ado.webp','./portraits/m-b-adulte.webp','./portraits/m-b-mature.webp','./portraits/m-b-aine.webp'];
self.addEventListener('install',event=>{
 event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(FILES.map(url=>new Request(new URL(url,self.registration.scope),{cache:'reload',credentials:'same-origin'})))));
});
self.addEventListener('activate',event=>{
 event.waitUntil((async()=>{for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);await self.clients.claim()})());
});
self.addEventListener('message',event=>{if(event.data?.type==='ACTIVATE_UPDATE')self.skipWaiting()});
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET')return;
 const url=new URL(event.request.url),scope=new URL(self.registration.scope);
 if(url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
 const relative='./'+url.pathname.slice(scope.pathname.length);
 const target=event.request.mode==='navigate'?'./index.html':relative;
 if(!FILES.includes(target))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  const cached=await cache.match(new URL(target,self.registration.scope),{ignoreSearch:true});
  if(cached)return cached;
  return fetch(event.request);
 })());
});
