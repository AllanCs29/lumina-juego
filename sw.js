const version='1.2.0';
const cacheName='lumina-app-'+version+'-cuaderno-2';
const notebookFiles=[
  'index.html','cuaderno.css?v=2','cuaderno.mjs?v=2','hojas.mjs?v=2','encuadre.mjs?v=2','logica.mjs','motor.mjs',
  'arte/insignia.png','arte/membrete.webp','arte/muelle.webp','arte/papel.webp','arte/plex.woff2',
  'arte/portada.webp','arte/puente-libre.webp','arte/puente.webp','arte/sello-baja.webp',
  'arte/sello-espera.webp','arte/tablero.webp','arte/titulos.woff'
];
const resources=[
  'index.html','aprender.html','curso.html','logica.html','estacion-03.html','icon.svg','manifest.webmanifest',
  'assets/nunito.woff2','assets/plex.woff2',
  'app/style.css?v='+version,'app/main.js?v='+version,
  ...['route','ui','play','engine','art','lesson','projects','foundations'].map(name=>'app/'+name+'.js?v='+version),
  ...notebookFiles.map(name=>'cuaderno/'+name)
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
  if(request.mode==='navigate'&&path==='cuaderno/')key=url('cuaderno/index.html');
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(key)).then(response=>response||fetch(request)));
});
