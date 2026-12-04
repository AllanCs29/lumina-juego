(function(root){
  'use strict';
  const {Motor:M,Codigo:C,Ruta:R,Progreso:P,Tablero:B}=root;
  const $=id=>document.getElementById(id), el=B.html;
  const makeBtn=(txt,cls,handler)=>{const b=el('button',cls,txt);b.type='button';b.addEventListener('click',handler);return b;};
  let storage;try{storage=window.localStorage;}catch{}
  const state=P.load(storage);
  let l,d,openedUnit=null,view='diagram',sourceLang=state.lang,trace=null,step=0,report=null,timer=0,editingPiece=false;
  const mutedMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const persist=()=>{$('save-warning').hidden=P.save(storage,state);};
  const pad=n=>String(n).padStart(2,'0');
  const done=()=>Object.keys(state.done).length;
  const find=id=>R.all.find(x=>x.id===id);
  const now=()=>P.next(state);
  function paint(canvas,unit,f={},completed=false){
    const mem=f.mem||{},o=f.out?.at(-1),w=f.world||{};
    const light=w.light??completed,charge=mem.carga??(typeof o==='number'?o:completed?9:2);
    const meta=Math.max(1,Math.min(9,mem.meta||5)), rails=Math.max(0,Math.min(9,mem.rieles??mem.i??(completed?meta:0)));
    root.RadioArt.draw(canvas,{station:unit.art},{light,sent:w.sent??false,charge:Math.max(0,Math.min(12,charge)),gate:o===undefined?(unit.art===4?null:completed):o==='Pasa'||o==='Libre'||o===true,goal:meta,rails,token:completed?'end':''},9);
  }
  function common(scene){
    state.scene=scene;for(const key of ['home','lesson','review','book'])$(key).hidden=key!==scene;
    $('nav').hidden=scene==='lesson';$('done-total').textContent=done();
    document.querySelectorAll('#nav button').forEach(b=>{if(b.dataset.page===scene)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current');});
  }
  function stop(){clearTimeout(timer);timer=0;trace=null;step=0;}
  function go(scene){
    stop();common(scene);persist();
    if(scene==='home')home();if(scene==='review')review();if(scene==='book')book();
    window.scrollTo(0,0);
  }
  function home(){
    const next=now(),u=R.units[next?.ui??9],total=done(),current=find(state.current);
    const saved=current&&state.drafts[current.id]&&!state.done[current.id]&&current.id===next?.id;
    $('hero-num').textContent=next?'ESTACIÓN '+pad(next.ui+1)+' / 10 · '+(state.begun?'EN CURSO':'PRIMERA EXPEDICIÓN'):'EXPEDICIÓN COMPLETADA';
    $('home-title').textContent=next?(state.begun?u.title:'Enciende el primer faro'):'El norte tiene luz';
    $('hero-copy').textContent=next?(state.begun?'Tu siguiente reto es «'+next.title+'».': 'Construye diagramas y mira cómo tus instrucciones dan vida a las islas de Lúmina.'):'Has resuelto los 43 retos. Vuelve a tus máquinas para probar otras soluciones.';
    $('hero-place').textContent=u.place;$('home-lang').value=state.lang;
    $('start').textContent=next?(saved?'Continuar mi reto':state.begun?'Jugar el siguiente reto':'Empezar mi ruta'):'Volver a practicar';
    $('start').onclick=()=>{if(next)openLesson(next);else go('review');};
    $('route-count').textContent=R.units.filter(c=>c.lessons.every(x=>state.done[x.id])).length+' de 10 estaciones';
    paint($('home-art'),u,{},!next);
    if(openedUnit===null)openedUnit=next?.ui??9;
    const route=$('route');route.replaceChildren();
    R.units.forEach((unit,i)=>{
      const count=unit.lessons.filter(x=>state.done[x.id]).length,active=i===next?.ui,open=openedUnit===i;
      const card=el('article','route-card'+(active?' current':'')+(count===unit.lessons.length?' earned':''));
      const head=makeBtn('','route-top',()=>{openedUnit=open?-1:i;home();$('route').querySelectorAll('.route-top')[i].focus({preventScroll:true});});
      head.setAttribute('aria-expanded',String(open));
      const mark=el('span','isle');mark.append(B.badge(i));const words=el('span');
      words.append(el('span','route-num','ESTACIÓN '+pad(i+1)+' · '+count+'/'+unit.lessons.length),el('span','route-title',unit.title),el('span','route-skill',unit.skill));
      head.append(mark,words,el('span','route-arrow',open?'−':'+'));card.append(head);
      if(open){
        const list=el('div','route-lessons');
        if(!active&&!count&&next)list.append(el('p','route-note','Se abre al completar la estación anterior.'));
        unit.lessons.forEach((x,n)=>{
          const playable=!!state.done[x.id]||x===next;
          const row=makeBtn('','route-lesson'+(x===next?' current-lesson':''),()=>openLesson(x,Boolean(state.done[x.id])));
          row.disabled=!playable;row.append(el('span','',state.done[x.id]?'✓':pad(n+1)),el('span','',x.title));list.append(row);
        });card.append(list);
      }route.append(card);
    });
  }
  function review(){
    const box=$('review-list');box.replaceChildren();
    const items=P.review(state);
    if(!items.length){box.append(el('p','route-note','Tu primer reto resuelto aparecerá aquí.'),makeBtn('Ir a mi primer reto','primary',()=>openLesson(now())));return;}
    items.forEach(x=>{const b=makeBtn('','review-row',()=>openLesson(x,true));b.append(el('strong','',x.title),el('span','',state.errors[x.id]?'Volver a practicar':'Estación '+pad(x.ui+1)));box.append(b);});
  }
  function book(){
    const guide=$('symbol-guide');guide.replaceChildren();
    const defs=[['terminal','Inicio y Fin','Los óvalos abren y cierran el recorrido.'],['process','Proceso','Un rectángulo realiza una acción o cambia un valor.'],['io','Entrada y salida','El paralelogramo lee un dato o muestra un resultado.'],['diamond','Decisión y ciclo','El rombo comprueba una pregunta. Sigue la salida Sí o No. Una flecha de regreso permite repetir.'],['sub','Función','Una receta con nombre recibe un dato y puede devolver un resultado.']];
    for(const [symbol,title,why] of defs){const row=el('div','guide-row'),info=el('div');info.append(el('strong','',title),el('p','',why));row.append(B.shape(symbol),info);guide.append(row);}
    $('book-lang').value=state.lang;
    $('known').textContent=state.known.length?'En tu expedición anterior ya practicaste '+state.known.join(', ')+'. Cada estación de esta ruta tiene su propio reto de diagrama.':'';
  }
  function openLesson(item,replay=false){
    if(!item)return;
    l=item;state.current=l.id;state.begun=true;
    if(!state.drafts[l.id]||(replay&&!(state.drafts[l.id].round>0&&state.drafts[l.id].mark!=='ok'))){
      const round=replay?(state.visits[l.id]||0)+1:0;
      state.drafts[l.id]=P.blank(l,round);if(replay)state.visits[l.id]=Math.min(999999,round);
    }
    d=state.drafts[l.id];stop();editingPiece=false;view='diagram';sourceLang=state.lang;
    report=d.mark?P.grade(l,d,state.lang):null;
    common('lesson');persist();
    $('lesson-unit').textContent='ESTACIÓN '+pad(l.ui+1)+' · '+R.units[l.ui].place;
    $('lesson-title').textContent=l.title;$('goal').textContent=l.goal;$('idea').textContent=l.idea;$('ordinal').textContent=(l.li+1)+' / '+R.units[l.ui].lessons.length;
    const rail=$('progress-rail');rail.replaceChildren();for(const item of R.units[l.ui].lessons)rail.append(el('i',state.done[item.id]?'lit':item===l?'now':''));
    $('board-scroll').scrollTop=0;render();if(['code','write','wire'].includes(l.kind))B.reveal(l.at);
    window.scrollTo(0,0);
  }
  function langChanged(lang){
    if(!['java','cpp','python'].includes(lang))return;
    const prev=state.lang;state.lang=lang;sourceLang=lang;
    if(l&&state.scene==='lesson'&&['code','program'].includes(l.kind)&&prev!==lang){
      if(!d.typed[lang]&&d.typed[prev]){try{d.typed[lang]=l.kind==='program'?root.Programa.body(root.Programa.parse(d.typed[prev],prev),lang,P.sample(l,d).en):C.line(C.fromLine(d.typed[prev],prev),lang);}catch{}}
      if(d.mark==='ok'&&!P.grade(l,d,lang).ok){d.mark='';report=null;}
    }
    persist();if(state.scene==='lesson')render();else if(state.scene==='book')book();else home();
  }
  function edited(){d.mark='';report=null;stop();persist();}
  function currentLines(){
    try{return P.material(l,d,state.lang);}catch(e){if(l.kind==='program')return e.partial||['inicio','leer datos','','fin'];const a=[...d.lines];a[l.at]='';return a;}
  }
  const free=()=>l.kind==='build'&&!l.slots;
  const socket=i=>!!l.slots?.includes(i);
  function nodePick(i){
    if(l.kind==='tap'){d.choice=i;submit();return;}
    if(l.kind==='wire'){d.wire=i===l.targets[1];d.selected=i;edited();render();return;}
    if(l.kind==='code'||l.kind==='write'){$('entry').focus();return;}
    d.selected=i;editingPiece=false;persist();render();if(free())$('tray-title').textContent='Reemplazar la pieza seleccionada';
  }
  function drop(op,from,to,drag=false){
    if(d.mark==='ok')return;
    if(free()){
      if(from!==null){const arr=d.lines;const raw=arr.splice(from,1)[0];arr.splice(Math.min(to,arr.length),0,raw);d.selected=-1;}
      else if(drag||d.selected<0){if(d.lines.length>=50)return;d.lines.splice(drag?to:d.lines.length,0,op);d.selected=-1;}
      else{d.lines[d.selected]=op;d.selected=-1;}
    }else{
      if(from!==null)return;
      const closest=l.slots?.reduce((a,b)=>Math.abs(b-to)<Math.abs(a-to)?b:a,l.slots[0]);
      const at=drag?closest:(socket(d.selected)?d.selected:l.slots?.find(i=>!d.lines[i])??l.slots?.[0]);
      if(at===undefined)return;d.lines[at]=op;d.selected=l.slots.find(i=>!d.lines[i])??at;
    }
    editingPiece=false;edited();render();
    if(free()&&d.lines.length)B.reveal(Math.min(d.lines.length-1,drag?to:d.lines.length-1));
  }
  function chosenInput(t){
    const pairs=Object.entries(t.en);
    return pairs.length?pairs.map(([k,v])=>k+' = '+M.fmt(v)).join(' · '):'Sin datos de entrada';
  }
  function inputStrip(){
    const host=$('input-strip');host.replaceChildren();
    const available=l.tests.some(t=>Object.keys(t.en).length);
    if(!available)return;
    if(l.kind==='predict'||l.tests.length===1){
      host.append(el('span','input-caption','Entrada'),el('strong','case-value',chosenInput(P.sample(l,d))));
      return;
    }
    const lab=el('label','input-caption','Entrada');lab.htmlFor='case-pick';
    const holder=el('div','case-picker'),sel=el('select');sel.id='case-pick';
    l.tests.forEach((t,i)=>{const op=el('option','',chosenInput(t));op.value=String(i);sel.append(op);});
    sel.value=String((d.round+d.sample)%l.tests.length);
    sel.onchange=()=>{d.sample=(Number(sel.value)-d.round%l.tests.length+l.tests.length)%l.tests.length;stop();persist();render();};
    holder.append(sel);host.append(lab,holder);
  }
  function diagram(lines){
    const locked=d.mark==='ok';
    const selectable=i=>!locked&&(l.kind==='tap'||free()||socket(i)||(l.kind==='wire'&&l.targets.includes(i))||(['write','code'].includes(l.kind)&&i===l.at));
    B.draw(lines,{editable:selectable,pick:nodePick,grips:!locked&&free(),selected:l.kind==='tap'?d.choice:['write','code'].includes(l.kind)?l.at:d.selected,
      swapped:d.wire===true,unwired:l.kind==='wire'&&d.wire===null});
  }
  function views(lines){
    const diagramView=view==='diagram';
    $('board-scroll').hidden=!diagramView;$('code-pane').hidden=diagramView;
    $('board-title').textContent=diagramView?'Diagrama':'Código del diagrama';$('switch-view').textContent=diagramView?'Ver código':'Ver diagrama';
    if(diagramView){diagram(lines);return;}
    const tabs=$('code-tabs');tabs.replaceChildren();
    const pseudo=makeBtn('Pseudocódigo','',()=>{sourceLang='pseudo';views(currentLines());});pseudo.setAttribute('aria-pressed',String(sourceLang==='pseudo'));tabs.append(pseudo);
    const real=makeBtn(C.langs[state.lang],'',()=>{sourceLang=state.lang;views(currentLines());});real.setAttribute('aria-pressed',String(sourceLang===state.lang));tabs.append(real);
    $('code-body').textContent=C.source(lines,sourceLang,P.sample(l,d).en,d.wire===true);
    $('code-foot').textContent=sourceLang==='pseudo'?'La sangría agrupa las piezas que van juntas.':'Fragmento del programa. La estación proporciona las lecturas y las órdenes de sus máquinas.';
  }
  function writer(label,prefix,text,example,disabled=false){
    $('writer').hidden=false;$('entry-label').textContent=label;$('entry-prefix').textContent=prefix||'';
    const input=$('entry');input.maxLength=l.kind==='program'?2200:180;input.rows=l.kind==='program'?10:2;if(input.value!==text)input.value=text;input.disabled=disabled;$('example').textContent=example;
    const helper=$('typing-tools');helper.replaceChildren();
    if(!disabled&&l.kind==='program'){
      function insert(value){
        input.focus();input.setRangeText(value,input.selectionStart,input.selectionEnd,'end');input.dispatchEvent(new Event('input',{bubbles:true}));
      }
      helper.append(makeBtn('Sangrar','tool-btn',()=>insert('  ')),makeBtn('Nueva línea','tool-btn',()=>{
        const line=input.value.slice(0,input.selectionStart).split('\n').at(-1),indent=line.match(/^ */)[0];
        insert('\n'+indent+(/[:{]$/.test(line.trim())?'  ':''));
      }),makeBtn('[ ]','tool-btn',()=>{insert('[]');input.setSelectionRange(input.selectionStart-1,input.selectionStart-1);}));
    }
  }
  function tray(){
    const locked=d.mark==='ok',pal=$('palette'),tools=$('piece-tools');
    pal.replaceChildren();tools.replaceChildren();tools.hidden=true;$('writer').hidden=true;$('tray-title').textContent='';
    if(l.kind==='predict'){
      $('tray-title').textContent='Tu predicción';for(const ch of l.choices){
        const b=makeBtn(ch,'',()=>{d.choice=ch;submit();});b.disabled=locked;b.setAttribute('aria-pressed',String(d.choice===ch));pal.append(b);
      }
    }else if(l.kind==='fit'||l.kind==='build'){
      if(locked)return;
      $('tray-title').textContent=free()?(d.selected<0?'Añadir al diagrama':'Reemplazar la pieza seleccionada'):'Piezas para completar el diagrama';
      for(const raw of P.palette(l)){
        const b=makeBtn(M.title(M.node(raw)),'piece-chip',()=>drop(raw,null,d.lines.length));b.dataset.op=raw;pal.append(b);
      }
      if(free()&&d.selected>=0){
        tools.hidden=false;const i=d.selected;
        tools.append(makeBtn('Añadir al final','tool-btn',()=>{d.selected=-1;editingPiece=false;persist();render();}));
        for(const [label,delta] of [['↑ Subir',-1],['↓ Bajar',1]]){
          const b=makeBtn(label,'tool-btn',()=>{const raw=d.lines.splice(i,1)[0];d.lines.splice(i+delta,0,raw);d.selected=i+delta;edited();render();B.reveal(i+delta);});b.disabled=i+delta<0||i+delta>=d.lines.length;tools.append(b);
        }
        tools.append(makeBtn('Quitar','tool-btn',()=>{d.lines.splice(i,1);d.selected=-1;editingPiece=false;edited();render();}));
        if(M.node(d.lines[i]).expr){tools.append(makeBtn('Editar expresión','tool-btn',()=>{editingPiece=true;render();$('entry').focus();}));}
        if(editingPiece)writer('Instrucción de esta pieza','',d.lines[i],'Puedes cambiar la variable, el cálculo o la condición.');
      }
    }else if(l.kind==='write'){
      writer('Expresión de la pieza',l.prefix.trim().replace('=','←'),d.entry,'Ejemplo de escritura · '+l.sample,locked);
    }else if(l.kind==='program'){
      writer('Tu programa en '+C.langs[state.lang],'',d.typed[state.lang]||'','Escribe una instrucción por línea. La estación ya proporciona datos.',locked);
      const details=el('details','syntax-example'),summary=el('summary','','Ver un ejemplo que recorre una lista');details.append(summary,el('pre','',root.Programa.body(l.exampleProgram,state.lang,{datos:[3,4]})));pal.append(details);
    }else if(l.kind==='code'){
      writer('Tu línea de '+C.langs[state.lang],'',d.typed[state.lang]||'','Ejemplo de sintaxis · '+C.line(l.example,state.lang),locked);
    }
  }
  function hint(){
    const h=$('hint-area');h.replaceChildren();if(d.mark==='ok'||d.attempts<2)return;
    if(d.hint)h.append(el('p','',l.hint));
    else h.append(makeBtn('✦ Pedir una pista a NIX','hint-btn',()=>{d.hint=true;persist();hint();}));
  }
  function feedback(){
    const box=$('feedback');box.replaceChildren();box.hidden=!d.mark||!report;
    if(!box.hidden){
      const ok=d.mark==='ok',last=ok&&l.li===R.units[l.ui].lessons.length-1;
      box.className=ok?'ok':'miss';
      box.append(el('strong','',ok?(last?'Estación encendida':'Reto resuelto'):'Prueba otra vez'),el('p','',last?R.units[l.ui].reward:report.message));
      if(!ok&&report.bad!==undefined)box.append(el('small','','Entrada de prueba · '+chosenInput(l.tests[report.bad])));
      if(ok&&(last||l.ui===0)){
        const art=el('canvas','result-art');art.width=288;art.height=121;art.setAttribute('role','img');art.setAttribute('aria-label','La estación después de tu programa');box.append(art);
        const sim=M.simulate(currentLines(),P.sample(l,d).en,d.wire===true);paint(art,R.units[l.ui],sim.trace.at(-1),true);
      }
    }
    hint();const action=$('check');
    if(d.mark==='ok'){action.disabled=false;action.textContent=now()?'Continuar →':'Ver mi ruta completa →';}
    else if(l.kind==='tap'||l.kind==='predict'){action.disabled=true;action.textContent=l.kind==='tap'?'Toca una pieza del diagrama':'Elige tu predicción';}
    else{action.disabled=false;action.textContent='Comprobar';}
  }
  function traceUi(scroll=false){
    $('trace-pane').hidden=!trace;
    $('play').textContent=trace?'↺ Desde el inicio':'▷ Paso a paso';
    $('trace-status').textContent=trace&&trace.trace.length?'PASO '+(step+1)+' / '+trace.trace.length:'';
    if(!trace||!trace.trace.length){B.highlight(-1);return;}
    const f=trace.trace[step];B.highlight(f.i,scroll);
    $('trace-note').textContent=f.note;
    const rows=Object.entries(f.mem).map(([k,v])=>k+' = '+M.fmt(v));
    $('memory').textContent=(rows.length?'Memoria · '+rows.join('   '):'Memoria vacía')+'  |  '+(f.out.length?'Salida · '+f.out.map(M.fmt).join(' · '):'Faro '+(f.world.light?'encendido':'apagado')+(f.world.sent?' · señal recibida':''));
    $('prev-step').disabled=step===0;$('next-step').disabled=step>=trace.trace.length-1;
  }
  function render(){const lines=currentLines();inputStrip();views(lines);tray();feedback();traceUi();}
  function preview(auto=false){
    stop();view='diagram';
    const lines=currentLines(),r=l.kind==='wire'&&d.wire===null?{trace:[],error:'Conecta la salida Sí antes de ejecutar el recorrido.'}:M.simulate(lines,P.sample(l,d).en,d.wire===true);
    if(!r.trace.length){views(lines);traceUi();$('trace-pane').hidden=false;$('trace-note').textContent=r.error||'Añade una pieza para empezar.';$('memory').textContent='';$('prev-step').disabled=true;$('next-step').disabled=true;return;}
    trace=r;step=0;views(lines);traceUi(!auto);
    if(r.error)$('trace-status').textContent='Recorrido interrumpido';
    if(auto&&!mutedMotion.matches){
      const advance=()=>{if(!trace||step>=Math.min(11,trace.trace.length-1))return;step++;traceUi(false);timer=setTimeout(advance,340);};
      timer=setTimeout(advance,260);
    }
  }
  function submit(){
    if(d.mark==='ok'){
      const next=now();if(!next){openedUnit=9;go('home');return;}
      if(l.ui!==next.ui||l.id!==R.all[R.all.indexOf(next)-1]?.id){openedUnit=next.ui;go('home');}
      else openLesson(next);return;
    }
    stop();report=P.grade(l,d,state.lang);P.record(state,l,d,report);
    if(!report.ok&&report.bad!==undefined)d.sample=(report.bad-d.round%l.tests.length+l.tests.length)%l.tests.length;
    persist();$('done-total').textContent=done();render();
    if(report.ok){preview(true);$('check').focus({preventScroll:true});}
    else if(l.kind==='tap'||l.kind==='predict')$('feedback').scrollIntoView({block:'nearest'});
  }
  $('entry').oninput=e=>{
    if(l.kind==='write')d.entry=e.target.value;
    else if(['code','program'].includes(l.kind))d.typed[state.lang]=e.target.value;
    else if(editingPiece&&d.selected>=0)d.lines[d.selected]=e.target.value;
    edited();views(currentLines());feedback();traceUi();
  };
  $('switch-view').onclick=()=>{stop();view=view==='diagram'?'code':'diagram';views(currentLines());traceUi();};
  $('play').onclick=()=>preview(false);
  $('prev-step').onclick=()=>{clearTimeout(timer);step=Math.max(0,step-1);traceUi(true);};
  $('next-step').onclick=()=>{clearTimeout(timer);if(trace)step=Math.min(trace.trace.length-1,step+1);traceUi(true);};
  $('close-trace').onclick=()=>{stop();traceUi();};
  $('check').onclick=submit;$('brand').onclick=$('leave').onclick=()=>{openedUnit=now()?.ui??9;go('home');};
  $('home-lang').onchange=e=>langChanged(e.target.value);$('book-lang').onchange=e=>langChanged(e.target.value);
  $('nav').addEventListener('click',e=>{const b=e.target.closest('[data-page]');if(b)go(b.dataset.page);});
  root.BlockDrag.attach({palette:$('palette'),list:$('nodes'),onDrop:({op,from,to})=>drop(op,from,to,true)});
  if('ResizeObserver' in window)new ResizeObserver(B.wires).observe($('board-inner'));else window.addEventListener('resize',B.wires);
  if(!P.save(storage,state))$('save-warning').hidden=false;
  if(state.scene==='lesson')openLesson(find(state.current));else go(state.scene);
  if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).then(r=>r.update()).catch(()=>{});
})(window.Lumina);
