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
 .flow-legend{font:500 12px/1.5 system-ui;margin:6px;color:#bed6d7}.flow-chart{min-height:0;min-width:0;overflow:auto;overscroll-behavior:contain;scrollbar-width:thin}.flow-chart svg{display:block;width:100%;height:auto;max-width:460px;margin:0 auto}.flow-chart[data-axis=horizontal]{display:flex;align-items:safe center}.flow-chart[data-axis=horizontal] svg{width:max(100%,var(--chart-w));height:var(--chart-h);max-width:none;flex:none}.flow-chart[data-axis=horizontal] text{font-size:11.5px}.flow-chart text{font:700 13px ui-monospace,monospace;fill:#f2fbf3}.flow-chart .flow-wire{fill:none;stroke:#92b8c2;stroke-width:2}.flow-chart .flow-current{stroke:#ffdf93;stroke-width:2.8}.flow-chart .flow-label{fill:#ffe1a2;font-size:12px}
 .flow-chart .flow-shape{fill:#1c455a;stroke:#87c1d0;stroke-width:2}.flow-chart .flow-shape.io{fill:#184943;stroke:#a1dcc1}.flow-chart .flow-shape.decision{fill:#4b4335;stroke:#f0ce90}.flow-chart .flow-active .flow-shape{stroke:#fff0ad;stroke-width:4;fill:#3e6470}.flow-chart .flow-active text{fill:#fff8c9}
 .flow-memory{padding:8px;background:#234557;white-space:pre-wrap;font:600 12px/1.5 monospace;border-left:3px solid #e4c58c;margin:5px}.flow-memory[hidden]{display:none}
 .flow-view{display:flex;flex-direction:column;overflow:hidden}.flow-chart{flex:1}.flow-inspector{flex:none;max-height:46%;overflow:auto;min-width:0}
 .flow-case-label{display:flex;align-items:center;gap:8px;padding:4px 6px;font-size:12px;color:#bbdfd8}.flow-case-label[hidden]{display:none}
 #flow-cases{min-height:44px;max-width:100%;background:#183c50;border:1px solid #81b6b6;border-radius:5px;color:#f0f6e9;padding:6px;font:700 13px system-ui}
 .flow-memory{overflow-wrap:anywhere;text-align:left;margin:4px}.flow-legend{margin:4px}.flow-legend summary{cursor:pointer;color:#bfdbd6}
 .flow-footer{background:#183b50;padding:7px 12px;flex-shrink:0}.flow-status{margin:0 0 6px;font-size:13px;min-height:20px}.flow-status[data-ok=true]{color:#acffce}.flow-actions{display:flex;gap:6px;flex-wrap:wrap}.flow-actions button{min-height:44px;flex:1;font:700 13px system-ui;padding:8px}.flow-saved{font-size:11px;color:#bad8d7}
 .flow-panel button:focus-visible,.flow-panel input:focus-visible,.flow-panel select:focus-visible{outline:3px solid #ffe0a0;outline-offset:2px}.flow-panel button:disabled{opacity:.45}
 @media(min-height:570px) and (min-width:730px){.flow-tabs{display:none}}
 @media(max-width:729px),(max-height:569px){.flow-panel{height:98dvh;width:98vw}.flow-header{padding:5px 10px}.flow-goal{padding:5px 10px;font-size:13px}.flow-body{grid-template-columns:1fr;padding:0 8px}.flow-panel[data-tab=edit] .flow-view,.flow-panel[data-tab=view] .flow-edit{display:none}.flow-tabs{padding-bottom:5px}.flow-footer{padding:5px 9px}.flow-actions{flex-wrap:nowrap}.flow-actions button{font-size:12px;padding:5px}.flow-saved{display:none}}
 @media(orientation:landscape) and (max-height:569px){
  .flow-panel[data-tab=view] .flow-view{display:grid;grid-template-columns:clamp(136px,23vw,200px) minmax(0,1fr);gap:7px;align-items:stretch;padding:4px 6px}
  .flow-inspector{max-height:none;border-right:1px solid #375b6d;padding:0 6px 0 0}.flow-case-label{display:block;padding:2px 3px}#flow-cases{display:block;width:100%;margin-top:2px}
  .flow-inspector .flow-legend{margin:4px 1px}.flow-memory{padding:5px;font-size:12px;margin:5px 0}.flow-chart{align-self:stretch}
 }
 @media(orientation:portrait) and (max-width:729px){.flow-goal{font-size:13px}.flow-header small{font-size:10px}}
 `;
 document.head.append(style);
 const modal=document.createElement('div');modal.id='flow-modal';modal.className='modal backdrop flow-modal';modal.hidden=true;
 modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-labelledby','flow-title');
 modal.innerHTML=`<section class="flow-panel" tabindex="-1" data-tab="edit">
  <header class="flow-header"><div><small id="flow-stage"></small><h2 id="flow-title"></h2></div><button type="button" id="flow-close" aria-label="Cerrar y conservar el intento">×</button></header>
  <p id="flow-goal" class="flow-goal"></p>
  <div class="flow-tabs" role="tablist" aria-label="Vistas del diagrama"><button type="button" role="tab" id="flow-tab-edit" aria-controls="flow-edit" aria-selected="true">Bloques</button><button type="button" role="tab" id="flow-tab-view" aria-controls="flow-view" aria-selected="false">Diagrama</button></div>
  <div class="flow-body"><section id="flow-edit" class="flow-edit"><details><summary>¿Cómo se lee un diagrama?</summary><p id="flow-lesson"></p></details><p id="flow-instruction"></p><div id="flow-palette" class="flow-palette"></div><div id="flow-list" class="flow-list" role="list" aria-label="Bloques del diagrama"></div></section>
   <section id="flow-view" class="flow-view"><div class="flow-inspector"><label id="flow-case-label" class="flow-case-label" hidden>Entrada de prueba<select id="flow-cases" aria-label="Entrada de prueba"></select></label><pre id="flow-memory" class="flow-memory" aria-live="polite" hidden></pre><details class="flow-legend"><summary>Símbolos del diagrama</summary><div>Óvalo · inicio o fin<br>Paralelogramo · entrada o salida<br>Rectángulo · proceso<br>Rombo · decisión</div></details></div><div id="flow-chart" class="flow-chart" tabindex="0" role="region" aria-label="Recorrido del programa"></div></section></div>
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
  state.report=null;state.step=-1;$('flow-done').hidden=true;$('flow-run').hidden=false;$('flow-hint').hidden=false;
  rebuildCasePicker();showCase();
  save();draw();status('Diagrama modificado. Prueba el recorrido con datos diferentes.');
 }
 const ns='http://www.w3.org/2000/svg';
 function svgElement(tag,attrs={},content){const e=document.createElementNS(ns,tag);for(const [k,v] of Object.entries(attrs))e.setAttribute(k,String(v));if(content!==undefined)e.textContent=content;return e;}
 const landscape=window.matchMedia('(orientation: landscape) and (max-height: 569px)');
 function linesFor(label,limit){
  const lines=[];
  let current='';
  for(const word of label.split(/\s+/)){
   if(current&&current.length+word.length+1>limit){lines.push(current);current='';}
   let rest=word;
   while(rest.length>limit){lines.push(rest.slice(0,limit));rest=rest.slice(limit);}
   current+=(current?' ':'')+rest;
  }
  if(current)lines.push(current);
  if(lines.length>3)return [lines[0],lines[1],lines[2].slice(0,limit-1)+'…'];
  return lines;
 }
 function layout(nodes,horizontal){
  const groups=[],points=new Map();
  for(const [i,n] of nodes.entries()){
   const shape=M.OPS[n.op]?.[1]||n.shape||'process',label=M.label(n);
   const lines=linesFor(label,horizontal?(shape==='decision'?14:16):24);
   const longest=Math.max(1,...lines.map(s=>s.length));
   const w=horizontal?(shape==='terminal'?54:shape==='decision'?Math.max(128,longest*9+24):Math.max(82,longest*6.8+(shape==='io'?25:17))):(shape==='decision'?226:212);
   const h=horizontal?(shape==='decision'?66:Math.max(32,lines.length*14+10)):(shape==='decision'?68:Math.max(48,lines.length*16+8));
   const point={id:n.id,shape,label,lines,w,h};
   const previous=nodes[i-1];
   if((previous?.op==='open'&&n.op==='close')||(previous?.lane==='left'&&n.lane==='right'))groups.at(-1).push(point);
   else groups.push([point]);
   points.set(n.id,point);
  }
  const paired=groups.some(group=>group.length===2);
  const loops=nodes.some(n=>n.id.endsWith('test')&&n.op==='display');
  const height=horizontal?(paired?150:loops?128:90):groups.length*88+12;
  let width=horizontal?10:paired?526:312;
  for(const [index,group] of groups.entries()){
   const groupWidth=Math.max(...group.map(p=>p.w));
   for(const [lane,p] of group.entries()){
    p.rank=index;
    if(horizontal){
     p.x=width+groupWidth/2;
     p.y=height/2+(group.length>1?(lane===0?-34:34):0);
    }else{
     p.x=group.length===1?width/2:width*(lane===0?.255:.745);
     p.y=47+index*88;
    }
   }
   if(horizontal)width+=groupWidth+(index===groups.length-1?10:31);
  }
  return {points,width,height,horizontal};
 }
 function edge(from,to,chart){
  const {horizontal,width,height}=chart;
  const next=to.rank===from.rank+1,back=to.rank<=from.rank;
  if(horizontal){
   if(next){
    const x1=from.x+from.w/2-(from.shape==='io'?5:0),x2=to.x-to.w/2+(to.shape==='io'?5:0),mid=(x1+x2)/2;
    return {path:'M'+x1+' '+from.y+' H'+mid+' V'+to.y+' H'+x2,x:mid+2,y:to.y-5};
   }
   const rail=back?height-8:9,side=back?1:-1;
   const x1=from.x,x2=to.x+(from===to?14:0);
   return {path:'M'+x1+' '+(from.y+side*from.h/2)+' V'+rail+' H'+x2+' V'+(to.y+side*to.h/2),x:x1+14,y:rail+(back?-3:11)};
  }
  if(next){
   const y1=from.y+from.h/2,y2=to.y-to.h/2,mid=(y1+y2)/2;
   return {path:'M'+from.x+' '+y1+' V'+mid+' H'+to.x+' V'+y2,x:to.x+(to.x<from.x?-14:14),y:y2-5};
  }
  const side=back?-1:1,rail=back?9:width-9;
  const y2=to.y+(from===to?10:0);
  return {path:'M'+(from.x+side*from.w/2)+' '+from.y+' H'+rail+' V'+y2+' H'+(to.x+side*to.w/2),x:rail-side*12,y:from.y-5};
 }
 function nodeGroup(p,active,horizontal){
  const group=svgElement('g',{'data-flow-id':p.id,class:active?'flow-active':''});
  group.append(svgElement('title',{},p.label));
  const x=p.x,y=p.y,w=p.w/2,h=p.h/2,attrs={class:'flow-shape '+p.shape};
  if(p.shape==='decision')group.append(svgElement('polygon',{...attrs,points:[[x,y-h],[x+w,y],[x,y+h],[x-w,y]].map(pt=>pt.join(',')).join(' ')}));
  else if(p.shape==='io'){
   const inset=horizontal?9:15;
   group.append(svgElement('polygon',{...attrs,points:[[x-w+inset,y-h],[x+w,y-h],[x+w-inset,y+h],[x-w,y+h]].map(pt=>pt.join(',')).join(' ')}));
  }else group.append(svgElement('rect',{...attrs,x:x-w,y:y-h,width:p.w,height:p.h,rx:p.shape==='terminal'?h:3}));
  const spacing=horizontal?13:16;
  const t=svgElement('text',{x,y:y-(p.lines.length-1)*spacing/2+4,'text-anchor':'middle'});
  for(const [i,line] of p.lines.entries())t.append(svgElement('tspan',{x,dy:i?spacing:0},line));
  group.append(t);return group;
 }
 function draw(){
  if(!state)return;
  const chart=layout(state.graph,landscape.matches),box=$('flow-chart');
  const frame=state.report?.cases?.[state.case]?.trace?.[state.step];
  box.dataset.axis=chart.horizontal?'horizontal':'vertical';
  const svg=svgElement('svg',{viewBox:'0 0 '+chart.width+' '+chart.height,role:'img','aria-label':'Diagrama de '+(state.task?M.TASKS[state.task].title:'tu programa')});
  svg.style.setProperty('--chart-w',chart.width+'px');svg.style.setProperty('--chart-h',chart.height+'px');
  const defs=svgElement('defs');
  for(const [id,color] of [['flow-arrow','#92b8c2'],['flow-arrow-active','#ffdf93']]){
   const marker=svgElement('marker',{id,markerWidth:5,markerHeight:5,refX:4.7,refY:2.5,orient:'auto'});
   marker.append(svgElement('path',{d:'M0,0 L5,2.5 L0,5 Z',fill:color}));defs.append(marker);
  }
  svg.append(defs);
  for(const n of state.graph){
   const from=chart.points.get(n.id);
   const links=from.shape==='decision'?['yes','no']:['next'];
   for(const key of links){
    const to=chart.points.get(n[key]);if(!to)continue;
    const wire=edge(from,to,chart);
    const lit=frame?.id===n.id&&!frame.error&&(key==='next'||frame.branch===key);
    svg.append(svgElement('path',{d:wire.path,class:lit?'flow-wire flow-current':'flow-wire','marker-end':lit?'url(#flow-arrow-active)':'url(#flow-arrow)'}));
    if(key!=='next')svg.append(svgElement('text',{x:wire.x,y:wire.y,'text-anchor':'middle',class:'flow-label'},key==='yes'?'Sí':'No'));
   }
  }
  for(const p of chart.points.values())svg.append(nodeGroup(p,p.id===frame?.id,chart.horizontal));
  box.replaceChildren(svg);
 }
 function followStep(){
  const box=$('flow-chart'),node=box.querySelector('.flow-active');
  if(!node||!box.clientWidth)return;
  const visible=box.getBoundingClientRect(),area=node.getBoundingClientRect();
  if(area.left<visible.left+4||area.right>visible.right-4)box.scrollLeft+=area.left-visible.left-(box.clientWidth-area.width)/2;
  if(area.top<visible.top+4||area.bottom>visible.bottom-4)box.scrollTop+=area.top-visible.top-(box.clientHeight-area.height)/2;
 }
 landscape.addEventListener('change',()=>{if(state){draw();followStep();}});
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
  $('flow-step').hidden=!task&&!report;
  status(task?'Tu borrador se guarda al editar.':'Sigue las flechas de tu programa.');
  if(!task&&report?.cases?.[0]?.error)status(report.cases[0].error);
  rebuildCasePicker();showCase();tab(task?'edit':'view');render();
  $('flow-chart').scrollLeft=0;$('flow-chart').scrollTop=0;
  save();panel.focus();return true;
 }
 function close(){
  if(!state)return;
  const s=state;save();modal.hidden=true;state=null;
  if(s.origin)s.origin.hidden=s.originHidden;
  s.game.locked=!!s.origin&&!s.origin.hidden;s.game.input.reset();
  if(s.from?.isConnected)s.from.focus?.();
 }
 function printValue(value){
  if(value==null)return 'sin salida';
  if(typeof value==='boolean')return value?'VERDADERO':'FALSO';
  if(Array.isArray(value))return '['+value.map(printValue).join(', ')+']';
  return String(value);
 }
 const names={charge:'carga',initialCharge:'carga',energy:'energía',network:'red',alarm:'alarma',sensors:'sensores',energia:'energía'};
 function rebuildCasePicker(){
  const cases=state.report?.cases||[],picker=$('flow-cases');
  picker.replaceChildren(...cases.map((result,i)=>{
   const option=document.createElement('option');
   option.value=String(i);
   option.textContent=(i+1)+' de '+cases.length+(state.task?(result.correct?' · acierto':' · revisar'):'');
   return option;
  }));
  picker.value=String(state.case);$('flow-case-label').hidden=cases.length<2;
 }
 function showCase(){
  const r=state.report?.cases?.[state.case];
  const env=state.task?M.TASKS[state.task].cases[state.case]:r?.env;
  const lines=Object.entries(env||{}).filter(([key])=>key!=='target').map(([key,v])=>(names[key]||key)+' = '+printValue(v));
  if(lines.length)lines.unshift('Entrada');
  const target=env?.target??r?.target;
  if(target!==undefined&&r&&'value' in r)lines.push('Tu salida = '+printValue(r.value),'Meta = '+printValue(target));
  if(r?.error)lines.push(r.error);
  text('flow-memory',lines.join('\n'));$('flow-memory').hidden=!lines.length;
  $('flow-step').textContent='Siguiente paso';
  $('flow-step').disabled=!r?.trace?.length;
 }
 function showStep(){
  const result=state.report?.cases?.[state.case],frame=result?.trace?.[state.step];
  if(!frame)return;
  const before=frame.before||result.trace[state.step-1]?.memory||{},after=frame.memory||{};
  const caption=M.label(state.graph.find(n=>n.id===frame.id));
  const lines=['Paso '+(state.step+1)+' de '+result.trace.length,caption];
  for(const [key,value] of Object.entries(after)){
   const old=printValue(before[key]),current=printValue(value),name=names[key]||key;
   lines.push(Object.hasOwn(before,key)&&old!==current?name+': '+old+' → '+current:name+' = '+current);
  }
  if(frame.branch)lines.push('Rama '+(frame.branch==='yes'?'Sí':'No'));
  if(frame.error)lines.push(frame.error);
  text('flow-memory',lines.join('\n'));$('flow-memory').hidden=false;
  $('flow-step').textContent=state.step===result.trace.length-1?'Volver al inicio':'Siguiente paso';
  draw();followStep();
 }
 function run(){
  if(!state?.task)return;
  const report=M.verify(state.task,state.graph);
  state.report=report;state.step=-1;state.case=Math.max(0,report.cases.findIndex(r=>!r.correct));state.attempts++;
  $('flow-done').hidden=!report.passed;$('flow-run').hidden=report.passed;$('flow-hint').hidden=report.passed;$('flow-step').hidden=false;
  rebuildCasePicker();showCase();tab('view');draw();
  if(report.passed)status('✓ Tu diagrama resolvió las '+report.cases.length+' entradas.',true);
  else status(report.error||(state.attempts>=3?'Sigue el recorrido de la entrada que falló. Puedes pedir una pista.':'Sigue el recorrido de la entrada que falló y compara tu salida con la meta.'));
  state.game.sfx(report.passed?'success':'deny');
 }
 $('flow-close').addEventListener('click',close);
 $('flow-tab-edit').addEventListener('click',()=>tab('edit'));$('flow-tab-view').addEventListener('click',()=>tab('view'));
 $('flow-run').addEventListener('click',run);
 $('flow-step').addEventListener('click',()=>{const trace=state?.report?.cases?.[state.case]?.trace;if(!trace?.length)return;state.step=(state.step+1)%trace.length;tab('view');showStep();});
 $('flow-cases').addEventListener('change',()=>{
  if(!state)return;
  state.case=Number($('flow-cases').value);state.step=-1;showCase();draw();
  $('flow-chart').scrollLeft=0;$('flow-chart').scrollTop=0;
 });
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
   const result=model.runProgram(index,ops,env);return {env,value:result.value,trace:result.frames||[],error:result.error,correct:result.correct};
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
