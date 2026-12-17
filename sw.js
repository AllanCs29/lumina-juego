const version = '1.7.0';
const cacheName = 'lumina-app-' + version;
const versioned = file => file + '?v=' + version;
const url = file => new URL(file,self.registration.scope).href;
const home = versioned('index.html');
const notebook = versioned('cuaderno/index.html');
const entries = ['', 'index.html', 'aprender.html', 'curso.html', 'logica.html', 'estacion-03.html', 'jugar.html'];

function entryDocument(href) {
  if (!href.startsWith(self.registration.scope)) return;
  const path = href.slice(self.registration.scope.length).split(/[?#]/)[0];
  if (entries.includes(path)) return home;
  if (path === 'cuaderno/' || path === 'cuaderno/index.html') return notebook;
}
const resources = [
  home, notebook, versioned('manifest.webmanifest'), versioned('icon.svg'),
  versioned('assets/milo.png'),'assets/nunito.woff2','assets/plex.woff2',
  versioned('app/style.css'),versioned('cuaderno/cuaderno.css'),
  ...['main','route','ui','play','engine','art','milo','sound','lesson','projects','foundations','guias','taller','repaso','pruebas','puerta','demos','ejemplos']
    .map(name=>versioned('app/'+name+'.js')),
  ...['cuaderno','hojas','encuadre','logica'].map(name=>versioned('cuaderno/'+name+'.mjs')),
  ...['insignia.png','muelle.webp','papel.webp','portada.webp','puente-libre.webp','puente.webp',
    'sello-baja.webp','sello-espera.webp','tablero.webp','titulos.woff'].map(name=>'cuaderno/arte/'+name)
];

self.addEventListener('install',event=>event.waitUntil((async()=>{
  const cache = await caches.open(cacheName);
  await cache.addAll(resources.map(path=>new Request(url(path),{cache:'reload'})));
  for (const page of [home,notebook]) {
    const html = await cache.match(url(page));
    if (!(await html.text()).includes(versioned('app/main.js'))) throw Error('Actualización incompleta');
  }
  await self.skipWaiting();
})()));

self.addEventListener('activate',event=>event.waitUntil((async()=>{
  const old = (await caches.keys()).filter(k=>k.startsWith('lumina-app-') && k!==cacheName);
  const legacy = old.some(k=>/^lumina-app-1\.[012]\./.test(k));
  await Promise.all(old.map(k=>caches.delete(k)));
  await self.clients.claim();
  for (const client of await self.clients.matchAll({type:'window'})) {
    if (!entryDocument(client.url)) continue;
    // Versions through 1.2 have no update listener. Reload their cached shell once.
    if (legacy && !client.url.startsWith(url('jugar.html'))) {
      client.navigate(client.url).catch(()=>{});
    } else client.postMessage({type:'lumina-release',version});
  }
})()));

self.addEventListener('fetch',event=>{
  const request = event.request;
  if (request.method!=='GET' || !request.url.startsWith(self.registration.scope)) return;
  const entry = request.mode==='navigate' && entryDocument(request.url);
  const key = entry ? url(entry) : request;
  event.respondWith(caches.open(cacheName).then(cache=>cache.match(key)).then(response=>response || fetch(request)));
});
