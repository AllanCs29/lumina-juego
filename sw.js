/* Lúmina v0.11.0 — same-origin offline app shell, no tracking or external requests. */
const RELEASE='0.11.0';
const CACHE='lumina-app-'+RELEASE;
const CORE=['./index.html','./manifest.webmanifest','./icon.svg','./story-finale.js','./audio-system.js','./gameplay-core.js','./polish-system.js','./hero-atlas.png','./physics-engine.js','./guided-help.js','./controller-system.js','./block-drag.js','./flow-model.js','./flow-learning.js','./written-logic.js','./written-station.js','./island-map.js','./radio-model.js','./radio-art.js','./radio.js','./radio.css'].map(path=>/\.(js|css)$/.test(path)?path+'?v='+RELEASE:path);
async function install(){
 const cache=await caches.open(CACHE);
 const requests=CORE.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'}));
 await cache.addAll(requests);
 const page=await cache.match('./index.html');
 if(!(await page.text()).includes('src="./flow-learning.js?v='+RELEASE+'"'))throw Error('La página y los módulos pertenecen a versiones distintas.');
 await self.skipWaiting();
}
self.addEventListener('install',event=>event.waitUntil(install()));
self.addEventListener('activate',event=>{
 event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith('lumina-app-')&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));
});
self.addEventListener('fetch',event=>{
 const request=event.request,url=new URL(request.url);
 if(request.method!=='GET'||url.origin!==self.location.origin)return;
 let key=request;
 if(request.mode==='navigate'){
  const scope=new URL(self.registration.scope);
  if(url.pathname!==scope.pathname&&url.pathname!==new URL('index.html',scope).pathname)return;
  key='./index.html';
 }
 event.respondWith(caches.open(CACHE).then(cache=>cache.match(key)).then(found=>found||fetch(request)));
});
self.addEventListener('message',event=>{if(event.data?.type==='SKIP_WAITING')self.skipWaiting();});
