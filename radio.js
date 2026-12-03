/* The radio and side-scrolling adventure share one versioned save. Only the active game runs. */
(function(root){
 'use strict';
 const M=root.RadioModel,$=id=>document.getElementById(id);
 const LANG={pseudo:'Pseudocódigo',python:'Python',java:'Java',cpp:'C++',javascript:'JavaScript'};
 let storage,shared,state,atlas=false,diagram=false,report=null,world=null,busy=false,sequence=0,tick=0,clock=0;
 let playhead=0,sound=null;
 const receiver={audioOn:true,audio:null,scene:'district'};
 const reduced=window.matchMedia('(prefers-reduced-motion: reduce)');
 function el(tag,cls,txt){
  const item=document.createElement(tag);if(cls)item.className=cls;if(txt!==undefined)item.textContent=txt;return item;
 }
 function button(label,cls=''){const item=el('button',cls,label);item.type='button';return item;}
 function draft(){return state.drill?state.drill.draft:state.draft;}
 function persist(){
  const latest=storage?root.Save.load(storage):shared;
  latest.learningLanguage=shared.learningLanguage;latest.radio=state;shared=latest;
  const saved=storage&&root.Save.save(storage,latest);
  if($('rx-save-note'))$('rx-save-note').hidden=!!saved;
  return saved;
 }
 function switchSurface(target){
  if(root.game){
   const g=root.game;
   if(!g.locked&&!g.transition&&!g.editor?.opened&&!g.controlsTutorial?.active&&!g.guardian?.active&&g.el.story.hidden)g.recordWorldCheckpoint?.();
   g.save.radio=M.clean(g.save.radio);g.save.radio.mode=target;g.persist();
  }else{state.mode=target;persist();}
  history.replaceState(null,'',location.pathname+location.search+'#'+target);
  location.reload();
 }
 function boot(){
  try{storage=window.localStorage;}catch{storage=null;}
  shared=storage?root.Save.load(storage):root.Save.fresh();state=M.clean(shared.radio);
  const route=location.hash.slice(1);
  if(['radio','aventura'].includes(route)){
   state.mode=route;persist();history.replaceState(null,'',location.pathname+location.search);
  }
  $('radio-menu-return').addEventListener('click',()=>switchSurface('radio'));
  $('radio-rotate-return').addEventListener('click',()=>switchSurface('radio'));
  if(state.mode==='aventura')return false;
  document.documentElement.dataset.surface='radio';
  const host=$('radio-room');
  host.innerHTML=[
   '<div class="rx-outer"><header class="rx-header"><div class="rx-brand"><span class="rx-mark" aria-hidden="true"><i></i></span><div><strong>LÚMINA</strong><small>RADIO AURORA</small></div></div>',
   '<button id="rx-map" class="rx-nav" type="button" aria-controls="rx-atlas">Estaciones</button></header>',
   '<main id="rx-play" class="rx-grid"><section class="rx-visual" aria-labelledby="rx-title"><div class="rx-title-line"><div><div id="rx-kicker" class="rx-kicker"></div><h1 id="rx-title" tabindex="-1"></h1></div><div id="rx-meter" class="rx-meter"></div></div>',
   '<div class="rx-instrument"><div id="rx-scene" class="rx-scene"><canvas id="rx-canvas" width="288" height="121" aria-hidden="true"></canvas><span id="rx-place" class="rx-place"></span><button type="button" id="rx-hotspot" class="rx-hotspot" aria-label="Accionar la baliza en el muelle" hidden></button></div><div id="rx-diagram" hidden></div>',
   '<div class="rx-readout"><div class="rx-value"><i id="rx-lamp" class="rx-lamp" aria-hidden="true"></i><span id="rx-value"></span></div><button type="button" id="rx-view" class="rx-view" hidden></button></div></div></section>',
   '<section class="rx-console" aria-labelledby="rx-goal"><div id="rx-phase" class="rx-stage"></div><h2 id="rx-goal" class="rx-goal" tabindex="-1"></h2>',
   '<div id="rx-script" class="rx-command" hidden></div><div id="rx-editor">',
   '<div id="rx-builder" hidden><div class="rx-bank-label">Tu programa</div><ol id="rx-list" class="rx-slots" aria-label="Instrucciones en orden"></ol><div class="rx-bank-label">Toca o arrastra una instrucción</div><div id="rx-bank" class="rx-options"></div></div>',
   '<div id="rx-number" class="rx-field" hidden><label id="rx-number-label" for="rx-input"></label><button id="rx-minus" type="button" aria-label="Restar una unidad">−</button><input id="rx-input" type="text" inputmode="numeric" maxlength="4" placeholder="?" autocomplete="off" autocapitalize="none" spellcheck="false"><button id="rx-plus" type="button" aria-label="Sumar una unidad">+</button></div>',
   '<div id="rx-wires" class="rx-wires" hidden><label>Salida Sí<select id="rx-yes"><option value="pass">Abrir</option><option value="wait">Esperar</option></select></label><label>Salida No<select id="rx-no"><option value="pass">Abrir</option><option value="wait">Esperar</option></select></label></div>',
   '<div id="rx-choices" class="rx-options" hidden></div></div>',
   '<div id="rx-answer" class="rx-feedback" role="status" aria-live="polite" aria-atomic="true" hidden><b id="rx-result"></b><span id="rx-message"></span></div>',
   '<details id="rx-hint" hidden><summary>Pedir una pista a NIX</summary><p id="rx-hint-text"></p></details>',
   '<button id="rx-run" class="rx-primary" type="button" hidden></button><button id="rx-next" class="rx-primary" type="button" hidden></button>',
   '<details id="rx-trace" hidden><summary>Ver paso a paso</summary><div class="rx-trace-controls"><button id="rx-prev-step" aria-label="Paso anterior" type="button">‹</button><span id="rx-step-label" role="status"></span><button id="rx-next-step" aria-label="Paso siguiente" type="button">›</button></div><ul id="rx-cases" hidden></ul></details>',
   '<details id="rx-source" hidden><summary id="rx-source-title"></summary><pre id="rx-source-code"></pre><p id="rx-code-note" hidden></p></details></section></main>',
   '<main id="rx-atlas" class="rx-atlas" hidden><div class="rx-atlas-head"><div><div class="rx-kicker">Radio Aurora</div><h1 id="rx-atlas-title" tabindex="-1">Red de estaciones</h1></div><b id="rx-count" class="rx-count"></b></div><div id="rx-tuning" class="rx-tuning" aria-hidden="true"></div><p id="rx-map-note" class="rx-map-note" hidden></p><div id="rx-stations" class="rx-stations"></div><div class="rx-atlas-actions"><button id="rx-resume" class="rx-primary" type="button"></button><button id="rx-review" type="button"></button></div><button id="rx-sound" type="button" class="rx-utility"></button></main>',
   '<div class="rx-utilities"><label for="rx-lang">Mi lenguaje <select id="rx-lang" aria-label="Lenguaje de aprendizaje"></select></label><button id="rx-adventure" class="rx-utility" type="button">Ir a la aventura ↗</button></div><p id="rx-save-note" class="rx-save-note" role="status" hidden>El navegador no pudo guardar en este dispositivo.</p></div>'
  ].join('');
  for(const [value,name] of Object.entries(LANG)){
   const option=el('option','',value==='pseudo'?'Pseudocódigo':name);option.value=value;$('rx-lang').append(option);
  }
  $('rx-lang').value=shared.learningLanguage||'pseudo';
  host.hidden=false;atlas=state.cursor>=M.TOTAL&&!state.drill;
  diagram=M.lesson(state)?.station===4;
  try{receiver.audioOn=storage?.getItem(root.Soundtrack.KEY.fxEnabled)!=='off';}catch{}
  events();render();if(!storage)$('rx-save-note').hidden=false;
  return true;
 }
 function blip(type){
  if(!receiver.audioOn||!root.Soundtrack)return;
  if(!sound)sound=new root.Soundtrack.SoundEngine(receiver);
  if(sound.unlock())sound.effect(type);
 }
 function events(){
  $('rx-sound').onclick=()=>{
   receiver.audioOn=!receiver.audioOn;
   try{storage?.setItem(root.Soundtrack.KEY.fxEnabled,receiver.audioOn?'on':'off');}catch{}
   sound?.volumes();soundLabel();if(receiver.audioOn)blip('menu');
  };
  $('rx-prev-step').onclick=()=>reviewStep(playhead-1);
  $('rx-next-step').onclick=()=>reviewStep(playhead+1);
  $('rx-trace').ontoggle=()=>{if($('rx-trace').open&&report&&!busy)reviewStep(0);};
  $('rx-map').onclick=()=>{
   if(atlas&&state.cursor>=M.TOTAL&&!state.drill)return;
   cancelAnimation();atlas=!atlas;render();focusHeading();
  };
  $('rx-resume').onclick=()=>{atlas=false;render();focusHeading();};
  $('rx-review').onclick=()=>startReview(M.reviewStation(state));
  $('rx-stations').onclick=e=>{
   const b=e.target.closest('button[data-station]');if(!b||b.disabled)return;
   const i=Number(b.dataset.station);
   if(state.drill&&state.drill.station===i){atlas=false;render();focusHeading();}
   else if(i<Math.floor(state.cursor/3))startReview(i);
   else{state.drill=null;atlas=false;persist();enterLesson();}
  };
  $('rx-adventure').onclick=()=>switchSurface('aventura');
  $('rx-lang').onchange=e=>{if(!Object.hasOwn(LANG,e.target.value))return;shared.learningLanguage=e.target.value;persist();source();};
  $('rx-view').onclick=()=>{diagram=!diagram;paint();};
  $('rx-run').onclick=answer;$('rx-hotspot').onclick=answer;
  $('rx-next').onclick=()=>{
   if(busy)return;
   const doneDrill=!!state.drill;
   if(!M.next(state))return;
   persist();atlas=doneDrill||state.cursor===M.TOTAL;enterLesson();
  };
  $('rx-choices').onclick=e=>{
   const b=e.target.closest('[data-option]');if(!b||busy||draft().mark==='ok')return;
   draft().choice=b.dataset.option;answer();
  };
  $('rx-input').oninput=e=>{
   if(busy||draft().mark==='ok')return;
   const d=draft();d.value=e.target.value.slice(0,4);dirty();syncNumber();
  };
  $('rx-input').onkeydown=e=>{if(e.key==='Enter'&&!$('rx-run').disabled){e.preventDefault();e.target.blur();answer();}};
  for(const [id,amount] of [['rx-plus',1],['rx-minus',-1]])$(id).onclick=()=>{
   const d=draft();if(busy||d.mark==='ok')return;
   d.value=String(Math.max(0,Math.min(M.lesson(state).station===3?8:12,(Number(d.value)||0)+amount)));
   $('rx-input').value=d.value;dirty();syncNumber();
  };
  for(const key of ['yes','no'])$('rx-'+key).onchange=e=>{
   if(busy||draft().mark==='ok')return;
   draft()[key]=e.target.value;dirty();
  };
  $('rx-bank').onclick=e=>{const b=e.target.closest('button[data-op]');if(b)editBlocks(b.dataset.op,null,draft().blocks.length);};
  $('rx-list').onclick=e=>{
   const b=e.target.closest('button');if(!b||busy||draft().mark==='ok')return;
   if(b.dataset.remove!==undefined){draft().blocks.splice(Number(b.dataset.remove),1);dirty();controls();}
   else if(b.dataset.up!==undefined){const i=Number(b.dataset.up);editBlocks(null,i,i-1);$('rx-list').querySelector('[data-drag-index="'+(i-1)+'"]')?.focus();}
  };
  $('rx-list').onkeydown=e=>{
   const b=e.target.closest('[data-drag-index]');if(!b||!['ArrowUp','ArrowDown'].includes(e.key))return;
   const i=Number(b.dataset.dragIndex),to=Math.max(0,Math.min(draft().blocks.length-1,i+(e.key==='ArrowUp'?-1:1)));
   e.preventDefault();if(i!==to){editBlocks(null,i,to);$('rx-list').querySelector('[data-drag-index="'+to+'"]')?.focus();}
  };
  root.BlockDrag.attach({palette:$('rx-bank'),list:$('rx-list'),onDrop:({op,from,to})=>editBlocks(op,from,to)});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){clearInterval(clock);clock=0;}else animateArt();});
 }
 function startReview(i){if(M.practice(state,i)){persist();atlas=false;enterLesson();}}
 function focusHeading(){const target=$(atlas?'rx-atlas-title':'rx-goal');target?.focus({preventScroll:true});$('radio-room').scrollIntoView({block:'start'});}
 function enterLesson(){cancelAnimation();diagram=M.lesson(state)?.station===4;$('rx-trace').open=false;$('rx-hint').open=false;$('rx-source').open=false;render();focusHeading();}
 function cancelAnimation(){sequence++;busy=false;}
 function dirty(){
  draft().mark='';report=null;$('rx-trace').open=false;world=M.starting(M.lesson(state));persist();feedback();paint();
 }
 function editBlocks(op,from,to){
  const s=M.lesson(state),d=draft();if(!s||busy||d.mark==='ok')return;
  const max=s.kind==='diagram'?5:3;
  if(from===null){if(!M.options(s).some(pair=>pair[0]===op)||d.blocks.length>=max)return;d.blocks.splice(to,0,op);}
  else{if(from<0||from>=d.blocks.length)return;const item=d.blocks.splice(from,1)[0];d.blocks.splice(to,0,item);}
  dirty();controls();
 }
 function render(){
  clearInterval(clock);clock=0;
  $('rx-play').hidden=atlas;$('rx-atlas').hidden=!atlas;
  $('rx-map').textContent=atlas?'Volver al reto':'Estaciones';
  $('rx-map').hidden=atlas&&state.cursor>=M.TOTAL&&!state.drill;
  $('rx-map').setAttribute('aria-expanded',String(atlas));
  if(atlas){map();return;}
  const s=M.lesson(state);if(!s){atlas=true;render();return;}
  const station=M.STATIONS[s.station],d=draft();
  $('rx-kicker').textContent='Estación '+String(s.station+1).padStart(2,'0')+' / '+station.concept;
  $('rx-title').textContent=station.name;$('rx-place').textContent=station.place;
  $('rx-phase').textContent=s.practice?'Repaso de la estación':s.phase+' · '+(s.step+1)+' de 3';
  $('rx-goal').textContent=s.goal;$('rx-hint-text').textContent=s.hint;
  const meter=$('rx-meter');meter.replaceChildren();meter.setAttribute('aria-label','Reto '+(s.step+1)+' de 3');
  for(let i=0;i<3;i++){const p=el('i');p.dataset.state=i<s.step?'past':i===s.step?'current':'future';meter.append(p);}
  report=d.mark?M.evaluate(s,d):null;
  if(d.mark==='ok'&&!report?.passed||d.mark==='miss'&&report?.passed){d.mark='';report=null;}
  playhead=report?.frames.length||0;
  world=report?.frames.at(-1)||report?.first||M.starting(s);controls();feedback();paint();animateArt();
 }
 function command(s){
  if(s.kind!=='predict'&&!(s.kind==='touch'&&s.station===3))return [];
  if(s.station===0)return ['ENCENDER','APAGAR'];
  if(s.station===1)return ['carga ← carga + 2'];
  if(s.station===2)return ['¿carga ≥ 4?','Si sí, abrir'];
  return ['REPETIR '+(s.kind==='touch'?2:3)+' VECES','Colocar un riel'];
 }
 function syncNumber(){$('rx-run').disabled=busy||draft().value.trim()==='';}
 function controls(){
  const s=M.lesson(state),d=draft(),done=d.mark==='ok'&&!busy;
  const list=['builder','number','wires','choices'];
  for(const id of list)$('rx-'+id).hidden=true;
  $('rx-editor').hidden=done;
  const code=command(s);$('rx-script').hidden=!code.length||done;
  $('rx-script').replaceChildren(...code.map(text=>el('span','',text)));
  const action=$('rx-run');action.hidden=done;action.disabled=busy;action.replaceChildren();
  $('rx-next').hidden=!done;
  if(done){
   $('rx-next').textContent=s.practice?'Volver a estaciones':s.idx===M.TOTAL-1?'Ver mi red de estaciones':s.step===2?'Ir a la siguiente estación':'Continuar';
   return;
  }
  if(s.kind==='touch'){
   const icon=el('i','rx-power');icon.setAttribute('aria-hidden','true');
   action.append(icon,document.createTextNode(['Encender la baliza','Añadir 2 unidades','Activar el sensor','Activar el repetidor'][s.station]));
  }else if(s.kind==='number'){
   $('rx-number').hidden=false;$('rx-input').value=d.value;$('rx-input').disabled=busy;
   $('rx-minus').disabled=busy;$('rx-plus').disabled=busy;
   $('rx-number-label').textContent=s.station===3?'REPETIR · veces':'carga ← carga +';
   action.textContent=s.station===3?'Probar el puente':'Probar con tres baterías';syncNumber();
  }else if(s.kind==='blocks'||s.kind==='diagram'){
   $('rx-builder').hidden=false;
   const choices=M.options(s),max=s.kind==='diagram'?5:3;
   const bank=$('rx-bank');bank.replaceChildren();
   for(const [op,label] of choices){const b=button(label);b.dataset.op=op;b.disabled=busy||d.blocks.length>=max;bank.append(b);}
   const placed=$('rx-list');placed.replaceChildren();
   if(!d.blocks.length)placed.append(el('li','rx-slot-empty','Aquí empieza tu programa.'));
   for(const [i,op] of d.blocks.entries()){
    const li=el('li'),grip=root.BlockDrag.handle(i),name=choices.find(([code])=>code===op)?.[1]||M.WORD[op];
    grip.disabled=busy;grip.title='Arrastrar para mover';grip.setAttribute('aria-label','Mover '+name+' con las flechas arriba y abajo');
    li.append(grip,el('span','rx-slot-word',(i+1)+'. '+name));
    if(i>0){const up=button('↑');up.dataset.up=String(i);up.disabled=busy;up.setAttribute('aria-label','Subir '+name);li.append(up);}
    const b=button('×');b.dataset.remove=String(i);b.disabled=busy;b.setAttribute('aria-label','Quitar '+name);li.append(b);placed.append(li);
   }
   action.textContent=s.kind==='diagram'?'Probar mi diagrama':'Ejecutar mis órdenes';action.disabled=busy||!d.blocks.length;
  }else if(s.kind==='wire'){
   $('rx-wires').hidden=false;for(const key of ['yes','no']){$('rx-'+key).value=d[key];$('rx-'+key).disabled=busy;}
   action.textContent='Probar las dos salidas';
  }else{
   action.hidden=true;const choices=$('rx-choices');choices.hidden=false;choices.replaceChildren();
   for(const [value,label] of M.options(s)){const b=button(label);b.dataset.option=value;b.disabled=busy;b.setAttribute('aria-pressed',String(d.choice===value));choices.append(b);}
  }
 }
 function feedback(){
  const s=M.lesson(state),d=draft(),visible=!!report&&!busy;
  $('rx-answer').hidden=!visible;
  if(visible){
   $('rx-answer').dataset.state=report.passed?'ok':'miss';
   $('rx-result').textContent=report.passed?(s.step===2&&!s.practice?'Estación en línea · '+M.STATIONS[s.station].badge:'Señal recibida'):'Prueba otra vez';
   $('rx-message').textContent=report.message+(report.passed&&s.step===2&&!s.practice?' '+M.STATIONS[s.station].reward:'');
  }
  $('rx-hint').hidden=busy||d.attempts<2||d.mark==='ok';
  $('rx-trace').hidden=!visible||!report.frames.length;
  $('rx-source').hidden=!visible||!report.passed;source();
  if(visible){
   stepLabel();
   const ul=$('rx-cases'),cases=report.cases;
   ul.hidden=s.step!==2||cases.length<2;ul.replaceChildren();
   if(!ul.hidden){
    for(const sample of cases){
     const value=sample.value===true?'abre':sample.value===false?'espera':sample.value??'sin salida';
     ul.append(el('li','',sample.input+' → '+value+(sample.ok?' ✓':' · revisar')));
    }
   }
  }
 }
 function stepLabel(){
  if(!report)return;
  const f=report.frames[playhead-1];
  $('rx-step-label').textContent=playhead===0?'Inicio · Estado de la máquina antes de ejecutar.':playhead+' / '+report.frames.length+' · '+f.line;
  $('rx-prev-step').disabled=playhead===0;$('rx-next-step').disabled=playhead>=report.frames.length;
 }
 function reviewStep(index){
  if(!report||busy||atlas)return;
  playhead=Math.max(0,Math.min(report.frames.length,index));world=playhead?report.frames[playhead-1]:report.first;
  stepLabel();paint();
 }
 function source(){
  if(atlas||!state||!M.lesson(state)||$('rx-source').hidden)return;
  const lang=$('rx-lang').value;$('rx-source-title').textContent='Ver en '+LANG[lang];
  const s=M.lesson(state),note=$('rx-code-note');
  $('rx-source-code').textContent=M.lessonSource(s,draft(),lang);
  note.hidden=lang==='pseudo';
  if(!note.hidden){
   if(s.station===0)note.textContent='En el muelle, encender(), apagar() y emitir() son órdenes de la baliza.';
   else if(s.station===3)note.textContent='En esta vía, colocar_riel() coloca un riel por llamada.';
   else if(s.station===2||s.kind==='wire')note.textContent='leer() consulta la batería. abrir() y esperar() controlan esta barrera.';
   else note.textContent='En esta estación, leer() devuelve la carga que trae la batería.';
  }
 }
 function answer(){
  if(busy||atlas||draft().mark==='ok')return;
  const s=M.lesson(state),d=draft();
  if(s.kind==='number'&&!d.value.trim()||['blocks','diagram'].includes(s.kind)&&!d.blocks.length)return;
  report=M.evaluate(s,d);d.mark=report.passed?'ok':'miss';
  if(!report.passed){d.attempts=Math.min(99,d.attempts+1);state.due[s.station]=Math.min(9,state.due[s.station]+1);}
  if(receiver.audioOn)blip('interact');
  $('rx-trace').open=false;persist();const turn=++sequence;const result=report;
  busy=true;world=result.first;controls();feedback();paint();
  const delay=reduced.matches?0:Math.min(280,Math.floor(1850/Math.max(1,result.frames.length)));
  function step(index){
   if(turn!==sequence)return;
   if(index<result.frames.length){
    world=result.frames[index];paint();
    if(delay&&index+1<result.frames.length){setTimeout(()=>step(index+1),delay);return;}
    if(!delay){world=result.frames.at(-1);paint();}
   }
   busy=false;playhead=result.frames.length;controls();feedback();paint();
   if(sound&&receiver.audioOn)sound.effect(result.passed?(s.step===2?'success':'confirm'):'menu');
  }
  step(0);
 }
 function soundLabel(){
  $('rx-sound').textContent=receiver.audioOn?'Sonidos de radio · activados':'Sonidos de radio · desactivados';
  $('rx-sound').setAttribute('aria-pressed',String(receiver.audioOn));
 }
 function map(){
  soundLabel();
  const total=Math.floor(state.cursor/3),stations=$('rx-stations');stations.replaceChildren();
  $('rx-count').textContent=total+' / '+M.STATIONS.length+' en línea';
  $('rx-tuning').replaceChildren(...M.STATIONS.map((_,i)=>el('i',i<total?'on':'')));
  for(const [i,r] of M.STATIONS.entries()){
   const b=button(''),active=i===total&&state.cursor<M.TOTAL;
   b.dataset.station=String(i);b.disabled=i>total;if(active)b.setAttribute('aria-current','step');
   const desc=el('span');desc.append(el('b','',r.name),el('small','',r.skills));
   b.append(el('span','rx-station-number',String(i+1).padStart(2,'0')),desc,el('span','rx-station-state',i<total?'Repasar':active?'Jugar':'Cerrada'));
   stations.append(b);
  }
  const review=M.reviewStation(state);
  $('rx-resume').hidden=state.cursor>=M.TOTAL&&!state.drill;$('rx-resume').textContent=state.drill?'Continuar mi repaso':'Continuar en '+M.STATIONS[Math.min(4,total)].place;
  $('rx-review').hidden=review<0||!!state.drill;
  if(review>=0)$('rx-review').textContent=(state.due[review]?'Practicar de nuevo · ':'Repasar · ')+M.STATIONS[review].concept;
  const note=$('rx-map-note');note.hidden=state.cursor!==M.TOTAL;
  if(!note.hidden)note.textContent='Tu señal llegó al norte. Las estaciones tienen nuevos encargos para practicar.';
 }
 function animateArt(){
  clearInterval(clock);clock=0;if(atlas||reduced.matches||document.hidden)return;
  clock=setInterval(()=>{if(!atlas&&!diagram&&world){++tick;drawMachine(M.lesson(state));}},240);
 }
 reduced.addEventListener?.('change',()=>{if(!state||document.documentElement.dataset.surface!=='radio')return;animateArt();});
 function paint(){
  if(atlas||!world)return;
  const s=M.lesson(state),w=world,hasGraph=s.idx!==0||!!report;
  const visible=hasGraph&&diagram;
  $('rx-view').hidden=!hasGraph;$('rx-view').textContent=visible?'Ver máquina':'Ver diagrama';
  $('rx-scene').hidden=visible;$('rx-diagram').hidden=!visible;
  $('rx-hotspot').hidden=visible||busy||draft().mark==='ok'||s.station!==0||s.step!==0;
  const text=s.station===0?(w.sent?'Barco · Señal recibida':w.light?'Baliza · Encendida':'Baliza · Apagada'):
   s.station===3?'Rieles · '+w.rails+' colocados':w.gate===null?'Batería · '+w.charge+' unidades':'Carga '+w.charge+' · Barrera '+(w.gate?'abierta':'cerrada');
  $('rx-value').textContent=text;const lit=s.station===0?w.light:s.station===3?w.rails>0:w.gate??w.charge>0;
  $('rx-lamp').dataset.on=String(lit);
  if(visible)drawGraph(s,draft(),w.token);
  else drawMachine(s);
 }
 function drawMachine(s){
  const display=s.station===4&&draft().mark==='ok'&&!busy&&playhead===report?.frames.length?{...world,light:true,sent:true}:world;
  root.RadioArt.draw($('rx-canvas'),s,display,tick);
 }
 const ns='http://www.w3.org/2000/svg';
 function svgItem(tag,attrs,value){
  const n=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))n.setAttribute(k,v);
  if(value!==undefined)n.textContent=value;return n;
 }
 function drawGraph(s,d,active){
  const nodes=M.graphFor(s,d),loop=s.station===3,fork=nodes.some(n=>n.op==='decideLevel');
  const empty=['diagram','blocks'].includes(s.kind)&&!d.blocks.length;
  const h=loop?162:fork?153:Math.max(98,nodes.length*27+8),w=252;
  const svg=svgItem('svg',{viewBox:'0 0 '+w+' '+h,role:'img','aria-label':'Diagrama de tu programa'});
  const defs=svgItem('defs',{}),marker=svgItem('marker',{id:'rx-arr',markerWidth:4,markerHeight:4,refX:3.3,refY:2,orient:'auto'});
  marker.append(svgItem('path',{d:'M0 0L4 2L0 4Z',fill:'#a8bebc'}));defs.append(marker);svg.append(defs);
  function wire(x,y,xx,yy,label){
   const mid=(y+yy)/2;
   svg.append(svgItem('path',{d:'M'+x+' '+y+' V'+mid+' H'+xx+' V'+yy,fill:'none',stroke:'#a8bebc','stroke-width':1.4,'marker-end':'url(#rx-arr)'}));
   if(label)svg.append(svgItem('text',{x:(x+xx)/2,y:mid-3,fill:'#eac89c','text-anchor':'middle'},label));
  }
  const pos={};
  if(loop)Object.assign(pos,{start:[90,12],init:[90,38],test:[90,67],rail:[90,107],inc:[90,141],end:[213,108]});
  else if(fork)Object.assign(pos,{start:[126,12],read:[126,39],test:[126,69],pass:[64,108],wait:[188,108],end:[126,140]});
  else nodes.forEach((n,i)=>{pos[n.id]=[126,empty&&i===1?80:15+i*27];});
  for(const n of nodes){
   const [x,y]=pos[n.id];
   for(const [key,label] of [['next',''],['yes','Sí'],['no','No']]){
    const p=pos[n[key]];if(!p)continue;
    if(loop&&n.id==='inc'){svg.append(svgItem('path',{d:'M90 150 V157 H12 V67 H34',fill:'none',stroke:'#a8bebc','stroke-width':1.4,'marker-end':'url(#rx-arr)'}));continue;}
    if(loop&&n.id==='test'){
     if(key==='no')wire(x+54,y,213,p[1]-10,'No');else wire(x,y+12,p[0],p[1]-10,'Sí');
     continue;
    }
    const dx=key==='yes'?-17:key==='no'?17:0;wire(x+dx,y+(dx?6:9),p[0]+(n.op==='open'?-7:n.op==='close'?7:0),p[1]-10,label);
   }
  }
  if(empty)svg.append(svgItem('text',{x:139,y:48,fill:'#cbd6cd'},'Tu programa'));
  for(const n of nodes){
   const [x,y]=pos[n.id],hit=active===n.id,fill=hit?'#535344':'#29414b',stroke=hit?'#ffd299':'#8eb5ae';
   const shape=n.shape||root.FlowModel.OPS[n.op]?.[1]||'process';
   let name=root.FlowModel.label(n);
   const labels={readCharge:'Leer carga',showCharge:'Mostrar carga',open:'Abrir',close:'Esperar',missing:'¿Qué cálculo?',decideLevel:d.choice||s.kind!=='compare'?'¿carga '+String(n.value).replace('>=','≥')+'?':'¿qué condición?'};
   if(labels[n.op])name=labels[n.op];
   if(['addCharge','subCharge'].includes(n.op))name='carga ← carga '+(n.op==='addCharge'?'+':'−')+' '+(n.value||'?');
   const hw=shape==='terminal'?23:shape==='decision'?56:Math.max(27,Math.min(65,name.length*3.1+8));
   const opts={fill,stroke,'stroke-width':hit?2.5:1.2};
   const shapeEl=shape==='decision'?svgItem('polygon',{...opts,points:[x,y-13,x+hw,y,x,y+13,x-hw,y].join(' ')})
    :shape==='io'?svgItem('polygon',{...opts,points:[x-hw+4,y-9,x+hw,y-9,x+hw-4,y+9,x-hw,y+9].join(' ')})
    :svgItem('rect',{...opts,x:x-hw,y:y-9,width:2*hw,height:18,rx:shape==='terminal'?9:2});
   shapeEl.setAttribute('data-step',n.id);if(hit)shapeEl.setAttribute('aria-current','step');
   svg.append(shapeEl,svgItem('text',{x,y:y+3,'text-anchor':'middle',fill:'#fff0d9'},name));
  }
  const title=svgItem('title',{},nodes.map(n=>root.FlowModel.label(n)).join(' → '));svg.prepend(title);
  $('rx-diagram').replaceChildren(svg);
 }
 root.RadioRoom={boot};
})(window.Lumina=window.Lumina||{});
