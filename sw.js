const version='1.2.0';
const cacheName='lumina-app-'+version;
const resources=[
  'index.html','aprender.html','curso.html','logica.html','estacion-03.html','icon.svg','manifest.webmanifest',
  'assets/nunito.woff2','assets/plex.woff2',
  'app/style.css?v='+version,'app/main.js?v='+version,
  ...['route','ui','play','engine','art','lesson','projects','foundations'].map(name=>'app/'+name+'.js?v='+version)
];
const url=path=>new URL(path,self.registration.scope).href;
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(cacheName);
  await cache.addAll(resources.map(path=>new Request(url(path),{cache:'reload'})));
  const html=await cache.match(url('aprender.html'));
  if(!(await html.text()).includes('app/main.js?v='+version))throw Error('Actualización incompleta');
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('lumina-app-')&&k!==cacheName).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const request=event.request;
  if(request.method!=='GET'||!request.url.startsWith(self.registration.scope))return;
  const path=request.url.slice(self.registration.scope.length).split('?')[0];
  let key=request;
  if(request.mode==='navigate'&&['','index.html','curso.html','aprender.html','logica.html'].includes(path))key=url('aprender.html');
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(key)).then(response=>response||fetch(request)));
});
