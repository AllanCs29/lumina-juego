import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
const require=createRequire(import.meta.url),pw=require('playwright');
for(const name of ['motor','codigo','programa','ruta','progreso']) await import('../curso-'+name+'.js');
const {Ruta:R,Codigo:C,Programa:W,Progreso:P}=globalThis.Lumina;
const kind=process.argv[2]||'chromium';
const args={headless:true};
if(process.env.LUMINA_CHROME){args.executablePath=process.env.LUMINA_CHROME;args.args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'];}
const browser=await pw[kind].launch(args);
const server=http.createServer((req,res)=>{
 const name=new URL(req.url,'http://localhost').pathname.replace(/^\/lumina-juego\//,'')||'index.html';
 if(!/^[\w.-]+$/.test(name)||!fs.existsSync(name)){res.writeHead(404);res.end();return;}
 const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.svg':'image/svg+xml','.webmanifest':'application/manifest+json'};
 res.writeHead(200,{'Content-Type':(mime[path.extname(name)]||'application/octet-stream')+'; charset=utf-8','Cache-Control':'no-cache'});res.end(fs.readFileSync(name));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/lumina-juego/';
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
const page=await ctx.newPage();page.setDefaultTimeout(5500);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
fs.mkdirSync('artifacts',{recursive:true});
const shot=name=>page.screenshot({path:'artifacts/'+kind+'-'+name+'.png',animations:'disabled'});
const id=s=>page.locator('#'+s);
async function press(b){
 await b.evaluate(e=>e.scrollIntoView({block:'center',inline:'nearest'}));
 await b.tap();
}
const slot=i=>page.locator('button[data-slot="'+i+'"]');
const chip=op=>page.locator('button[data-op]').filter({hasText:''}).and(page.locator('[data-op='+JSON.stringify(op)+']'));
const current=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),P.KEY);
async function noOverflow(){assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1));}
let active='';
try{
 await page.goto(url+'curso.html?v=0.12.0');await id('start').waitFor();await noOverflow();await shot('ruta');
 await id('home-lang').selectOption('java');await press(id('start'));await shot('inicio');
 await press(slot(1));await press(slot(2));await press(page.getByRole('button',{name:/Pedir una pista/}));
 assert.match(await id('hint-area').innerText(),/óvalo/);await page.reload();assert.match(await id('hint-area').innerText(),/óvalo/);
 let completed=0;const lang='java';
 for(const l of R.all){
  active=l.id;
  await page.waitForFunction(t=>document.getElementById('lesson-title').textContent===t,l.title);
  if(l===R.all[0]){await page.evaluate(()=>window.scrollTo(0,0));await shot('primer-diagrama');}
  if(l.kind==='tap')await press(slot(l.at));
  if(l.kind==='predict'){
   if(Object.keys(l.tests[0].en).length){
    assert.ok(await page.locator('.case-value').isVisible());
    assert.equal(await id('case-pick').count(),0);
   }
   await press(id('palette').getByRole('button',{name:P.observed(l.tests[0],l.observe),exact:true}));
  }
  if(l.kind==='fit'||l.kind==='build'){
   if(l.id==='u1r2'){
    const from=chip('encender'),to=slot(1);
    await from.evaluate(e=>e.scrollIntoView({block:'nearest'}));
    const a=await from.boundingBox(),b=await to.boundingBox();
    await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();await page.mouse.move(b.x+b.width/2,b.y+b.height/2-3,{steps:12});await page.mouse.up();
    assert.equal((await current()).drafts[l.id].lines[1],'encender');
   }else if(l.slots){
    for(const i of l.slots){await press(slot(i));await press(chip(l.program[i]));}
   }else{
    if(l.id==='u1r5'){
      await press(chip('fin'));await press(slot(0));await press(page.getByRole('button',{name:'Quitar',exact:true}));
      await press(chip('encender'));await press(chip('inicio'));await press(slot(1));await press(page.getByRole('button',{name:'↑ Subir',exact:true}));
      await press(page.getByRole('button',{name:'Añadir al final',exact:true}));
      await press(id('leave'));await press(id('start'));await page.reload();
      assert.deepEqual((await current()).drafts[l.id].lines,['inicio','encender']);
      for(const op of l.program.slice(2))await press(chip(op));
    }else for(const raw of l.program)await press(chip(raw));
   }
   await press(id('check'));
  }
  if(l.kind==='wire'){
   const selector=page.getByLabel('Entrada',{exact:true});
   assert.ok((await selector.boundingBox()).height>=44);
   await selector.selectOption('1');await page.reload();assert.equal(await selector.inputValue(),'1');
   await press(slot(l.targets[1]));await press(id('check'));assert.ok(await id('feedback').evaluate(x=>x.classList.contains('miss')));
   await press(slot(l.targets[0]));await page.evaluate(()=>{window.scrollTo(0,0);document.getElementById('board-scroll').scrollTop=80;});await shot('ramas');
   await press(id('check'));
  }
  if(l.kind==='write'){await id('entry').fill(l.program[l.at].slice(l.prefix.length));await press(id('check'));}
  if(l.kind==='code'){await id('entry').fill(C.line(l.program[l.at],lang));await press(id('switch-view'));
    assert.ok(await id('code-body').isVisible());await press(page.getByRole('button',{name:'Pseudocódigo',exact:true}));await press(id('switch-view'));await press(id('check'));}
  if(l.kind==='program'){
   const source=W.body(l.program,lang,l.tests[0].en);await id('entry').fill(source.replace('>= 4','> 4'));await press(id('check'));
   assert.ok(await id('feedback').evaluate(e=>e.classList.contains('miss')));
   await id('entry').fill(source);await page.reload();assert.equal(await id('entry').inputValue(),source);
   await id('entry').evaluate(e=>e.scrollIntoView({block:'center'}));await shot('programa');await press(id('check'));
  }
  await id('feedback').waitFor();
  assert.ok(await id('feedback').evaluate(e=>e.classList.contains('ok')),l.id+' '+await id('feedback').innerText());
  assert.equal(Number(await id('done-total').innerText()),++completed);await noOverflow();
  if(l.id==='u1r2'){await press(id('play'));await press(id('next-step'));assert.match(await id('memory').innerText(),/encendido/);await press(id('close-trace'));}
  if(l===R.all.at(-1))await shot('rescate');
  await press(id('check'));
  if(l===R.units[l.ui].lessons.at(-1)&&l!==R.all.at(-1))await press(id('start'));
 }
 assert.match(await id('home-title').innerText(),/luz/);
 await press(page.locator('[data-page="review"]'));assert.equal(await page.locator('.review-row').count(),43);
 await press(page.locator('.review-row').first());assert.equal((await current()).drafts[(await current()).current].round,1);
 await page.evaluate(async()=>{await navigator.serviceWorker.ready;});
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 await page.setViewportSize({width:320,height:658});await press(id('leave'));await noOverflow();
 await page.goto(url+'#aventura');await id('home-title').waitFor();await noOverflow();
 await press(page.locator('[data-page="book"]'));await id('book-lang').selectOption('cpp');
 assert.equal((await current()).lang,'cpp');assert.equal(await page.locator('.guide-row').count(),5);
 await press(page.locator('[data-page="review"]'));await press(page.locator('.review-row').first());
 const bookmark=(await current()).current;
 await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
 const cached=await page.evaluate(async()=>{
  const cache=await caches.open('lumina-app-0.12.0'),entry=await cache.match(new URL('index.html',document.baseURI).href);
  return {files:(await cache.keys()).length,course:(await entry.text()).includes('curso.js?v=0.12.0')};
 });
 assert.equal(cached.files,14);assert.equal(cached.course,true);
 const closed=new Promise(resolve=>server.close(resolve));server.closeAllConnections();await closed;
 if(kind==='chromium')await ctx.setOffline(true);
 await page.reload({waitUntil:'domcontentloaded'});await id('lesson-title').waitFor();assert.equal((await current()).current,bookmark);
 assert.equal(await id('done-total').innerText(),'43');await noOverflow();
 assert.deepEqual(errors,[]);console.log(kind+' · 43 retos resueltos con controles reales · borrador, pistas, casos, código y recarga offline verificados.');
}catch(e){console.error('Fallo en',active,e.message);await shot('fallo').catch(()=>{});throw e;}
finally{await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));}
