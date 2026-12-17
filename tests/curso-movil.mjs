import assert from 'node:assert/strict';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import {createRequire} from 'node:module';
import {lesson,byId,units,exerciseCount} from '../app/route.js';
import {guias} from '../app/guias.js';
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
const overflow=async()=>{
  const issue=await page.evaluate(async()=>{
    await new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
    const root=document.documentElement,nav=document.querySelector('.bottom');
    if(root.scrollWidth>innerWidth+1||root.scrollHeight>innerHeight+1)return 'La pantalla se desliza';
    if(!nav||nav.children.length!==4||nav.getBoundingClientRect().bottom>innerHeight+1)return 'Menú inaccesible';
    const space=document.querySelector('.screen .page-space');
    if(space&&space.firstElementChild.offsetHeight>space.clientHeight+2)return 'Contenido recortado';
    return null;
  });
  assert.equal(issue,null);
};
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
    await press(await pick('choice',q.choices[1]));await tap('check-answer');
    assert.equal(await $('.speech').innerText(),'Adiós');
    assert.equal(await action('hint').count(),0);
    await press(await pick('choice',q.choices[2]));await tap('check-answer');await tap('hint');await $('.tip').waitFor();await shot('pista');
    await page.reload({waitUntil:'domcontentloaded'});await $('.tip').waitFor();assert.equal(await $('.speech').innerText(),'Gracias');
    const beforeReview=await current();
    await tap('suggested-review');await playGuide('voz');
    const afterReview=await current();
    assert.deepEqual(afterReview.sessions[afterReview.key],beforeReview.sessions[beforeReview.key]);
    assert.equal(afterReview.xp,beforeReview.xp);
    assert.equal(await $('.speech').innerText(),'Gracias');
    await tap('route');await press($('[data-unit="mensajes"]'));await tap('map-review');
    assert.equal(await $('#task-title').innerText(),guias.mensajes.title);
    await tap('guide-return');
    assert.equal(await $('.speech').innerText(),'Gracias');
    // The same exercise stays intact across an interrupted, due review.
    await page.evaluate(key=>{
      const state=JSON.parse(localStorage.getItem(key));
      state.reviews['pasos.0'].due=0;
      localStorage.setItem(key,JSON.stringify(state));
    },KEY);
    await page.reload();await tap('home');await shot('repaso-de-hoy');
    await tap('daily-review');await page.reload();
    const daily=await current(),review=active(daily);
    assert(review.s.daily);assert.equal(review.unit.id,'pasos');
    await press(await pick('choice',review.q.answer));await tap('continue');
    await tap('next');assert.equal(await $('.speech').innerText(),'Gracias');
    const resumed=await current();
    assert.deepEqual(resumed.sessions[resumed.key],beforeReview.sessions[beforeReview.key]);
    assert.equal(resumed.xp,beforeReview.xp);
    await tap('home');assert.equal(await action('daily-review').count(),0);
    await tap('start');
  }
  if(q.quoteDemo){
    assert.equal(await $('.example-pair strong').innerText(),q.examplePair[1]);
    assert.equal(await action('trace').count(),0);
    await shot('ejemplo-'+s.id);
    if(!item.again){
      await press(await pick('choice',q.choices[1]));await tap('check-answer');
      assert.match(await $('#feedback').innerText(),/comillas/);
    }
  }
  if(s.id==='entradas'&&i===3)await shot('flujo-inicial');
  if(s.id==='decidir'&&i===1)await shot('decision');
  if(q.kind==='message'){
    assert(await action('run-message').isDisabled());
    const text='Hola, montaña';
    await $('#first-message').fill(text);
    await page.reload();assert.equal(await $('#first-message').inputValue(),text);
    await tap('run-message');assert.equal(await $('.speech').innerText(),text);
    assert.match(await $('#feedback').innerText(),/Meta diaria cumplida/);
    assert.equal((await current()).firstMessage,text);
    assert.match(await $('.message-source').innerText(),/Hola, montaña/);
    await shot('mi-mensaje');
  }else if(q.kind==='probe'){
    assert(await action('start-trial').isDisabled());
    await tap('count-'+q.limit);await tap('count-'+(q.limit+1));
    await shot('elegir-pruebas');await tap('start-trial');
    assert(await action('check-path').isDisabled());
    await tap('path-Abre');await shot('predecir');
    if(!item.again){
      await tap('check-path');await page.reload();
      await tap('path-Abre');await tap('check-path');
      await $('#feedback.incorrect').waitFor();await shot('comparar');
      assert.equal(await $('.trial-table .different').count(),1);
      await tap('retry-trial');
    }
    await tap('path-Espera');await tap('check-path');
    await tap('path-Abre');await tap('check-path');
    assert.equal(await $('.trial-table .different').count(),1);
    await tap('fix-door');await press($('[data-sign=">="]'));
    await shot('reparar');await tap('test-door');
    assert.equal(await $('.trial-table .different').count(),0);
    await shot('solucion');await tap('trace');
    assert.equal(await $('.case-select option').count(),5);
    await tap('close');
  }else if(q.choices){
    if(s.id==='entradas'&&i===0&&!item.again){
      const prev=await current();
      await press(await pick('choice','nombre'));await page.reload();
      assert.equal(await (await pick('choice','nombre')).getAttribute('aria-pressed'),'true');
      assert.equal(await $('#feedback').count(),0);
      await tap('revisit-example');await playExample();
      assert.equal((await current()).xp,prev.xp);
      assert.equal((await current()).sessions[prev.key].attempts,s.attempts);
    }
    await press(await pick('choice',q.answer));
    if(await action('check-answer').count()){
      assert.equal(await $('#feedback').count(),0);
      await tap('check-answer');
    }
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
    if(!q.trail)await tap('check-order');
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
      const shortcuts=$('.pseudo-keys .key');
      assert.equal(await shortcuts.count(),2);
      await press(shortcuts.first());assert.equal(await $('#source').inputValue(),'MOSTRAR ');
      await press(shortcuts.last());assert.equal(await $('#source').inputValue(),'MOSTRAR ""');
      assert.equal(await $('#source').evaluate(node=>node.selectionStart),9);
    }
    await $('#source').fill(q.answer);await tap('run');
  }else if(q.kind==='webtest'){
    for(let n=0;n<q.goal;n++)await press($('.demo-btn'));
    await tap('reset-demo');await press($('.demo-btn'));
  }else assert.fail(q.prompt);
  await $('#feedback.correct').waitFor();await overflow();
  if(s.id==='pasos'&&i===0&&!item.again){
    await tap('trace');
    assert.equal(await $('.ice-path button').count(),3);
    assert.match(await $('.ice-path [aria-current]').innerText(),/Inicio/);
    await press($('.ice-path button').nth(1));
    assert.equal(await $('dialog .on-ice').innerText(),'C');
    await tap('trace-back');await tap('trace-play');
    await $('.ice-path button:last-child[aria-current]').waitFor();
    assert.match(await action('trace-play').innerText(),/Reproducir/);
    await shot('pasos-milo');await tap('close');
  }
  if(first&&i===0){
    await shot('resultado');await tap('trace');assert.equal(await $('.flow-shape').count(),3);
    await press(page.getByRole('button',{name:'Ver pseudocódigo'}));
    assert.match(await $('dialog').last().locator('.memory').first().innerText(),/Hola/);
    await press(action('close').last());await page.waitForFunction(()=>document.querySelectorAll('dialog').length===1);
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
async function playExample(){
  if(!await $('.mini-lesson').count())return;
  const prev=await current(),title=await $('.mini-lesson h1').textContent();
  const first=prev.active==='pasos';
  if(first){assert.match(title,/MOSTRAR/);await shot('antes-de-mostrar');}
  let runs=0;
  while(await action('run-example').count()){
    assert(++runs<=3);
    await tap('run-example');await overflow();
    if(first){
      await page.reload();await action('try-exercise').waitFor();
      assert.equal(await $('.mini-lesson .speech').innerText(),'Listo');
      await shot('mostrar');
    }else if(prev.active==='entradas'&&prev.sessions[prev.key].at===0){
      assert.deepEqual(await $('.walk-values b').allTextContents(),['Luz',runs===1?'Sin mensaje':'Luz']);
      if(runs===1)await shot('leer');
    }
  }
  assert.equal((await current()).xp,prev.xp);
  await tap('try-exercise');
}
async function playGuide(id,exerciseReview=false){
  const guide=guias[id];
  assert.equal(await $('#task-title').textContent(),guide.title);
  assert(await action('guide-question').isDisabled());
  await tap('sample-0');
  assert(await action('guide-question').isDisabled());
  assert.match(await action('guide-question').innerText(),/Falta probar/);
  await tap('sample-1');await overflow();
  if(id==='calculos'){
    // WebKit adds a trailing break to innerText for a block in a flex container.
    const result=$('.workbench .speech .output-line');
    assert.deepEqual(await result.allTextContents(),['5']);
    assert(await result.isVisible());
  }
  if(id==='voz'){
    const lines=$('.workbench .speech .output-line');
    assert.deepEqual(await lines.allTextContents(),['Hola','Milo']);
    const top=await lines.first().boundingBox(),bottom=await lines.last().boundingBox();
    assert(top.height>0 && bottom.height>0 && bottom.y>=top.y+top.height-1,'Milo debe mostrar dos líneas diferentes.');
  }
  if(id==='pasos')await shot('antes-de-programar');
  await tap('guide-question');
  if(exerciseReview){
    await tap('answer-'+((guide.answer+1)%guide.options.length));
    assert.equal(await action('guide-finish').count(),0);await tap('check-guide');
    assert.match(await $('.workshop [role="status"]').innerText(),/de nuevo/);
    await tap('guide-example');
    assert(await action('guide-question').isEnabled());
    await tap('guide-question');
  }
  await tap('answer-'+guide.answer);await tap('check-guide');
  await tap('guide-finish');
}
async function playBridge(){
  where='Misión del puente y el faro';
  const location=page.url();
  await press($('[data-action="predict"][data-value="down"]'));
  assert(await $('.landscape.active').count());
  await shot('puente-baja');await overflow();await tap('next');
  await tap('test-load');await press(await pick('value','>='));await tap('prove');
  await tap('next');
  await press($('[data-action="place"][data-value="down"]'));
  await press($('[data-action="place"][data-value="wait"]'));
  await tap('walk');
  for(const [n,branch] of [[1,'no'],[2,'yes']]){
    await press($('[data-action="trace"][data-value="'+n+'"]'));
    assert.equal(await $('.diagram').getAttribute('data-path'),branch);
    assert.equal(!!await $('.landscape.active').count(),n===2);
    await overflow();
  }
  await shot('ramas');await tap('next');
  assert.match(await $('.load-readout').innerText(),/3 baterías/);
  assert.equal(await $('.landscape.active').count(),0);
  await tap('battery-step');
  assert.match(await $('.load-readout').innerText(),/4 baterías/);
  assert.equal(await $('.landscape.active').count(),1);
  await page.reload();await tap('battery-step');
  assert.equal(await $('.landscape.active').count(),0);
  await tap('battery-step');
  await $('#condition').fill('carga >= 3');await tap('harbor-test');
  assert.match(await $('[data-feedback]').innerText(),/Con 3 debe seguir apagado/);
  await tap('retry-harbor');await $('#condition').fill('carga >= 3');await tap('harbor-test');
  await tap('bridge-review');await tap('sample-0');
  await page.reload();await action('sample-1').waitFor();
  assert.equal(await action('sample-0').getAttribute('aria-pressed'),'true');
  await tap('sample-1');await tap('guide-question');await tap('answer-'+guias.decidir.answer);await tap('check-guide');await tap('guide-finish');
  await tap('retry-harbor');assert.equal(await $('#condition').inputValue(),'carga >= 3');
  await $('#condition').fill('carga > 3');
  await page.reload();assert.equal(await $('#condition').inputValue(),'carga > 3');
  await tap('harbor-test');await shot('faro');await overflow();
  await tap('tests');assert.equal(await $('.ledger tbody tr').count(),7);
  await tap('close');
  assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem('lumina-cuaderno-norte-v1')).unlocked),3);
  await tap('begin-why');assert(await action('compare-words').isDisabled());
  await tap('compare-oral');await tap('edit-words');
  const words='Tres solo llega al límite. Cuatro lo supera y por eso hay luz.';
  await $('#reason-words').fill(words);
  await page.reload();assert.equal(await $('#reason-words').inputValue(),words);
  await tap('compare-words');assert.match(await $('.reason-own').innerText(),/Cuatro/);
  await press($('[data-action="why-pick"][data-value="both"]'));
  assert.match(await $('[data-feedback]').innerText(),/Cuatro cumple/);
  await press($('[data-action="why-pick"][data-value="three"]'));
  await tap('next');await tap('return-course');
  assert.equal(page.url(),location);assert.equal((await current()).active,'voz');
}
async function checkPhone(){
  await page.setViewportSize({width:402,height:874});
  await page.addInitScript(()=>{
    if(!location.search.includes('prueba-telefono'))return;
    Object.defineProperty(navigator,'standalone',{configurable:true,value:true});
    const Audio=window.AudioContext||window.webkitAudioContext;
    const create=Audio.prototype.createOscillator;
    window.tones=[];
    Audio.prototype.createOscillator=function(){
      const voice=create.call(this),frequency=voice.frequency;
      const set=frequency.setValueAtTime.bind(frequency);
      frequency.setValueAtTime=(value,time)=>{window.tones.push(value);return set(value,time);};
      return voice;
    };
  });
  await page.goto(url+'jugar.html?prueba-telefono');
  await action('sound').waitFor();
  await page.evaluate(()=>document.fonts.ready);
  await page.addStyleTag({content:':root{--safe-top:62px;--safe-bottom:34px}'});
  // Reproduce a fixed positioning area shortened by the status-bar inset.
  // Keep the large viewport and the touchable screen at their real test size.
  const shortFrame=await page.addStyleTag({content:'html{height:calc(100vh - 62px)!important;transform:translateZ(0);overflow:visible}'});
  const dock=await page.evaluate(()=>{
    const tab=document.querySelector('.nav-link');
    const label=[...tab.childNodes].find(n=>n.nodeType===Node.TEXT_NODE);
    const range=document.createRange();range.selectNodeContents(label);
    const r=range.getBoundingClientRect();
    return {gap:innerHeight-r.bottom,hit:tab.contains(document.elementFromPoint(r.x+r.width/2,r.y+r.height/2))};
  });
  assert(dock.gap>=30 && dock.gap<=44 && dock.hit,'Franja bajo las etiquetas del menú: '+JSON.stringify(dock));
  await shortFrame.evaluate(e=>e.remove());
  // Reproduce the larger installed layout in which the four labels were cut off.
  const cap=await page.addStyleTag({content:'html:root[data-installed]:not([data-keyboard]){--view-height:calc(100vh + 62px)}'});
  await page.evaluate(()=>window.dispatchEvent(new Event('resize')));
  await overflow();
  const navVisible=()=>page.evaluate(()=>[...document.querySelectorAll('.nav-link')].every(tab=>{
    const icon=tab.querySelector('svg').getBoundingClientRect();
    const text=document.createRange();text.selectNodeContents(tab.lastChild);
    const label=text.getBoundingClientRect();
    return icon.height>0 && icon.bottom<=label.top+3 && label.height>0 &&
      label.bottom<=visualViewport.height-33 && tab.contains(document.elementFromPoint(label.x+label.width/2,label.y+label.height/2));
  }));
  assert(await navVisible(),'Deben verse los cuatro iconos y sus etiquetas');
  await shot('menu-instalado');await cap.evaluate(e=>e.remove());
  const topGap=await page.evaluate(()=>document.querySelector('.postcard').getBoundingClientRect().top-document.querySelector('.masthead').getBoundingClientRect().bottom);
  assert(topGap>=0 && topGap<=10,'Separación entre cabecera y paisaje: '+topGap);
  const cdp=kind==='chromium'?await ctx.newCDPSession(page):null;
  assert.equal(await page.locator('meta[name="theme-color"]').getAttribute('content'),'#f5e6d1');
  assert.equal(await page.locator('body').evaluate(e=>getComputedStyle(e).backgroundImage),'none');
  assert.equal(await action('sound').getAttribute('aria-pressed'),'true');
  assert.deepEqual(await page.evaluate(()=>window.tones),[]);
  assert.equal(await action('bridge').count(),0);
  await tap('route');await press($('[data-bridge="0"]'));
  await action('bridge-foundations').waitFor();await tap('close');await tap('home');
  await tap('start');await playGuide('pasos',true);await press(await pick('choice','Derecha →'));
  await page.waitForFunction(()=>window.tones.includes(1319));
  await page.emulateMedia({reducedMotion:'no-preference'});
  await page.evaluate(()=>{
    document.addEventListener('animationstart',function observe(event){
      if(event.animationName!=='turn-leaf')return;
      const cover=event.target.closest('.leaf-window');
      window.sawPageTurn=cover?.inert && cover.getAttribute('aria-hidden')==='true';
      document.removeEventListener('animationstart',observe);
    });
  });
  await tap('continue');
  await page.waitForFunction(()=>window.sawPageTurn);
  await page.locator('.leaf-window').waitFor({state:'detached'});
  await page.emulateMedia({reducedMotion:'reduce'});
  if(cdp)await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1.13});
  await press(await pick('choice','A'));await tap('check-answer');
  await page.waitForFunction(()=>window.tones.includes(247));
  async function checkRows(){
    await overflow();
    const box=await page.evaluate(()=>{
      const node=s=>document.querySelector(s);
      const rect=s=>node(s).getBoundingClientRect();
      const menu=rect('.bottom'),notice=rect('#feedback'),space=rect('.page-space');
      const foot=node('.lesson-footer')?.getBoundingClientRect();
      const inner=node('.stack').contains(node('#feedback'));
      return {
        full:Math.abs(rect('#app').top)<1 && Math.abs(menu.bottom-innerHeight)<1,
        insets:rect('[data-action="sound"]').top>=61 && menu.bottom-rect('.nav-link').bottom>=33,
        content:rect('.stack').bottom<=space.bottom+2 && (inner || space.bottom<=notice.top+1),
        notice:notice.height>0 && notice.bottom<=(foot?.top??menu.top)+1,
        actions:!foot || foot.bottom<=menu.top+1
      };
    });
    for(const [name,ok] of Object.entries(box))assert(ok,'Encuadre del teléfono · '+name);
  }
  await checkRows();
  await press(await pick('choice','C'));await tap('check-answer');
  await page.waitForFunction(()=>window.tones.includes(659));
  await checkRows();
  if(cdp){assert((await page.evaluate(()=>visualViewport.scale))>1.1);await cdp.send('Emulation.setPageScaleFactor',{pageScaleFactor:1});}
  await shot('casilla-y-resultado');
  await page.setViewportSize({width:320,height:568});await checkRows();
  if(await $('.page-turns [data-turn="-1"]').isVisible()){
    await press($('.page-turns [data-turn="-1"]'));
    assert(await $('#task-title').isVisible());
  }
  await page.setViewportSize({width:375,height:667});await checkRows();
  await tap('sound');
  const muted=await page.evaluate(()=>window.tones.length);
  await tap('continue');await press(await pick('word','Derecha →'));
  assert.equal(await page.evaluate(()=>window.tones.length),muted);
  await page.reload();await action('settings').waitFor();await tap('settings');
  assert.equal(await $('#preference-sound').isChecked(),false);
  await $('#preference-sound').check();await tap('close');
  assert.equal(await action('sound').getAttribute('aria-pressed'),'true');
  await tap('undo');await press(await pick('word','Derecha →'));
  await page.waitForFunction(()=>window.tones.includes(208));
  assert.equal((await current()).xp,20);
  await page.evaluate(k=>localStorage.removeItem(k),KEY);
  await cdp?.detach();
  await page.setViewportSize({width:390,height:844});
}
try{
  where='Pantalla de iPhone, resultado y sonidos';
  await checkPhone();
  where='Partida antigua de C++';
  const old=empty('cpp');
  start(old,'voz');active(old).d.choice='"Hola"';submit(old);advance(old);
  active(old).d.choice='"Nube"';submit(old);
  active(old).d.result.message='Explicación de la versión anterior';
  delete old.revision;delete old.returning;delete old.followBase;
  await page.goto(url+'index.html');await $('.start-body').waitFor();
  await page.evaluate(([key,raw])=>localStorage.setItem(key,raw),[KEY,JSON.stringify(old)]);
  await page.goto(url+'logica.html?v=1.2.0');await $('.start-body').waitFor();await tap('route');
  await tap('alternate');assert.equal(await $('#language').inputValue(),'cpp');
  assert.equal((await current()).xp,10);assert.match(await $('#feedback').innerText(),/comillas/);
  await shot('nube-guardado');await press(await pick('choice','Nube'));await tap('check-answer');await $('#feedback.correct').waitFor();
  await page.evaluate(k=>localStorage.removeItem(k),KEY);
  where='Partida nueva';
  await page.goto(url+'jugar.html');await $('.start-body').waitFor();await page.evaluate(()=>document.fonts.ready);
  await overflow();await shot('inicio');
  await page.setViewportSize({width:320,height:658});await overflow();await shot('compacto');
  await tap('route');await overflow();
  await $('.map-list').evaluate(map=>{map.scrollTop=map.scrollHeight;});
  await action('locate').waitFor();await tap('locate');await action('locate').waitFor({state:'hidden'});
  await press($('[data-unit="mensajes"]'));await $('dialog[open]').waitFor();await tap('close');
  await page.setViewportSize({width:390,height:844});await shot('mapa');await tap('home');await tap('start');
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
    if(state.page==='bridge'){await playBridge();continue;}
    if(state.page==='choice'){
      where='elección';await shot('especialidades');await tap('choose-web');continue;
    }
    if(state.page==='map'&&state.done.habito){
      where='segunda especialidad';await tap('choose-data');continue;
    }
    assert.equal(state.page,'lesson');
    const s=state.sessions[state.key],item=s.items[s.at],q=lesson(s.id,state.lang,item.seed)[item.index];
    where=s.id+' · '+s.at+' · '+q.prompt;
    if(!s.at && s.preparation && guias[s.id])await playGuide(s.id);
    await playExample();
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
  await tap('gallery');await tap('my-message');assert.match(await $('.console-out').innerText(),/Hola, montaña/);
  await tap('my-message-trace');await $('.flow-shape').first().waitFor();
  await press(action('close').last());await page.waitForFunction(()=>document.querySelectorAll('dialog').length===1);
  await tap('close');await tap('sandbox');await $('dialog textarea').fill('System.out.println(6 * 7);');
  assert.equal(await $('.console-out').innerText(),'42');await tap('close');
  await tap('practice');await $('#review-repeat').selectOption({label:'Tu primer programa'});
  await tap('repeat');await playGuide('voz');await playExample();await $('#task-title').waitFor();
  await $('#language').selectOption('py');await playExample();
  const bookmark=(await current()).key;
  await page.waitForFunction(()=>!!navigator.serviceWorker.controller);
  const cached=await page.evaluate(async()=>{
    await navigator.serviceWorker.ready;
    const v='1.7.0',cache=await caches.open('lumina-app-'+v);
    const games=await Promise.all(['index.html','cuaderno/index.html'].map(async name=>{
      const r=await cache.match(new URL(name+'?v='+v,document.baseURI).href);
      return (await r.text()).includes('app/main.js?v='+v);
    }));
    return {files:(await cache.keys()).length,games};
  });
  assert.equal(cached.files,41);assert.deepEqual(cached.games,[true,true]);
  where='sin conexión';
  const closed=new Promise(resolve=>server.close(resolve));server.closeAllConnections();await closed;
  if(kind==='chromium')await ctx.setOffline(true);
  await page.reload({waitUntil:'domcontentloaded'});await $('#task-title').waitFor();
  assert.equal((await current()).key,bookmark);assert.equal(await $('#language').inputValue(),'py');
  await overflow();
  where='Enlaces anteriores sin conexión';
  await page.goto(url+'aprender.html');await $('.start-body').waitFor();await overflow();
  await page.goto(url+'cuaderno/');await action('return-course').waitFor();
  await tap('route');await press($('[data-bridge="0"]'));
  await page.reload({waitUntil:'domcontentloaded'});
  await page.getByRole('button',{name:'Siguiente reto'}).waitFor();
  assert.match(await $('[data-feedback]').innerText(),/El puente baja/);
  await tap('home');await tap('start');assert.equal((await current()).key,bookmark);
  await page.goto(url+'estacion-03.html');await action('beacon-test').waitFor();
  await press($('[data-sign=">="]'));
  for(const n of [2,3,4]){
    await press(page.getByRole('button',{name:n+' baterías',exact:true}));
    await tap('beacon-test');
    assert.equal(!!await $('.landscape.active').count(),n>=3);
  }
  await page.reload();
  assert.match(await $('.record').innerText(),/Pasaste las tres pruebas/);
  await overflow();assert.deepEqual(errors,[]);
  console.log(kind+' · '+count+' retos con gestos reales, '+downloaded+' descargas. Rutas, trazas, repaso y recarga sin conexión verificados.');
}catch(e){
  console.error('Fallo en',where,e.message,errors);await shot('fallo').catch(()=>{});throw e;
}finally{
  await browser.close();if(server.listening)await new Promise(resolve=>server.close(resolve));
}
