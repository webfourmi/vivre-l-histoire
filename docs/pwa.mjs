let deferred=null,registration=null,ready=false,failed=false,manifestState="checking",updating=false,listener=()=>{};
const notify=()=>listener();
export const pwaStatus=()=>({installable:!!deferred,installed:matchMedia('(display-mode: standalone)').matches||navigator.standalone===true,offlineReady:ready,offline:!navigator.onLine,update:!!registration?.waiting,failed,manifestState,embedded:window.top!==window.self,secure:window.isSecureContext===true});
export function initPWA(onChange){
 listener=onChange;
 window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;notify()});
 window.addEventListener('appinstalled',()=>{deferred=null;notify()});
 window.addEventListener('online',()=>{checkManifest();notify()});window.addEventListener('offline',notify);
 document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){registration?.update().catch(()=>{});notify()}});
 checkManifest();
 if(!('serviceWorker' in navigator)){failed=true;notify();return}
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating)location.reload();else notify()});
 navigator.serviceWorker.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
  registration=reg;
  reg.addEventListener('updatefound',()=>{const worker=reg.installing;worker?.addEventListener('statechange',()=>{if(worker.state==='installed')notify();if(worker.state==='redundant'&&!ready){failed=true;notify()}})});
  notify();
  navigator.serviceWorker.ready.then(()=>{ready=true;failed=false;notify()});
 }).catch(()=>{failed=true;notify()});
}
async function checkManifest(){
 if(!navigator.onLine){manifestState='offline';notify();return}
 try{
  const link=document.querySelector('link[rel="manifest"]');
  const response=await fetch(link.href,{credentials:'include',cache:'no-cache'});
  if(!response.ok)throw Error('HTTP '+response.status);
  const manifest=await response.json();
  if(!manifest.name||manifest.display!=='standalone'||!manifest.icons?.some(i=>i.sizes==='192x192')||!manifest.icons?.some(i=>i.sizes==='512x512'))throw Error('Manifest incomplete');
  manifestState='ready';
 }catch{manifestState='failed'}
 notify();
}
export async function installPWA(){
 if(!deferred)return false;
 const prompt=deferred;deferred=null;notify();await prompt.prompt();const choice=await prompt.userChoice;return choice.outcome==='accepted';
}
export function activateUpdate(){if(registration?.waiting){updating=true;registration.waiting.postMessage({type:'ACTIVATE_UPDATE'});return true}return false}
