import assert from 'node:assert/strict';
import {mkdirSync} from 'node:fs';

// Play the complete route with the same touch controls a learner sees, including re-entry.
export async function playRadio(browser,url){
 const context=await browser.newContext({viewport:{width:390,height:844},screen:{width:390,height:844},
  deviceScaleFactor:2,isMobile:true,hasTouch:true,reducedMotion:'reduce'});
 context.setDefaultTimeout(12000);
 const errors=[];
 context.on('page',p=>p.on('pageerror',e=>errors.push(e.message)));
 let page;
 async function open(){
  page=await context.newPage();
  await page.goto(url,{waitUntil:'domcontentloaded'});
  await page.waitForFunction(()=>document.documentElement.dataset.luminaReady==='true');
 }
 const by=id=>page.locator('#rx-'+id);
 const pick=value=>by('choices').locator('[data-option="'+value+'"]').tap();
 const add=op=>by('bank').locator('[data-op="'+op+'"]').tap();
 const next=async()=>{await by('next').waitFor({state:'visible'});await by('next').tap();};
 const passed=async()=>{await by('next').waitFor({state:'visible'});assert.equal(await by('answer').getAttribute('data-state'),'ok');};
 const missed=async()=>{await by('answer').waitFor({state:'visible'});assert.equal(await by('answer').getAttribute('data-state'),'miss');assert.equal(await by('next').isVisible(),false);};
 try{
  await open();mkdirSync('artifacts',{recursive:true});
  assert.equal(await page.locator('html').getAttribute('data-surface'),'radio');
  assert.equal(await page.locator('#rotate-overlay').isVisible(),false);
  assert.equal(await page.locator('#training-offer').isVisible(),false);
  const fit=await by('run').evaluate(btn=>({right:document.documentElement.scrollWidth<=innerWidth,
   bottom:btn.getBoundingClientRect().bottom<innerHeight,width:btn.getBoundingClientRect().width,height:btn.getBoundingClientRect().height}));
  assert.ok(fit.right&&fit.bottom&&fit.width>260&&fit.height>=44,'The first action fits portrait without scrolling');
  await page.screenshot({path:'artifacts/lumina-webkit-radio-inicio.png',animations:'disabled'});
  await by('lang').selectOption('python');
  await by('hotspot').scrollIntoViewIfNeeded();
  const beaconHit=await by('hotspot').evaluate(b=>{const r=b.getBoundingClientRect();return document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)?.closest('button')?.id;});
  assert.equal(beaconHit,'rx-hotspot','Touching the lamp hits its real switch');
  await by('hotspot').tap();await passed();assert.match(await by('value').innerText(),/Encendida/);
  await by('source').locator('summary').tap();
  assert.equal(await by('source-code').innerText(),'encender()');await next();
  await pick('on');await missed();assert.equal(await by('hint').isVisible(),false);
  await pick('on');await missed();await by('hint').locator('summary').tap();assert.match(await by('hint-text').innerText(),/última/);
  await pick('off');await next();
  await add('send');await add('on');await by('run').tap();await missed();assert.match(await by('message').innerText(),/apagada/);
  await page.close();await open();
  assert.equal(await by('list').locator('[data-drag-index]').count(),2);
  assert.equal(await by('lang').inputValue(),'python');
  await by('list').getByRole('button',{name:'Subir Encender'}).tap();
  await by('run').tap();await passed();
  await by('view').tap();await by('trace').locator('summary').tap();await by('next-step').tap();
  assert.match(await by('step-label').innerText(),/encendió/i);
  assert.equal(await by('diagram').locator('[data-step="a0"][aria-current="step"]').count(),1);
  await next();
  await by('run').tap();await next();
  await pick('5');await next();
  await by('input').fill('2');await by('run').tap();await missed();
  await page.close();await open();
  assert.equal(await by('input').inputValue(),'2');
  await by('plus').tap();await by('run').tap();await passed();
  await by('view').tap();await by('trace').locator('summary').tap();
  await by('next-step').tap();await by('next-step').tap();
  assert.match(await by('step-label').innerText(),/2 → 5/);
  assert.equal(await by('cases').locator('li').count(),3);
  await next();
  await by('run').tap();await next();
  await pick('pass');await next();
  await pick('>');await missed();assert.match(await by('message').innerText(),/carga 4/);
  await pick('>=');await next();
  await by('run').tap();await next();
  await pick('4');await next();
  await by('input').fill('4');await by('run').tap();await passed();
  await by('view').tap();
  assert.equal(await by('diagram').locator('[data-step="test"]').count(),1);
  await next();
  assert.equal(await by('diagram').isVisible(),true);
  await pick('add');await next();
  await by('run').tap();await missed();
  await by('yes').selectOption('pass');await by('no').selectOption('wait');await by('run').tap();await next();
  await add('read');await add('add');await by('run').tap();await missed();assert.match(await by('message').innerText(),/mostrar/);
  const from=await by('bank').locator('[data-op="out"]').boundingBox(),to=await by('list').boundingBox();
  assert.ok(from&&to);
  await page.mouse.move(from.x+from.width/2,from.y+from.height/2);await page.mouse.down();
  await page.mouse.move(to.x+to.width/2,to.y+to.height-3,{steps:8});await page.mouse.up();
  assert.deepEqual(await by('list').locator('.rx-slot-word').allTextContents(),['1. Leer carga','2. Sumar 3','3. Mostrar carga']);
  await by('run').tap();await passed();await by('trace').locator('summary').tap();
  await by('next-step').tap();await by('next-step').tap();
  await page.screenshot({path:'artifacts/lumina-webkit-radio-diagrama.png',animations:'disabled'});
  await next();
  assert.ok((await by('count').innerText()).startsWith('5 / 5'));
  assert.equal(await by('stations').locator('button:disabled').count(),0);
  assert.match(await by('review').innerText(),/Secuencias/);
  await page.screenshot({path:'artifacts/lumina-webkit-radio-red.png',animations:'disabled'});
  await by('review').tap();assert.match(await by('goal').innerText(),/ya está encendida/);
  await add('send');await add('off');await by('run').tap();await next();
  await by('adventure').tap();
  await page.waitForFunction(()=>document.documentElement.dataset.surface==='aventura'&&!!window.Lumina?.game);
  assert.equal(await page.evaluate(()=>window.Lumina.game.save.radio.cursor),15);
  await page.getByRole('button',{name:'Jugar Radio Aurora en vertical'}).tap();
  await page.waitForFunction(()=>document.documentElement.dataset.surface==='radio');
  assert.equal(await by('atlas').isVisible(),true);
  assert.deepEqual(errors,[],'No uncaught errors during the portrait route');
 }finally{await context.close();}
}
