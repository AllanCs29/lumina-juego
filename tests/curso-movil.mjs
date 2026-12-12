import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {lesson,byId,units,exerciseCount} from '../app/route.js';
import {orders} from '../app/foundations.js';
import {KEY,searchState,empty,active,start,submit,advance} from '../app/play.js';
import {exportProject} from '../app/projects.js';

const pw=createRequire(import.meta.url)('playwright');
const kind=process.argv[2]||'chromium',args={headless:true};
if(process.env.LUMINA_CHROME&&kind==='chromium'){
  args.executablePath=process.env.LUMINA_CHROME;
  args.args=['--no-sandbox','--disable-dev-shm-usage','--disable-gpu'];
}
const browser=await pw[kind].launch(args);
const server=http.createServer((req,res)=>{
  const url=new URL(req.url,'http://localhost'),route=url.pathname.replace(/^\/lumina-juego\//,'');
  const name=!route||route==='cuaderno/'?route+'index.html':route;
  if(!/^(?:(?:app|assets|cuaderno(?:\/arte)?)\/)?[\w.-]+$/.test(name)||name.includes('..')||!fs.existsSync(name)||!fs.statSync(name).isFile()){
    res.writeHead(404);res.end();return;
  }
  const mime={'.html':'text/html','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.svg':'image/svg+xml','.webp':'image/webp','.png':'image/png','.webmanifest':'application/manifest+json','.woff':'font/woff','.woff2':'font/woff2'};
  res.writeHead(200,{'Content-Type':mime[path.extname(name)]||'application/octet-stream','Cache-Control':'no-cache'});
  res.end(fs.readFileSync(name));
});
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve));
const url='http://127.0.0.1:'+server.address().port+'/lumina-juego/';
const ctx=await browser.newContext({viewport:{width:390,height:844},deviceScaleFactor:1,isMobile:true,hasTouch:true,reducedMotion:'reduce',acceptDownloads:true});
const page=await ctx.newPage();page.setDefaultTimeout(6500);
const errors=[];page.on('pageerror',e=>errors.push(e.message));
fs.mkdirSync('artifacts',{recursive:true});
async function shot(name){
  await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(()=>done(true)))));
  await page.screenshot({path:'artifacts/'+kind+'-'+name+'.png',animations:'disabled'});
}
const $=s=>page.locator(s),action=name=>$('[data-action="'+name+'"]');
async function press(locator){
  await locator.evaluate(el=>el.scrollIntoView({block:'center',inline:'nearest'}));
  await locator.tap();
}
const tap=name=>press(action(name));
const current=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),KEY);
const overflow=async()=>assert(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'Se sale de la pantalla');
async function pick(field,value){
  const options=$('[data-'+field+']');
  const arr=await options.evaluateAll((els,f)=>els.map(e=>e.dataset[f]),field);
  const i=arr.indexOf(value);
  assert(i>=0,'Falta '+value+' · '+arr.join(', '));
  return options.nth(i);
}
const paths=[['right','down','down','right'],['up','up','right','right'],['right','right','down','down']];
let where='inicio',count=0,dragged=false,downloaded=0;
async function getFile(id,text,name){
  const downloading=page.waitForEvent('download');
  await tap(id);
  const file=await downloading;
  assert.equal(file.suggestedFilename(),name);
  assert.equal(fs.readFileSync(await file.path(),'utf8'),text);
  downloaded++;
}
async function checkProject(state){
  const unit=byId(state.summary.id);
  if(!unit.award)return;
  const solution=state.gallery[unit.award],file=exportProject(solution);
  await tap('open-project');await $('dialog[open]').waitFor();
  if(unit.award==='mensaje'){
    await tap('customize');
    await $('dialog').last().locator('textarea').fill('System.out.println(“Milo”);');
    assert.equal(await $('dialog').last().locator('.console-out').innerText(),'Milo');
    await press(action('close').last());await page.waitForFunction(()=>document.querySelectorAll('dialog').length===1);
    assert.match(await $('.console-out').innerText(),/Hola, mundo/);
  }
  if(unit.award==='habito'){
    const frame=page.frameLocator('iframe.web-project');
    await press(frame.locator('#sumar'));assert.equal(await frame.locator('#marcador').innerText(),'1');
    await press(frame.locator('#reiniciar'));assert.equal(await frame.locator('#marcador').innerText(),'0');
    await shot('web');
  }
  if(unit.award==='envio'){
    await $('.variable-entry input').first().fill('888');assert.match(await $('.console-out').innerText(),/· 0/);
  }
  if(unit.award==='filtro'){
    await $('.variable-entry input').fill('1, 18, 24, 9, 10');assert.equal(solution.seed,1);assert.match(await $('.console-out').innerText(),/· 42/);
  }
  if(unit.award==='reporte'){
    await $('dialog textarea').fill('dia,total\nLunes,2');assert(await action('download-csv').isDisabled());
    await $('dialog textarea').fill('dia,importe\nLunes,20\nMartes,-4\nViernes,X');
    assert.match(await $('.console-out').innerText(),/Total · 20/);
    await $('.csv-upload').setInputFiles({name:'ejemplo.csv',mimeType:'text/csv',buffer:Buffer.from('dia,importe\njueves,55\nlunes,40\nmartes,invalido')});
    await page.waitForFunction(()=>document.querySelector('.console-out').textContent.includes('Total · 95'));
    await shot('informe');
    await getFile('download-csv','concepto,valor\nfilas_validas,2\nfilas_omitidas,1\ntotal,95\n','resumen.csv');
  }
  await getFile('download',file.text,file.name);
  await tap('close');await $('dialog').waitFor({state:'detached'});
}
async function solve(q,s,item){
  const i=item.index,first=s.id==='voz'&&!item.again;
  if(first&&i===0){
    await tap('languages');await press($('[data-language="cpp"]'));
    assert.equal(await $('#language').inputValue(),'cpp');await $('#language').selectOption('java');
    await press(await pick('choice',q.choices[1]));
    assert.equal(await $('.speech').innerText(),'Adiós');
    assert.equal(await action('hint').count(),0);
    await press(await pick('choice',q.choices[2]));await tap('hint');await $('.tip').waitFor();await shot('pista');
    await page.reload({waitUntil:'domcontentloaded'});await $('.tip').waitFor();assert.equal(await $('.speech').innerText(),'Gracias');
  }
  if(q.quoteDemo){
    assert.equal(await $('.example-pair strong').innerText(),q.examplePair[1]);
    assert.equal(await action('trace').count(),0);
    await shot('ejemplo-'+s.id);
    if(!item.again){
      await press(await pick('choice',q.choices[1]));
      assert.match(await $('#feedback').innerText(),/comillas/);
    }
  }
  if(s.id==='entradas'&&i===3)await shot('flujo-inicial');
  if(s.id==='decidir'&&i===1)await shot('decision');
  if(q.choices){
    await press(await pick('choice',q.answer));
    if(['event','content','increment'].includes(q.preview)){
      await $('.test-control').waitFor();await press($('.demo-btn'));assert.equal(await $('.web-card output').innerText(),'1');
    }
  }else if(q.kind==='trailPlan'){
    if(!item.again){await press($('[data-order="2"]'));await $('#feedback.incorrect').waitFor();await tap('undo');}
    for(const [j,step] of q.plan.entries()){
      await press($('[data-order="'+orders.indexOf(step)+'"]'));
      if(j===0){await page.reload({waitUntil:'domcontentloaded'});await $('.plan-slots .filled').waitFor();await shot('plan');}
    }
  }else if(q.kind==='grid'){
    await shot('tablero-'+i);
    for(const dir of paths[q.level])await press($('[data-move="'+dir+'"]'));
  }else if(q.kind==='search'){
    const picks=[];
    for(let n=0;n<3;n++){
      const pos=searchState(q,picks).center;
      await press($('[data-pos="'+pos+'"]'));picks.push(pos);
      if(n===0)await shot('busqueda');
      if(searchState(q,picks).found)break;
    }
  }else if(q.kind==='build'){
    for(const word of q.words){
      const chip=await pick('word',word);
      if(!dragged){
        const a=await chip.boundingBox(),b=await $('.assembly').boundingBox();
        await page.mouse.move(a.x+a.width/2,a.y+a.height/2);await page.mouse.down();
        await page.mouse.move(b.x+b.width/2,b.y+b.height/2,{steps:9});await page.mouse.up();
        await $('[data-placed="0"]').waitFor();dragged=true;
        await shot('piezas');
      }else await press(chip);
    }
  }else if(q.kind==='write'||q.kind==='webcode'){
    if(first&&i===4){
      await $('#source').fill('System.out.println("Prueba");');
      await page.reload({waitUntil:'domcontentloaded'});
      assert.equal(await $('#source').inputValue(),'System.out.println("Prueba");');
      await shot('editor');
    }
    if(s.id==='balance'&&!item.again){
      await $('#source').fill(q.answer.replace('>=','>'));await tap('run');
      await $('#feedback.incorrect').waitFor();await shot('limite');
      await tap('trace');assert(await $('.case-select').count());await $('.case-select').selectOption('1');
      await tap('trace-next');await tap('close');
    }
    if(s.id==='mensajes'){
      await press($('.pseudo-keys .key').first());assert.equal(await $('#source').inputValue(),'MOSTRAR ');
    }
    await $('#source').fill(q.answer);await tap('run');
  }else if(q.kind==='webtest'){
    for(let n=0;n<q.goal;n++)await press($('.demo-btn'));
    await tap('reset-demo');await press($('.demo-btn'));
  }else assert.fail(q.prompt);
  await $('#feedback.correct').waitFor();await overflow();
  if(first&&i===0){
    await shot('resultado');await tap('trace');assert.equal(await $('.flow-shape').count(),3);
    await press($('.pseudo summary'));assert.match(await $('.pseudo li').first().innerText(),/Hola/);
    await tap('close');
  }
  if(s.id==='entradas'&&q.flow){
    await shot('flujo-resuelto');await tap('trace');await tap('trace-next');
    assert.match(await $('.memory').innerText(),/puntos = 3/);await tap('close');
  }
  if(q.loopFlow){assert.equal(await $('.flow-repeat').count(),1);await shot('diagrama');}
  if(s.id==='balance'&&q.kind==='write'&&!item.again)assert.equal((await current()).done.balance,undefined);
  await tap('continue');
}
try{
  where='Partida antigua de C++';
  const old=empty('cpp');
  start(old,'voz');active(old).d.choice='"Hola"';submit(old);advance(old);
  active(old).d.choice='"Nube"';submit(old);
  active(old).d.result.message='Explicación de la versión anterior';
  delete old.revision;delete old.returning;delete old.followBase;
  await page.goto(url+'index.html');await $('#task-title').waitFor();
  await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[KEY,JSON.stringify(old)]);
  await page.goto(url+'logica.html?v=1.2.0');await $('.trail-scene').waitFor();await tap('route');
  await tap('alternate');assert.equal(await $('#language').inputValue(),'cpp');
  assert.equal((await current()).xp,10);assert.match(await $('#feedback').innerText(),/comillas/);
  await shot('nube-guardado');await press(await pick('choice','Nube'));await $('#feedback.correct').waitFor();
  await page.evaluate(k=>localStorage.removeItem(k),KEY);
  where='Partida nueva';
  await page.goto(url+'logica.html?v=1.2.0');await $('.trail-scene').waitFor();await page.evaluate(()=>document.fonts.ready);
  await overflow();await shot('inicio');
  await page.setViewportSize({width:320,height:658});await overflow();await shot('compacto');
  await tap('route');await overflow();await press($('[data-unit="mensajes"]'));await $('dialog[open]').waitFor();await tap('close');
  await page.setViewportSize({width:390,height:844});await shot('mapa');await tap('start');
  while(count<exerciseCount()+12){
    const state=await current();
    if(state.page==='summary'){
      where='resumen '+state.summary.id;
      if(state.summary.id==='decidir'){
        await $('#language').selectOption('java');await shot('puente');
      }
      await checkProject(state);await tap('next');
      if(state.summary.id==='reporte')break;
      continue;
    }
    if(state.page==='choice'){
      where='elección';await shot('especialidades');await tap('choose-web');await tap('start');continue;
    }
    if(state.page==='home'&&state.done.habito){
      where='segunda especialidad';await tap('choose-data');await tap('start');continue;
    }
    assert.equal(state.page,'lesson');
    const s=state.sessions[state.key],item=s.items[s.at],q=lesson(s.id,state.lang,item.seed)[item.index];
    where=s.id+' · '+s.at+' · '+q.prompt;
    assert.equal(await $('#task-title').textContent(),q.prompt);
    if(!s.at)console.log('Jugando',s.id);
    await overflow();await solve(q,s,item);count++;
  }
  where='progreso completo';
  const final=await current();assert.equal(Object.keys(final.done).length,units.length);
  assert.equal(final.xp,exerciseCount()*10);assert.equal(downloaded,6);assert(dragged);
  await press($('.portfolio summary'));await press($('.task-list').first());
  await page.reload({waitUntil:'domcontentloaded'});await press($('.portfolio summary'));
  assert(await $('.task-list input').first().isChecked());
  await tap('gallery');await tap('sandbox');await $('dialog textarea').fill('System.out.println(6 * 7);');
  assert.equal(await $('.console-out').innerText(),'42');await tap('close');
  await tap('practice');await press($('.practice-row').filter({hasText:'Tu primer programa'}).first());await $('#task-title').waitFor();
  await $('#language').selectOption('py');
  const bookmark=(await current()).key;
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const cached=await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
    const cache=await caches.open('lumina-app-1.2.0-cuaderno-2'),entry=await cache.match(new URL('index.html',document.baseURI).href);
    return {files:(await cache.keys()).length,course:(await entry.text()).includes('app/main.js?v=1.2.0'),station:!!(await cache.match(new URL('estacion-03.html',document.baseURI).href))};
  });
  assert.equal(cached.files,38);assert.equal(cached.course,true);assert.equal(cached.station,true);
  where='sin conexión';
  const closed=new Promise(resolve=>server.close(resolve));server.closeAllConnections();await closed;
  if(kind==='chromium')await ctx.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});await $('#task-title').waitFor();
  assert.equal((await current()).key,bookmark);assert.equal(await $('#language').inputValue(),'py');
  await overflow();
  where='cuaderno sin conexión';
  await tap('route');await press(page.getByRole('link',{name:'Abrir cuaderno'}));
  await press(page.getByRole('button',{name:'Baja',exact:true}));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Pasar la hoja'}).waitFor();
  assert.match(await $('[data-feedback]').innerText(),/El puente baja/);
  await overflow();assert.deepEqual(errors,[]);
  console.log(kind+' · '+count+' retos con gestos reales, '+downloaded+' descargas. Rutas, trazas, repaso y recarga sin conexión verificados.');
}catch(e){
  console.error('Fallo en',where,e.message,errors);await shot('fallo').catch(()=>{});throw e;
}finally{
  await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));
}
