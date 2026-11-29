(function(root){
 'use strict';
 const model=root.WrittenLogic;
 const $=id=>document.getElementById(id);
 const station=document.createElement('details');
 station.id='written-station';station.className='lab-language-panel';station.hidden=true;
 station.innerHTML=`<summary>El torno de rescate · escribe tu primera función</summary>
  <p>La cesta necesita llegar a su meta de carga. Programa cuánta energía debe añadir el torno. Si ya tiene suficiente, debe añadir cero.</p>
  <p>Con carga 2 y meta 6 faltan 4 unidades. Con carga 8 y meta 5, sobran 3 y el torno debe quedarse quieto.</p>
  <details><summary>¿Qué es una función?</summary><p>Una función recibe datos y devuelve un resultado. Aquí recibe dos enteros, carga y meta. Escribe una comparación y lo que devolverá en cada camino. Puedes usar +, − (tecla -), * y paréntesis.</p></details>
  <p id="written-language"></p>
  <label for="written-condition">Condición que quieres comprobar</label><input id="written-condition" placeholder="Escribe una comparación">
  <label for="written-whenTrue">Si es verdadera, devolver</label><input id="written-whenTrue" placeholder="Escribe un cálculo o un entero">
  <label for="written-whenFalse">En el otro caso, devolver</label><input id="written-whenFalse" placeholder="Escribe un cálculo o un entero">
  <details><summary>Ver mi función completa</summary><pre class="lab-code" id="written-source"></pre></details>
  <div class="lab-actions"><button type="button" class="primary" id="written-run">Probar el torno</button><button type="button" class="secondary" id="written-diagram">Recorrer mi diagrama</button></div>
  <p role="status" id="written-feedback"></p><p id="written-case"></p>
  <button type="button" id="written-hint" class="secondary" hidden>Ver una pista</button>`;
 $('lab-world-result').before(station);
 const style=document.createElement('style');
 style.textContent='#written-station{padding:12px;color:#edf8f1}#written-station input{display:block;width:100%;min-height:44px;background:#0c2639;color:#edf8f1;border:1px solid #86b9bb;border-radius:4px;padding:8px;font:16px/1.4 monospace}#written-station>p{font:14px/1.45 system-ui;color:#deeee6}#written-station>details{margin:9px 0}#written-station [aria-invalid=true]{border:2px solid #ffd09c}';
 document.head.append(style);
 let lang=null,failures=0;
 const current=()=>Object.fromEntries(model.FIELDS.map(k=>[k,$('written-'+k).value]));
 for(const key of model.FIELDS){
  const input=$('written-'+key);
  input.maxLength=model.MAX_LENGTH;input.spellcheck=false;input.autocapitalize='none';input.autocomplete='off';
  input.addEventListener('input',()=>{
   if(!lang)return;
   const game=root.game,draft=current();
   game.save.writtenDrafts||={};game.save.writtenDrafts[lang]=draft;
   input.removeAttribute('aria-invalid');$('written-case').textContent='';
   $('written-source').textContent=model.sourceFor(lang,draft);
   $('written-feedback').textContent=game.persist()?'Borrador guardado en este dispositivo.':'El navegador no pudo guardar el borrador.';
  });
 }
 function refresh(lab){
  const ready=lab.index===7&&lab.game.save.labCompleted?.includes(7);
  station.hidden=!ready;
  if(!ready){station.open=false;lang=null;return;}
  const selected=lab.game.save.learningLanguage||'pseudo';
  if(lang===selected)return;
  lang=selected;failures=0;$('written-hint').hidden=true;$('written-case').textContent='';
  $('written-language').textContent='Ruta de '+root.LogicLabModel.LANGUAGE_NAMES[lang];
  const draft=lab.game.save.writtenDrafts?.[lang]||{};
  for(const key of model.FIELDS){const input=$('written-'+key);input.value=draft[key]||'';input.removeAttribute('aria-invalid');}
  $('written-source').textContent=model.sourceFor(lang,current());
  $('written-feedback').textContent=lab.game.save.writtenProofs?.includes(lang)?'Ya reparaste el torno con esta ruta. Puedes probar otra solución.':'';
 }
 function test(preview){
  if(!lang||station.hidden)return;
  const result=model.simulate(lang,current()),game=root.game,feedback=$('written-feedback');
  for(const k of model.FIELDS)$('written-'+k).removeAttribute('aria-invalid');
  if(result.field){
   const input=$('written-'+result.field);input.setAttribute('aria-invalid','true');input.focus();
   feedback.textContent=result.error;$('written-case').textContent='';failures++;
  }else if(preview){
   root.FlowLearning.open({game,origin:$('logic-lab'),graph:result.graph,report:result,title:'Tu función de rescate',goal:'Elige una entrada. Avanza por tu condición y descubre cuánto devuelve el torno.'});return;
  }else{
   const example=result.cases.find(c=>!c.correct)||result.cases[0];
   $('written-case').textContent='Carga '+example.env.carga+' · meta '+example.env.meta+' · tu salida '+(example.value??'sin resultado')+' · se necesitan '+example.target+'.';
   if(result.passed){
    game.save.writtenProofs||=[];
    if(!game.save.writtenProofs.includes(lang))game.save.writtenProofs.push(lang);
    const saved=game.persist();feedback.textContent='✓ El torno responde a las seis cargas, incluso cuando ya hay energía de sobra.'+(saved?'':' El navegador no pudo guardar el resultado.');game.sfx('success');
   }else{
    failures++;feedback.textContent=example.error||'Esta cesta recibió una cantidad distinta. Sigue ese caso en tu diagrama.';game.sfx('deny');
   }
  }
  $('written-hint').hidden=failures<3||result.passed;
 }
 $('written-run').addEventListener('click',()=>test(false));
 $('written-diagram').addEventListener('click',()=>test(true));
 $('written-hint').addEventListener('click',()=>{$('written-feedback').textContent='Prueba a mano dos cestas: una por debajo de su meta y otra por encima. ¿En cuál hace falta calcular una diferencia?';});
 root.WrittenStation={refresh};
})(window.Lumina=window.Lumina||{});
