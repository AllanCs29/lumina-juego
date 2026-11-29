/* Flowcharts are short learning checkpoints inside the adventure. */
(function(root){
 'use strict';
 const M=root.FlowModel,Game=root.Game,Academy=root.Academy;
 const $=id=>document.getElementById(id);
 const style=document.createElement('style');
 style.textContent=`
 .learning-route{display:grid;gap:5px;width:100%;text-align:left;font:600 12px/1.5 system-ui;color:#cee8df}
 .learning-route select{min-height:44px;width:100%;background:#12354b;color:#f1fff3;border:1px solid #80b5bc;border-radius:6px;padding:7px;font:700 14px system-ui}
 .learning-route small{font-size:11px;color:#bbd3d2}.learning-route[hidden]{display:none}
 .block-grip{touch-action:none!important;min-width:44px;min-height:44px;cursor:grab}
 .world-code-panel button[data-op],button[data-op],button[data-operation]{touch-action:none}
 .block-dragging{opacity:.5;outline:2px solid #ffdc97}.block-drop-ready{outline:2px dashed #8df3d0;outline-offset:-2px}
 .variable-block{flex-wrap:wrap}.variable-block input{width:85px;min-height:44px;background:#102f44;border:1px solid #85c4c0;color:#effff3;padding:7px;font:700 15px monospace;border-radius:4px}.variable-block code{flex:1;min-width:100px;overflow-wrap:anywhere}.variable-shortcuts{grid-column:1/-1}.variable-shortcuts summary{min-height:32px;font:700 12px/1.5 system-ui;cursor:pointer}.variable-shortcuts button{margin:3px}.variable-blocks,.world-code-list{min-height:80px}
 .flow-access{margin-top:8px;display:flex;gap:8px;flex-wrap:wrap}.flow-access button{min-height:44px;flex:1;padding:8px}
 .flow-modal{z-index:1500!important;padding:8px;overscroll-behavior:contain}
 .flow-panel{width:min(950px,98vw);height:min(790px,96dvh);display:flex;flex-direction:column;min-height:0;overflow:hidden;background:#112b40;color:#f0f8ee;border:3px solid #9cd9d1;border-radius:10px;box-shadow:6px 6px #071b28;font:500 14px/1.45 system-ui}
 .flow-panel[hidden]{display:none}.flow-header{padding:10px 14px 6px;display:flex;justify-content:space-between;gap:10px;background:#183b50}.flow-header h2{font:800 clamp(18px,3vw,24px)/1.15 system-ui;margin:3px 0}.flow-header small{color:#b3edcf;font:700 11px monospace}
 .flow-header button{min-width:44px;min-height:44px;align-self:start}.flow-goal{margin:0;padding:8px 14px;font-size:14px}
 .flow-tabs{display:flex;gap:5px;padding:0 12px 6px}.flow-tabs button{min-height:44px;padding:6px 12px;flex:1}.flow-tabs [aria-selected=true]{border-color:#ffdfa0;color:#ffe8af;background:#2b4c58}
 .flow-body{display:grid;grid-template-columns:minmax(250px,1fr) minmax(250px,1fr);flex:1;overflow:hidden;min-height:0;gap:10px;padding:0 12px}
 .flow-edit,.flow-view{overflow:auto;min-height:0;overscroll-behavior:contain;padding:5px 6px 15px;background:#0b2236;border:1px solid #375b6d;border-radius:6px}
 .flow-edit p{margin:5px 2px}.flow-edit details{background:#1a3e52;padding:8px;margin-bottom:9px}.flow-edit summary{cursor:pointer;font-weight:700;min-height:30px}
 .flow-palette{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:7px 0}.flow-palette button{min-height:44px;font:700 12px/1.3 monospace;padding:8px;text-align:left}
 .flow-list{display:grid;gap:7px;min-height:80px}.flow-node{border:1px solid #527f8b;border-left:4px solid #85b7d6;background:#16394e;padding:8px;border-radius:5px;overflow-wrap:anywhere}
 .flow-node[data-shape=io]{border-left-color:#95e0cc}.flow-node[data-shape=decision]{border-left-color:#efc985}.flow-node label{display:block;margin-top:6px;font-size:12px}.flow-node input,.flow-node select{width:100%;min-height:44px;background:#092133;color:#f3fff4;border:1px solid #84bcb5;border-radius:4px;padding:7px;font:700 14px monospace;box-sizing:border-box}
 .flow-node-head{display:flex;align-items:center;gap:8px}.flow-node-head strong{flex:1;font:700 13px/1.4 monospace}.flow-tools{display:flex;gap:5px;margin-top:5px}.flow-tools button{min-width:44px;min-height:44px}
 .flow-legend{font:500 12px/1.5 system-ui;margin:6px;color:#bed6d7}.flow-chart svg{display:block;width:100%;height:auto}.flow-chart text{font:700 13px ui-monospace,monospace;fill:#f2fbf3}.flow-chart .flow-wire{fill:none;stroke:#92b8c2;stroke-width:2}.flow-chart .flow-label{fill:#ffe1a2;font-size:12px}
 .flow-chart .flow-shape{fill:#1c455a;stroke:#87c1d0;stroke-width:2}.flow-chart .flow-shape.io{fill:#184943;stroke:#a1dcc1}.flow-chart .flow-shape.decision{fill:#4b4335;stroke:#f0ce90}.flow-chart .flow-active .flow-shape{stroke:#fff0ad;stroke-width:4;fill:#3e6470}.flow-chart .flow-active text{fill:#fff8c9}
 .flow-memory{padding:8px;background:#234557;white-space:pre-wrap;font:600 12px/1.5 monospace;border-left:3px solid #e4c58c;margin:5px}.flow-memory[hidden]{display:none}
 .flow-case{display:flex;gap:5px;flex-wrap:wrap;padding:5px}.flow-case button{min-width:44px;min-height:44px;font-size:12px}.flow-case [aria-pressed=true]{outline:2px solid #ffdfa0}
 .flow-footer{background:#183b50;padding:7px 12px;flex-shrink:0}.flow-status{margin:0 0 6px;font-size:13px;min-height:20px}.flow-status[data-ok=true]{color:#acffce}.flow-actions{display:flex;gap:6px;flex-wrap:wrap}.flow-actions button{min-height:44px;flex:1;font:700 13px system-ui;padding:8px}.flow-saved{font-size:11px;color:#bad8d7}
 .flow-panel button:focus-visible,.flow-panel input:focus-visible,.flow-panel select:focus-visible{outline:3px solid #ffe0a0;outline-offset:2px}.flow-panel button:disabled{opacity:.45}
 @media(min-height:570px) and (min-width:730px){.flow-tabs{display:none}}
 @media(max-width:729px),(max-height:569px){.flow-panel{height:98dvh;width:98vw}.flow-header{padding:5px 10px}.flow-goal{padding:5px 10px;font-size:13px}.flow-body{grid-template-columns:1fr;padding:0 8px}.flow-panel[data-tab=edit] .flow-view,.flow-panel[data-tab=view] .flow-edit{display:none}.flow-tabs{padding-bottom:5px}.flow-footer{padding:5px 9px}.flow-actions{flex-wrap:nowrap}.flow-actions button{font-size:12px;padding:5px}.flow-saved{display:none}}
 @media(orientation:portrait) and (max-width:729px){.flow-goal{font-size:13px}.flow-header small{font-size:10px}}
 `;
 document.head.append(style);
 const modal=document.createElement('div');modal.id='flow-modal';modal.className='modal backdrop flow-modal';modal.hidden=true;
 modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','flow-title');
 modal.innerHTML=`<section class="flow-panel" tabindex="-1" data-tab="edit">
  <header class="flow-header"><div><small id="flow-stage"></small><h2 id="flow-title"></h2></div><button type="button" id="flow-close" aria-label="Cerrar y conservar el intento">×</button></header>
  <p id="flow-goal" class="flow-goal"></p>
  <div class="flow-tabs" role="tablist" aria-label="Vistas del diagrama"><button type="button" role="tab" id="flow-tab-edit" aria-controls="flow-edit" aria-selected="true">Bloques</button><button type="button" role="tab" id="flow-tab-view" aria-controls="flow-view" aria-selected="false">Diagrama · preview</button></div>
  <div class="flow-body"><section id="flow-edit" class="flow-edit"><details><summary>¿Cómo se lee un diagrama?</summary><p id="flow-lesson"></p></details><p id="flow-instruction"></p><div id="flow-palette" class="flow-palette"></div><div id="flow-list" class="flow-list" role="list" aria-label="Bloques del diagrama"></div></section>
   <section id="flow-view" class="flow-view"><p class="flow-legend">Óvalo: inicio/fin · Paralelogramo: entrada/salida · Rectángulo: proceso · Rombo: decisión</p><div id="flow-cases" class="flow-case"></div><pre id="flow-memory" class="flow-memory" hidden></pre><div id="flow-chart" class="flow-chart"></div></section></div>
  <footer class="flow-footer"><p id="flow-status" class="flow-status" role="status" aria-live="polite"></p><div class="flow-actions"><button type="button" class="secondary" id="flow-hint">Pista</button><button type="button" class="secondary" id="flow-step">Siguiente paso</button><button type="button" class="primary" id="flow-run">▶ Probar diagrama</button><button type="button" class="primary" id="flow-done" hidden>✓ Volver a la aventura</button></div><small class="flow-saved" id="flow-saved"></small></footer>
 </section>`;
 document.body.append(modal);
 const panel=modal.querySelector('.flow-panel');
 let state=null;
 const text=(id,value)=>{$(id).textContent=value;};
 function status(message,ok=false){text('flow-status',message);$('flow-status').dataset.ok=String(ok);}
 function tab(value){panel.dataset.tab=value;for(const key of ['edit','view'])$('flow-tab-'+key).setAttribute('aria-selected',String(key===value));}
 function save(){
  if(!state?.task)return;
  const g=state.game;g.save.diagramDrafts=g.save.diagramDrafts||{};g.save.diagramDrafts[state.task]=M.sanitize(state.graph);
  const ok=g.persist();text('flow-saved',ok===false?'Este intento sigue abierto, pero el navegador no pudo guardarlo.':'Intento guardado en este dispositivo. Puedes cerrar y continuar después.');
 }
 function changed(){
  state.report=null;state.step=-1;$('flow-done').hidden=true;$('flow-step').disabled=true;$('flow-memory').hidden=true;$('flow-cases').replaceChildren();
  save();draw();status('Diagrama modificado. Prueba el recorrido con datos diferentes.');
 }
 const ns='http://www.w3.org/2000/svg';
 function svgElement(tag,attrs={},content){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(content!==undefined)e.textContent=content;return e;}
 function wrap(label){
  const lines=[];let line='';for(const word of label.split(' ')){if(line.length+word.length>27){lines.push(line);line=word;}else line+=(line?' ':'')+word;}
  if(line)lines.push(line);return lines.slice(0,3);
 }
 function draw(){
  if(!state)return;
  const nodes=state.graph,points=new Map();let row=-1;
  for(let i=0;i<nodes.length;i++){
   const n=nodes[i],previous=nodes[i-1];
   if((previous?.op==='open'&&n.op==='close')||(previous?.lane==='left'&&n.lane==='right')){points.set(n.id,{x:420,y:row*88+45});continue;}
   row++;points.set(n.id,{x:n.lane==='left'||(n.op==='open'&&nodes[i+1]?.op==='close')?140:280,y:row*88+45});
  }
  const svg=svgElement('svg',{viewBox:'0 0 560 '+(row*88+100),role:'img','aria-label':'Diagrama de '+(state.task?M.TASKS[state.task].title:'tu programa')});
  const defs=svgElement('defs'),marker=svgElement('marker',{id:'flow-arrow',markerWidth:7,markerHeight:7,refX:6,refY:3.5,orient:'auto'});
  marker.append(svgElement('path',{d:'M0,0 L7,3.5 L0,7 Z',fill:'#92b8c2'}));defs.append(marker);svg.append(defs);
  for(const n of nodes){
   const from=points.get(n.id);if(!from)continue;
   const decision=(M.OPS[n.op]?.[1]||n.shape)==='decision';
   for(const [key,label] of decision?[['yes','Sí'],['no','No']]:[['next','']]){
    const to=points.get(n[key]);if(!to)continue;
    const bottom=from.y+(decision?33:25),top=to.y-26;
    let path;
    if(decision&&to.y>from.y+105&&to.x===from.x){
     const rail=from.x+205;path=`M${from.x+116},${from.y} H${rail} V${top-9} H${to.x+40} V${top}`;
    }else if(to.y>from.y){const mid=(bottom+top)/2;path=`M${from.x},${bottom} V${mid} H${to.x} V${top}`;}
    else{const rail=key==='no'?535:25;path=`M${from.x+105},${from.y} H${rail} V${to.y-39} H${to.x} V${top}`;}
    svg.append(svgElement('path',{d:path,class:'flow-wire','marker-end':'url(#flow-arrow)'}));
    if(label)svg.append(svgElement('text',{x:to.x+(to.x<from.x?-15:15),y:top-6,'text-anchor':'middle',class:'flow-label'},label));
   }
  }
  const active=state.report?.cases?.[state.case]?.trace?.[state.step]?.id;
  for(const n of nodes){
   const p=points.get(n.id),shape=M.OPS[n.op]?.[1]||n.shape||'process';
   const group=svgElement('g',{'data-flow-id':n.id,class:n.id===active?'flow-active':''});
   const attrs={class:'flow-shape '+shape};
   if(shape==='decision')group.append(svgElement('polygon',{...attrs,points:`${p.x},${p.y-34} ${p.x+116},${p.y} ${p.x},${p.y+34} ${p.x-116},${p.y}`}));
   else if(shape==='io')group.append(svgElement('polygon',{...attrs,points:`${p.x-97},${p.y-25} ${p.x+113},${p.y-25} ${p.x+97},${p.y+25} ${p.x-113},${p.y+25}`}));
   else group.append(svgElement('rect',{...attrs,x:p.x-110,y:p.y-25,width:220,height:50,rx:shape==='terminal'?24:2}));
   const label=n.op==='display'?n.label:M.label(n),lines=wrap(label);
   const t=svgElement('text',{x:p.x,y:p.y-(lines.length-1)*8+4,'text-anchor':'middle'});
   for(const [i,line] of lines.entries())t.append(svgElement('tspan',{x:p.x,dy:i?16:0},line));
   group.append(t);svg.append(group);
  }
  $('flow-chart').replaceChildren(svg);
 }
 function field(row,n,name,label,options=null){
  const labelNode=document.createElement('label');labelNode.textContent=label;
  const input=document.createElement(options?'select':'input');input.dataset.node=n.id;input.dataset.field=name;
  input.setAttribute('aria-label',label+' · '+n.id);
  if(options){for(const [value,title] of options){const o=document.createElement('option');o.value=value;o.textContent=title;input.append(o);}}
  else{input.type='text';input.inputMode='numeric';input.maxLength=12;input.placeholder='Escribe aquí';}
  input.value=n[name]||'';labelNode.append(input);row.append(labelNode);
 }
 function render(){
  const task=state.task?M.TASKS[state.task]:null,build=state.task==='archive';
  text('flow-instruction',state.preview?'Este diagrama se genera a partir de tus instrucciones.':build?'Arrastra o toca un bloque para añadirlo. Escribe sus valores y ordénalo.':state.task==='variables'?'Completa el valor que falta en el cálculo.':'Corrige el operador y las dos salidas del rombo.');
  $('flow-palette').replaceChildren(...(task?.palette||[]).map(op=>{
   const b=document.createElement('button');b.type='button';b.dataset.op=op;b.textContent='+ '+M.OPS[op][0];b.disabled=state.graph.length>=M.MAX_NODES;return b;
  }));
  $('flow-list').replaceChildren(...state.graph.map((n,i)=>{
   const row=document.createElement('div');row.className='flow-node';row.dataset.shape=M.OPS[n.op]?.[1]||n.shape||'process';row.setAttribute('role','listitem');
   const head=document.createElement('div');head.className='flow-node-head';
   if(build&&i>0&&i<state.graph.length-1)head.append(root.BlockDrag.handle(i));
   const title=document.createElement('strong');title.textContent=n.op==='display'?n.label:M.OPS[n.op][0];head.append(title);row.append(head);
   if(state.preview){const value=document.createElement('p');value.textContent=n.op==='display'?n.label:M.label(n);row.append(value);return row;}
   if(state.task==='variables'&&n.id==='calc')field(row,n,'value','Unidades que se suman');
   if(state.task==='metro'&&n.op==='decideSafe'){
    field(row,n,'value','Combinar energía, red y NO alarma',[['AND','Y · se necesitan las tres'],['OR','O · basta una']]);
    const choices=[['','Sin conectar'],...state.graph.filter(v=>v.id!==n.id&&v.op!=='start').map(v=>[v.id,M.label(v)])];
    field(row,n,'yes','Si la respuesta es SÍ, ir a',choices);field(row,n,'no','Si la respuesta es NO, ir a',choices);
   }
   if(build&&['initTotal','addSensor'].includes(n.op))field(row,n,'value',n.op==='initTotal'?'Valor inicial de total':'Índice del sensor (0, 1 o 2)');
   if(build&&i>0&&i<state.graph.length-1){
    const bar=document.createElement('div');bar.className='flow-tools';
    for(const [action,label,disabled] of [['up','↑',i===1],['down','↓',i===state.graph.length-2],['remove','×',false]]){
     const b=document.createElement('button');b.type='button';b.dataset.edit=action;b.dataset.index=String(i);b.textContent=label;b.disabled=disabled;
     b.setAttribute('aria-label',(action==='up'?'Subir':action==='down'?'Bajar':'Eliminar')+' bloque '+(i+1));bar.append(b);
    }
    row.append(bar);
   }
   return row;
  }));
  draw();
 }
 function relink(){for(let i=0;i<state.graph.length;i++)state.graph[i].next=state.graph[i+1]?.id||'';}
 function add(op,to=state.graph.length-1){
  if(state?.task!=='archive'||!M.TASKS.archive.palette.includes(op)||state.graph.length>=M.MAX_NODES)return;
  let i=1;while(state.graph.some(n=>n.id==='block'+i))i++;
  state.graph.splice(Math.max(1,Math.min(to,state.graph.length-1)),0,{id:'block'+i,op,next:'',value:'',yes:'',no:''});relink();changed();render();
 }
 function move(from,to){
  if(state?.task!=='archive'||from<1||from>=state.graph.length-1)return;
  const [n]=state.graph.splice(from,1);state.graph.splice(Math.max(1,Math.min(to,state.graph.length-1)),0,n);relink();changed();render();
 }
 function open({task=null,game,origin,done=null,graph=null,report=null,title='Tu programa',goal=''}){
  if(!modal.hidden)return false;
  state={task,game,origin,done,graph:graph||M.sanitizeDrafts(game.save.diagramDrafts)[task]||M.initial(task),preview:!task,from:document.activeElement,originHidden:origin?.hidden,report,case:0,step:-1,hints:0,attempts:0};
  if(origin)origin.hidden=true;
  game.locked=true;game.input.reset();modal.hidden=false;
  const t=M.TASKS[task];text('flow-stage',t?'CHECKPOINT DE APRENDIZAJE · '+t.stage:'VISTA PREVIA · TU MISMO ALGORITMO');
  text('flow-title',t?.title||title);text('flow-goal',t?.goal||goal||'Sigue las flechas y comprueba qué cambia en la memoria.');
  text('flow-lesson',t?.lesson||'Las flechas indican el orden. Una asignación cambia un valor; una entrada lo lee y una salida lo muestra.');
  text('flow-saved','');$('flow-run').hidden=!task;$('flow-hint').hidden=!task;$('flow-done').hidden=true;
  $('flow-memory').hidden=true;$('flow-cases').replaceChildren();$('flow-step').disabled=!report?.cases?.[0]?.trace?.length;
  $('flow-step').hidden=!task&&!report;
  status(task?'Puedes guardar un intento incompleto. Probar no borra tus bloques.':'Vista del programa actual; el mundo permanece en pausa.');
  if(!task&&report?.cases?.length>1){
   $('flow-cases').replaceChildren(...report.cases.map((r,i)=>{
    const b=document.createElement('button');b.type='button';b.dataset.case=String(i);
    b.textContent='Entrada '+(i+1);b.setAttribute('aria-pressed',String(i===0));return b;
   }));
  }
  if(!task&&report?.cases?.[0]?.error)status(report.cases[0].error);
  tab(task?'edit':'view');render();save();panel.focus();return true;
 }
 function close(){
  if(!state)return;
  const s=state;save();modal.hidden=true;state=null;
  if(s.origin)s.origin.hidden=s.originHidden;
  s.game.locked=!!s.origin&&!s.origin.hidden;s.game.input.reset();
  if(s.from?.isConnected)s.from.focus?.();
 }
 function showStep(){
  const result=state.report?.cases?.[state.case];if(!result)return;
  const frame=result.trace[state.step];if(!frame)return;
  const snapshot=frame.memory||{};
  text('flow-memory','Paso '+(state.step+1)+' / '+result.trace.length+' · '+M.label(state.graph.find(n=>n.id===frame.id))+'\n'+
   Object.entries(snapshot).map(([key,v])=>key+' = '+(typeof v==='boolean'?(v?'VERDADERO':'FALSO'):JSON.stringify(v))).join('\n')+
   (frame.branch?'\nSalida: '+(frame.branch==='yes'?'SÍ':'NO'):'')+(frame.error?'\n'+frame.error:''));
  $('flow-memory').hidden=false;draw();
  $('flow-chart').querySelector('.flow-active')?.scrollIntoView({block:'nearest'});
 }
 function run(){
  if(!state?.task)return;
  const report=M.verify(state.task,state.graph);state.report=report;state.step=-1;state.case=Math.max(0,report.cases.findIndex(r=>!r.correct));state.attempts++;
  $('flow-done').hidden=!report.passed;$('flow-step').hidden=false;$('flow-step').disabled=!report.cases[state.case]?.trace.length;
  const task=M.TASKS[state.task];
  $('flow-cases').replaceChildren(...report.cases.map((r,i)=>{
   const b=document.createElement('button');b.type='button';b.dataset.case=String(i);b.setAttribute('aria-pressed',String(i===state.case));
   b.textContent='Prueba '+(i+1)+' '+(r.correct?'✓':'×');b.title=JSON.stringify(task.cases[i]);return b;
  }));
  const r=report.cases[state.case],env=task.cases[state.case];
  text('flow-memory',r?'Entrada: '+(env.sensors?'sensores = ['+env.sensors.join(', ')+']':env.charge!==undefined?'carga = '+env.charge:'energía = '+env.energy+', red = '+env.network+', alarma = '+env.alarm)+'\nTu salida: '+String(r.value)+' · Meta: '+String(env.target)+(r.error?'\n'+r.error:''):report.error);
  $('flow-memory').hidden=false;tab('view');draw();
  status(report.passed?'✓ Tu diagrama funciona con todas las entradas. Ya puedes continuar.':report.error||'Esta prueba cambió los datos. Sigue el recorrido para encontrar qué bloque debes corregir.'+(state.attempts>=3?' Hay una pista disponible si la necesitas.':''),report.passed);
  state.game.sfx(report.passed?'success':'deny');
 }
 $('flow-close').addEventListener('click',close);
 $('flow-tab-edit').addEventListener('click',()=>tab('edit'));$('flow-tab-view').addEventListener('click',()=>tab('view'));
 $('flow-run').addEventListener('click',run);
 $('flow-step').addEventListener('click',()=>{const trace=state?.report?.cases?.[state.case]?.trace;if(!trace?.length)return;state.step=(state.step+1)%trace.length;tab('view');showStep();});
 $('flow-cases').addEventListener('click',event=>{const b=event.target.closest('[data-case]');if(!b||!state)return;state.case=Number(b.dataset.case);state.step=0;for(const x of $('flow-cases').children)x.setAttribute('aria-pressed',String(x===b));showStep();});
 $('flow-hint').addEventListener('click',()=>{if(!state?.task)return;const hints=M.TASKS[state.task].hints;status('PISTA · '+hints[Math.min(state.hints++,hints.length-1)]);});
 $('flow-done').addEventListener('click',()=>{
  if(!state?.task||!M.verify(state.task,state.graph).passed)return;
  const {game,task,done}=state;game.save.diagramProofs=game.save.diagramProofs||{};game.save.diagramProofs[task]=true;save();close();if(done)done();
 });
 $('flow-palette').addEventListener('click',event=>{const b=event.target.closest('[data-op]');if(b)add(b.dataset.op);});
 $('flow-list').addEventListener('input',event=>{
  if(!state?.task)return;const input=event.target,n=state.graph.find(v=>v.id===input.dataset.node);if(!n)return;
  if(['value','yes','no'].includes(input.dataset.field)){n[input.dataset.field]=input.value;changed();}
 });
 $('flow-list').addEventListener('click',event=>{
  const b=event.target.closest('[data-edit]');if(!b||state?.task!=='archive')return;
  const i=Number(b.dataset.index);if(i<1||i>=state.graph.length-1)return;
  if(b.dataset.edit==='remove'){state.graph.splice(i,1);relink();changed();render();}else move(i,i+(b.dataset.edit==='up'?-1:1));
 });
 root.BlockDrag.attach({palette:$('flow-palette'),list:$('flow-list'),onDrop:({op,from,to})=>from===null?add(op,to):move(from,to)});
 modal.addEventListener('keydown',event=>{
  if(event.key==='Escape'){event.preventDefault();event.stopPropagation();close();}
  if(event.key==='Tab'){
   const all=[...modal.querySelectorAll('button,input,select,summary')].filter(el=>!el.disabled&&el.getClientRects().length);
   const first=all[0],last=all.at(-1);if(!first)return;
   if(event.shiftKey&&(document.activeElement===first||document.activeElement===panel)){event.preventDefault();last.focus();}
   else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  }
 });
 function requestProof(id,game,origin,done){if(game.save.diagramProofs?.[id]){done();return;}open({task:id,game,origin,done});}
 function previewWorld(game,origin,ops,title,index,environments){
  const model=root.LogicLabModel;
  const cases=environments.map(env=>{
   const result=model.runProgram(index,ops,env);return {trace:result.frames||[],error:result.error,correct:result.correct};
  });
  open({game,origin,graph:M.fromOperations(ops,model.OPS),report:{cases},title,goal:'Elige una entrada y sigue las flechas para ver cómo cambia tu programa.'});
 }
 root.FlowLearning={open,close,requestProof,previewWorld};
 $('program-diagram').addEventListener('click',()=>{
  const game=root.game,editor=game.editor;
  if(!editor.opened||editor.tracing)return;
  const result=root.Program.run(editor.id,editor.blocks,true);
  const report={cases:[{trace:result.flowFrames||[],error:result.error}]};
  open({game,origin:editor.el,graph:M.fromRobot(editor.blocks),report,title:'La ruta de NIX',goal:'Sigue tus órdenes. Cada paso muestra la casilla, la batería y los interruptores de NIX.'});
 });
 // Keep the existing station and its physical bridge; the short proof follows practice.
 const actions=$('variable-modal').querySelector('.variable-actions'),access=document.createElement('div');access.className='flow-access';
 access.innerHTML='<button type="button" class="secondary" id="variable-diagram">◇ Ver diagrama</button><button type="button" class="primary" id="variable-checkpoint" hidden>✓ Checkpoint del diagrama</button>';
 actions.before(access);
 $('variable-diagram').addEventListener('click',()=>{const g=root.game,graph=M.fromVariables(g.save.cityProgram);open({game:g,origin:$('variable-modal'),graph,report:{cases:[M.run(graph,{chargeMin:0,chargeMax:9})]},title:'El programa de tu puente'});});
 function canResumeVariable(g){return !!g.save.diagramDrafts?.variables&&root.CityVariables.evaluate(g.save.cityProgram).ok;}
 $('variable-checkpoint').addEventListener('click',()=>{
  const g=root.game;if(!g.save.cityVariableSolved&&!canResumeVariable(g)&&!(g.academy.lastResult?.ok&&g.academy.stepIndex===g.academy.lastResult.steps.length-1))return;
  open({task:'variables',game:g,origin:$('variable-modal'),done:()=>{if(!g.save.cityVariableSolved)g.solveVariable();g.academy.closeVariable();}});
 });
 const oldVariable=Academy.prototype.renderVariable;
 Academy.prototype.renderVariable=function(){
  oldVariable.call(this);const ready=this.lastResult?.ok&&this.stepIndex===this.lastResult.steps.length-1;
  const b=$('variable-checkpoint');const resume=canResumeVariable(this.game);b.hidden=!ready&&!resume&&!this.game.save.cityVariableSolved;
  b.textContent=this.game.save.diagramProofs?.variables?'✓ Diagrama aprendido · repetir':resume?'Continuar mi diagrama':'✓ Checkpoint del diagrama';
  if((ready||resume)&&!this.game.save.cityVariableSolved)text('variable-status','✓ El programa funciona. Completa el checkpoint del diagrama para desplegar el puente.');
  for(const input of $('variable-blocks').querySelectorAll('input'))input.readOnly=this.running;
 };
 $('variable-blocks').addEventListener('input',event=>{
  const input=event.target,index=Number(input.dataset.valueIndex),g=root.game,a=g?.academy;
  if(!a||a.running||input.dataset.valueIndex===undefined||!Number.isInteger(index))return;
  const op=g.save.cityProgram[index];if(!op||typeof op!=='object')return;
  op.value=input.value.slice(0,16);a.stepIndex=0;a.lastResult=root.CityVariables.evaluate(g.save.cityProgram);g.persist();
  input.closest('.variable-block').querySelector('code').textContent=root.CityVariables.describe(op);
  text('variable-value','1');$('variable-fill').style.width='20%';$('variable-fill').classList.remove('overload');text('variable-stage','Inicio · carga = 1');
  text('variable-status',g.lastSaveOk===false?'Valor actualizado. El navegador no pudo guardarlo.':'Valor guardado. Ejecuta para comprobarlo.');
  $('variable-status').dataset.state='pending';$('variable-checkpoint').hidden=!g.save.cityVariableSolved;
  text('variable-output','INICIO\n  carga ← 1\n'+g.save.cityProgram.map(v=>'  '+root.CityVariables.describe(v)).join('\n')+'\n  SI carga = 5 ENTONCES ABRIR puente\nFIN');
 });
 root.BlockDrag.attach({palette:$('variable-modal').querySelector('.variable-palette'),list:$('variable-blocks'),onDrop:({op,from,to})=>{
  const g=root.game,a=g.academy,p=g.save.cityProgram;if(a.running)return;
  if(from===null){if(p.length>=5||!root.CityVariables.OPERATIONS[op]&&!['ADD','SUB','MUL'].includes(op))return;p.splice(Math.min(to,p.length),0,['ADD','SUB','MUL'].includes(op)?{type:op,value:''}:op);}
  else{if(from<0||from>=p.length)return;const [v]=p.splice(from,1);p.splice(Math.max(0,Math.min(to,p.length)),0,v);}
  a.stepIndex=0;g.persist();a.renderVariable();
 }});
 // Read-only previews accompany the existing LAB rather than adding another menu.
 const labPreview=document.createElement('button');labPreview.type='button';labPreview.id='lab-diagram';labPreview.className='secondary';labPreview.textContent='◇ Ver mi diagrama';
 $('lab-language-panel').before(labPreview);
 labPreview.addEventListener('click',()=>{const g=root.game;if(g.logicLab.index>=3)previewWorld(g,$('logic-lab'),g.logicLab.draft,'Tu programa del laboratorio',g.logicLab.index,g.logicLab.index===3?root.LogicLabModel.REFUGE_CASES:root.LogicLabModel.TRANSFER_CASES[g.logicLab.index]);});
 const oldLabRender=root.LogicLab.prototype.render;
 root.LogicLab.prototype.render=function(){oldLabRender.call(this);labPreview.hidden=this.index<3;};
 const oldLabBlocks=root.LogicLab.prototype.drawBlocks;
 root.LogicLab.prototype.drawBlocks=function(){oldLabBlocks.call(this);for(const [i,row] of [...$('lab-blocks').children].entries())row.prepend(root.BlockDrag.handle(i));};
 root.BlockDrag.attach({palette:$('lab-palette'),list:$('lab-blocks'),onDrop:({op,from,to})=>{
  const lab=root.game.logicLab;if(!lab.active||lab.guideOpen)return;
  if(from===null){const task=root.LogicLabModel.TASKS[lab.index];if(lab.draft.length>=14||!task?.options.includes(op))return;lab.draft.splice(Math.max(0,Math.min(to,lab.draft.length)),0,op);}
  else{if(from<0||from>=lab.draft.length)return;const [v]=lab.draft.splice(from,1);lab.draft.splice(Math.max(0,Math.min(to,lab.draft.length)),0,v);}
  lab.storeDraft();lab.drawBlocks();lab.feedback('Orden actualizado y guardado.');
 }});
 const oldMenu=Game.prototype.updateMenuState;
 Game.prototype.updateMenuState=function(){oldMenu.call(this);$('learning-route').hidden=!!this.save.started;$('learning-route-select').value=this.save.learningLanguage||'pseudo';};
 $('learning-route-select').addEventListener('change',event=>{const g=root.game;if(!g||!root.LogicLabModel.LANGUAGE_NAMES[event.target.value])return;g.save.learningLanguage=event.target.value;g.persist();});
})(window.Lumina=window.Lumina||{});
