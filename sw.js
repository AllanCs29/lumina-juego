/* El documento y sus módulos se instalan juntos para reanudar el curso sin conexión. */
const RELEASE='0.12.0', CACHE='lumina-app-'+RELEASE;
const modules=['radio-art.js','block-drag.js','curso-motor.js','curso-codigo.js','curso-programa.js','curso-ruta.js','curso-progreso.js','curso-tablero.js','curso.js','curso.css'];
const CORE=['index.html','curso.html','manifest.webmanifest','icon.svg',...modules.map(p=>p+'?v='+RELEASE)];
self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache=await caches.open(CACHE);
  await cache.addAll(CORE.map(path=>new Request(new URL(path,self.registration.scope),{cache:'reload'})));
  const entry=await cache.match(new URL('index.html',self.registration.scope));
  if(!(await entry.text()).includes('src="./curso.js?v='+RELEASE+'"'))throw Error('Versión del curso incompleta.');
  await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const keys=await caches.keys();
  await Promise.all(keys.filter(k=>k.startsWith('lumina-app-')&&k!==CACHE).map(k=>caches.delete(k)));
  await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
  const req=event.request,url=new URL(req.url),scope=new URL(self.registration.scope);
  if(req.method!=='GET'||url.origin!==scope.origin||!url.pathname.startsWith(scope.pathname))return;
  const path=url.pathname.slice(scope.pathname.length);
  if(req.mode==='navigate'&&!['','index.html','curso.html'].includes(path))return;
  const key=req.mode==='navigate'?new URL(path==='curso.html'?'curso.html':'index.html',scope):req;
  event.respondWith(caches.open(CACHE).then(c=>c.match(key)).then(found=>found||fetch(req)));
});
