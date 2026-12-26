/* V0.4.1 — only the static game shell is cached. Player data remains in localStorage. */
const CACHE='vivre-histoire-github-shell-v041-20261226-1';
const PREFIX='vivre-histoire-github-shell-';
const FILES=['./','./index.html','./style.css','./ui.mjs','./engine.mjs','./names.mjs','./postcards.mjs','./legacy-v2.mjs','./content.mjs','./pwa.mjs','./family-svg.mjs','./manifest.webmanifest','./icon.svg','./icon-192.png','./icon-512.png','./illustration.svg','./cartes/paris-1884.webp','./cartes/village-1884.webp','./cartes/paris-1900.webp','./cartes/village-1900.webp','./cartes/paris-1916.webp','./cartes/village-1916.webp','./cartes/paris-1925.webp','./cartes/village-1925.webp','./cartes/paris-1935.webp','./cartes/village-1935.webp','./cartes/famille-1908.webp','./cartes/famille-1933.webp'];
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
