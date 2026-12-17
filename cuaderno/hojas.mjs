import {answerText, bridgeRule, bridgeLoads, checks, gate, harborTest, languages, operators, snippet} from './logica.mjs?v=1.7.0';

export function esc(value) {
  return String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'})[c]);
}
export function button(label, action, value='', css='primary', disabled=false, attrs='') {
  return '<button type="button" class="'+css+'" data-action="'+action+'" data-value="'+esc(value)+'" '+(disabled?'disabled ':'')+attrs+'>'+label+'</button>';
}
function page(title, body, actions, key) { return {title, body, actions, key}; }
const pressed=on=>'aria-pressed="'+on+'"';
const count=n=>n===1?'1 batería':n+' baterías';
const dockWords={down:'Luz', wait:'Apagado'};

function rule(cond, order='baja el puente') {
  return '<div class="rule" role="group" aria-label="Regla en pseudocódigo"><div class="line"><span class="n" aria-hidden="true">1</span><code><b>SI</b> '+esc(cond)+'</code></div><div class="line"><span class="n" aria-hidden="true">2</span><code>└ '+order+'</code></div></div>';
}
function note(title, text, ok=false) {
  return '<div class="record '+(ok?'ok':'')+'" data-feedback><strong>'+esc(title)+'</strong><p>'+esc(text)+'</p></div>';
}
function stamps(action, small=false) {
  const stamp=(key,src,width)=>button('<img alt="" width="'+width+'" height="182" src="./cuaderno/arte/'+src+'.webp">',action,key,'stamp',false,'aria-label="'+answerText[key]+'"');
  return '<div class="stamps '+(small?'small-stamps':'')+'" role="group" aria-label="'+(small?'Estampar en la rama seleccionada':'Estampar mi predicción')+'">'+stamp('down','sello-baja',220)+stamp('wait','sello-espera',203)+'</div>';
}
function loads(action, current, label, units=false) {
  return '<div class="tokens" role="group" aria-label="'+label+'">'+bridgeLoads.map(n=>button(units?count(n):n,action,n,'token',false,pressed(n===current))).join('')+'</div>';
}
function ledger(rows, words=answerText, visible=rows.length) {
  return '<table class="ledger"><thead><tr><th scope="col">Carga</th><th scope="col">Resultado</th><th scope="col">Pedido</th></tr></thead><tbody>'+
    rows.map(({load,actual,wanted,pass},i)=>'<tr><th scope="row">'+load+'</th><td class="'+(i>=visible?'':pass?'pass':'fail')+'">'+(i>=visible?'···':(pass?'✓ ':'× ')+words[actual])+'</td><td>'+words[wanted]+'</td></tr>').join('')+'</tbody></table>';
}

export function prediction(s) {
  const p=s.prediction;
  const meter='<div class="load-readout">Carga actual <strong>'+count(p.load)+'</strong></div>';
  if(!p.pick) return page('¿Baja el puente?',rule(bridgeRule)+meter+'<p>Lee <code>&gt;=</code> como «al menos». Toca el sello que indica qué hará el puente.</p>',stamps('predict'),'predict');
  const real=gate(bridgeRule,p.load), ok=p.pick===real;
  const why={1:'Una batería queda por debajo del mínimo de dos. La señal sigue roja.',2:'Dos baterías alcanzan el mínimo de dos. La señal se pone verde.',3:'Tres baterías superan el mínimo de dos. La señal se pone verde.'};
  return page('¿Baja el puente?',rule(bridgeRule)+'<p class="receipt">'+count(p.load)+' · Tu elección <b>'+answerText[p.pick]+'</b></p>'+note(real==='down'?'El puente baja.':'El puente espera.',why[p.load],ok),button(ok?'Siguiente reto':'Probar otra carga',ok?'next':'retry-load'),'prediction-result');
}

export function repair(s, progress=null) {
  const r=s.repair;
  if(!r.found) {
    if(r.last!==null) {
      const verb=gate('carga > 2',r.last)==='down'?'baja':'espera';
      return page('Ensayo del puente',rule('carga > 2')+note('Con '+count(r.last)+', el puente '+verb+'.','Esta carga cumple el pedido. Prueba justo el mínimo de dos.'),button('Probar otra carga','retry-probe'),'probe-result');
    }
    return page('Encuentra el fallo','<p>El puente debe bajar con <strong>2 baterías o más</strong>. La regla de ayer usa <code>&gt;</code>, que significa «más de».</p>'+rule('carga > 2')+
      '<div><p class="choice-label">Baterías para la prueba</p>'+loads('select-load',r.load,'Baterías para la prueba')+'</div>',button('Probar con '+count(r.load),'test-load'),'probe');
  }
  const cond='carga '+r.op+' 2';
  if(!r.report && progress===null) {
    const labels={'>':'más de','>=':'al menos','==':'igual a'};
    const signs=operators.map(op=>button('<code>'+esc(op)+'</code><small>'+labels[op]+'</small>','operator',op,'token',false,pressed(op===r.op))).join('');
    return page('Repara la regla','<p>Con exactamente 2, el puente se quedó arriba. Elige el signo que acepte 2 baterías y también cantidades mayores.</p>'+rule(cond)+'<div class="tokens" role="group" aria-label="Signo de la regla">'+signs+'</div>',button('Probar la regla','prove'),'repair');
  }
  const rows=checks(cond,bridgeLoads,n=>n>=2);
  const head='<p class="receipt">Tu regla · <code>'+esc(cond)+'</code></p>';
  const table=ledger(rows,answerText,progress??rows.length);
  if(progress!==null) return page('Prueba del puente',head+table,button('Probando las cargas…','prove','','primary',true),'repair-testing');
  const mismatch=rows.find(row=>!row.pass);
  if(mismatch) return page('Prueba del puente',head+table+note('Falla con '+count(mismatch.load)+'.',r.op==='>'?'El signo > deja fuera el 2. Busca un signo que acepte también la cantidad exacta.':'El signo == acepta solo el 2. El puente también debe bajar con 3.'),button('Corregir el signo','retry-repair'),'repair-result');
  return page('Prueba del puente',head+table+note('Los tres ensayos coinciden.','Con una batería espera. Con dos o tres, baja.',true),button('Dibujar el recorrido','next'),'repair-result');
}

function diagram(d, walked) {
  const branches=[['yes','Sí'],['no','No']].map(([branch,label])=>{
    const name=answerText[d[branch]]??'Elegir acción';
    return '<div class="route '+(walked===branch?'walked':'')+'"><span class="branch">'+label+'</span>'+button(name,'branch',branch,'',false,'aria-label="Rama '+label+', '+name+'" '+pressed(!walked&&d.target===branch))+'</div>';
  });
  return '<div class="diagram" data-path="'+(walked||'')+'" role="group" aria-label="Diagrama de la decisión"><div class="decision"><code>carga &gt;= 2</code></div><div class="routes">'+branches.join('')+'</div></div>';
}
export function flow(s) {
  const d=s.flow, rows=checks(bridgeRule,bridgeLoads,n=>n>=2,d);
  if(!d.report) {
    const prompt='<p>¿Hay 2 baterías o más? Toca la acción de abajo que corresponde a la respuesta <b>'+(d.target==='yes'?'Sí':'No')+'</b>.</p>';
    return page('Completa el diagrama',prompt+diagram(d,null)+stamps('place',true),button('Recorrer mi diagrama','walk','','primary',!d.yes||!d.no),'flow');
  }
  const mismatch=rows.find(row=>!row.pass);
  if(mismatch) return page('Revisa el diagrama',diagram(d,mismatch.branch)+note('Sigue la rama «'+(mismatch.branch==='yes'?'Sí':'No')+'».','Con '+count(mismatch.load)+' tu diagrama dice «'+answerText[mismatch.actual]+'». El puente debe '+(mismatch.wanted==='down'?'bajar.':'esperar.')),button('Corregir la rama','retry-flow'),'flow-result');
  const row=rows.find(v=>v.load===d.trace);
  return page('Recorre el diagrama',diagram(d,row.branch)+loads('trace',d.trace,'Recorrer con otra carga',true)+note('Recorrido comprobado.','Carga '+d.trace+' · rama «'+(row.branch==='yes'?'Sí':'No')+'» · '+answerText[row.actual]+'. Prueba otra carga para seguir su camino.',true),button('Viajar al muelle','next'),'flow-trace');
}

export function harbor(s) {
  const h=s.harbor;
  if(h.experiment<3){
    const load=h.experiment===1?4:3;
    const on=gate('carga > 3',load)==='down';
    const cells=Array.from({length:4},(_,i)=>'<i class="battery-cell'+(i<load?' charged':'')+'"></i>').join('');
    const gauge='<div class="load-readout"><span class="battery-bank" aria-hidden="true">'+cells+'</span><strong>'+count(load)+'</strong> · '+(on?'Encendido':'Apagado')+'</div>';
    const instructions=[
      'Tu objetivo es decidir cuándo encender el faro. Necesita más de tres baterías. Ahora tiene justo tres. Añade una y observa la luz.',
      'Cuatro supera el límite. Quita una batería para descubrir qué pasa justo en el límite.',
      'La luz se apagó al volver a tres. La palabra carga representa cuántas baterías hay.'
    ];
    const labels=['Añadir una batería','Quitar una batería',h.report?'Volver al reto':'Escribir mi regla'];
    return page('¿Cuándo se enciende?',gauge+'<p>'+instructions[h.experiment]+'</p>',button(labels[h.experiment],'battery-step'),'harbor-demo-'+h.experiment);
  }
  if(!h.report) {
    const keys=['carga','>','>=','<','=='].map(k=>button(esc(k),'insert',k,'key',false,'aria-label="Insertar '+esc(k)+'"')).join('');
    const field='<label class="entry"><b>SI</b><input id="condition" aria-label="Condición para encender el faro" spellcheck="false" autocomplete="off" autocapitalize="off" enterkeyhint="go" maxlength="90" placeholder="Tu condición" value="'+esc(h.draft)+'"></label>';
    return page('El faro de Bruma','<p>El faro se enciende con <strong>más de 3 baterías</strong>. <code>carga</code> guarda la cantidad de baterías. Completa la pregunta que va después de <strong>SI</strong>.</p>'+field+'<div class="keys" role="group" aria-label="Teclas de pseudocódigo">'+keys+'</div>',button('Probar mi regla','harbor-test'),'harbor-edit');
  }
  const result=harborTest(h.draft);
  if(result.error) return page('Revisa tu regla',note('Revisa la comparación.',result.error),button('Volver a mi regla','retry-harbor'),'harbor-result');
  const verify=button('Ver las 7 pruebas','tests','','text-button');
  const top=rule(result.condition,'enciende el faro');
  if(result.ok && h.reason===1){
    const field='<label class="reason-field" for="reason-words">Mi explicación<textarea id="reason-words" rows="2" maxlength="280" placeholder="Con tres…, porque… Con cuatro…">'+esc(h.words)+'</textarea></label>';
    return page('¿Por qué cambia la luz?','<p>Explícaselo a alguien que nunca ha programado. ¿Por qué con tres baterías el faro sigue apagado y con cuatro se enciende?</p>'+field,
      button('Comparar mi explicación','compare-words','','primary',!h.words.trim())+button('Ya lo expliqué en voz alta','compare-oral','','text-button'),'harbor-why');
  }
  if(result.ok && h.reason===2){
    const model='<div class="record ok"><strong>Una forma de explicarlo</strong><p>Tres es igual al límite. El pedido del faro exige superarlo. Cuatro sí lo supera, así que la luz se enciende.</p></div>';
    const question='<p><strong>Si ahora pidiera «3 o más», ¿qué caso cambiaría?</strong></p>';
    const replies=[['four','Solo el de 4'],['both','El de 3 y el de 4'],['three','Solo el de 3']];
    const options='<div class="tokens">'+replies.map(([id,label])=>button(label,'why-pick',id,'token',false,pressed(h.guess===id))).join('')+'</div>';
    const feedback=h.guess?note('Vuelve a comparar los dos casos.',h.guess==='four'?'Con cuatro ya se encendía. Prueba con la cantidad que iguala el límite.':'Cuatro cumple ambos pedidos. Piensa qué ocurre con tres.'):'';
    const own=h.words?'<p class="reason-own"><b>Tu explicación</b> · '+esc(h.words)+'</p>':'';
    return page('Pon a prueba tu explicación',own+model+question+options+feedback,button('Ajustar mi explicación','edit-words','','secondary'),'harbor-compare');
  }
  if(result.ok && h.reason===3)return page('Entendiste el límite',top+note('Con «3 o más» solo cambia el caso de 3.','Ahora la igualdad cuenta. Cuatro ya encendía el faro con las dos reglas.',true)+verify,button('Terminar misión','next'),'harbor-explained');
  if(result.ok) return page('El faro de Bruma',top+note('Tu regla funciona de 0 a 6 baterías.','Pasó las siete pruebas. Ahora explica con tus palabras qué ocurre en el límite.',true)+verify,button('Explicar el cambio','begin-why'),'harbor-result');
  const m=result.mismatch;
  return page('Revisa tu regla',top+note('Prueba con '+count(m.load)+'.','Tu regla '+(m.actual==='down'?'enciende el faro.':'deja el faro apagado.')+' Con '+m.load+' debe '+(m.wanted==='down'?'encenderse.':'seguir apagado.'))+verify,button('Corregir mi regla','retry-harbor'),'harbor-result');
}
export function complete(s) {
  const cond=harborTest(s.harbor.draft).condition??'carga > 3';
  const rules='<table><tbody><tr><th scope="row">Puente</th><td><code>'+esc(bridgeRule)+'</code></td></tr><tr><th scope="row">Faro</th><td><code>'+esc(cond)+'</code></td></tr></tbody></table>';
  return page('Misión cumplida','<span class="signed">Servicio restablecido</span><p>El puente baja con 2 o más baterías. El faro de Bruma se enciende a partir de 4.</p>'+rules+button('Mi regla en código','code','','secondary'),button('Continuar el curso','return-course'),'signed');
}

export const hints=[
  ['Una condición es una pregunta con dos respuestas. Imagina que el puente requiere al menos dos baterías.','Cuenta tus baterías. ¿Alcanzan el mínimo? El puente baja cuando la respuesta es sí.'],
  ['Busca un número que haga que «más de dos» y «al menos dos» den respuestas distintas.','Prueba el límite exacto. Un signo con una barra de igualdad acepta ese límite.'],
  ['Lee el rombo como una pregunta. Con una batería la respuesta es «No».','Sigue un camino por vez. ¿Qué debe hacer el puente con una batería? ¿Y con dos?'],
  ['Prueba tu idea con 3 y con 4. Con 3 el faro sigue apagado. Con 4 se enciende.','Piensa en la primera carga que sí enciende el faro. ¿Qué signo incluiría esa carga?'],
  ['La regla del puente incluye el límite. La del faro pide superarlo.','En «Mi regla en código» puedes ver cómo escribir la misma decisión en otro lenguaje.']
];
export function lessonCode(s) {
  const cond=harborTest(s.harbor.draft).condition??'carga > 3';
  const tabs=Object.entries(languages).map(([id,label])=>button(label,'language',id,'token',false,pressed(s.lang===id))).join('');
  return '<div class="tokens" role="group" aria-label="Lenguaje">'+tabs+'</div><p><code>carga</code> contiene el número entero de baterías.</p><pre class="written-code"><code>'+esc(snippet(cond,s.lang))+'</code></pre>';
}
export function harborLedger(s) {
  const rows=harborTest(s.harbor.draft).rows;
  if(!rows) return '';
  return ledger(rows,dockWords);
}
