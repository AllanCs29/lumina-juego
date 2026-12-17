import {show,run,languages,signature} from './engine.js?v=1.7.0';
import {portrait,reducedMotion} from './art.js?v=1.7.0';
import {describeInput,display} from './play.js?v=1.7.0';
import {pages,queueFit,fitScreen} from '../cuaderno/encuadre.mjs?v=1.7.0';
export function el(tag,cls='',text){
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
// The lesson advances immediately. Only the outgoing paper is a visual copy.
export function turnPage(advance){
  const app=document.getElementById('app'),old=app.querySelector('.screen');
  if(!old||reducedMotion()){advance();return;}
  app.querySelector('.leaf-window')?.remove();
  const leaf=old.cloneNode(true);
  const canvases=old.querySelectorAll('canvas');
  leaf.querySelectorAll('canvas').forEach((copy,i)=>{
    if(copy.width && copy.height)copy.getContext('2d').drawImage(canvases[i],0,0);
  });
  for(const node of leaf.querySelectorAll('[id],[name],[data-action]')){
    node.removeAttribute('id');node.removeAttribute('name');node.removeAttribute('data-action');
  }
  leaf.classList.remove('arrive');
  leaf.classList.add('turn-leaf');
  const grade=app.dataset.fit;
  advance();
  const next=app.querySelector('.screen');
  next.classList.remove('arrive');
  const bounds=next.getBoundingClientRect(),frame=app.getBoundingClientRect();
  const cover=el('div','leaf-window');
  cover.inert=true;cover.setAttribute('aria-hidden','true');cover.dataset.fit=grade;
  Object.assign(cover.style,{left:(bounds.left-frame.left)+'px',top:(bounds.top-frame.top)+'px',
    width:bounds.width+'px',height:bounds.height+'px'});
  cover.append(leaf);app.append(cover);
  const remove=()=>cover.remove();
  leaf.addEventListener('animationend',event=>{if(event.target===leaf && event.animationName==='turn-leaf')remove();});
  // Also clear the copy if motion is switched off mid-turn.
  setTimeout(remove,540);
}
export function btn(text,cls,action,identifier){
  const b=el('button',cls,text);b.type='button';if(identifier)b.dataset.action=identifier;
  if(action)b.addEventListener('click',action);
  return b;
}
export function icon(name){
  const paths={
    home:'M2 11L12 3l10 8 M5 10v10h5v-6h4v6h5V10',
    bridge:'M2 18h20 M4 5v15 M20 5v15 M4 6Q12 19 20 6 M9 11v7 M15 11v7',
    target:'M21 12a9 9 0 1 1 0-.1 M17 12a5 5 0 1 1 0-.1 M12 12h.01',
    beacon:'M6 21l3-11h6l3 11H6z M8 10V6l4-4 4 4v4z M7 6h10 M2 7l3 1 M22 7l-3 1 M8 16l8-2',
    pause:'M8 5v14 M16 5v14',
    sound:'M3 9h4l5-4v14l-5-4H3z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13',
    mute:'M3 9h4l5-4v14l-5-4H3z M16 9l5 6 M21 9l-5 6',
    route:'M4 19l5-2 6 2 5-2V5l-5 2-6-2-5 2z M9 5v12 M15 7v12',
    arrow:'M4 12h15 M13 5l7 7-7 7',back:'M20 12H5m6-7-7 7 7 7',
    down:'M6 9l6 6 6-6',check:'M4 12l5 5L20 6',x:'M6 6l12 12 M18 6L6 18',
    practice:'M4 11a8 8 0 1 1 2 7 M4 4v7h7',book:'M5 4h14v16H5z M9 4v16 M12 9h4 M12 13h3',
    lab:'M3 6h18v13H3z M7 6V3h10v3 M3 11h18 M10 11v3h4v-3',
    play:'M7 4l13 8-13 8z',undo:'M4 10l5-5 M4 10l5 5 M4 10h10a6 6 0 0 1 6 6v2',
    gear:'M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M19 5l-2 2 M7 17l-2 2 M12 5a7 7 0 1 0 .01 0 M12 9a3 3 0 1 0 .01 0',
    lock:'M6 10h12v10H6z M8 10V7a4 4 0 1 1 8 0v3 M12 14v2',
    code:'M7 6l-5 6 5 6 M17 6l5 6-5 6 M14 3l-4 18',
    bolt:'M14 2L4 14h7l-1 8 10-12h-7z',
    spark:'M12 2l2.5 7.5L22 12l-7.5 2.5L12 22l-2.5-7.5L2 12l7.5-2.5z',
    idea:'M9 18h6 M10 21h4 M9 15C8 12 5 12 5 8a7 7 0 0 1 14 0c0 4-3 4-4 7',
    save:'M12 3v12 M7 10l5 5 5-5 M4 15v5h16v-5',
    trace:'M10 4h4v4h-4z M3 16h5v4H3z M16 16h5v4h-5z M12 8v4H5.5v4 M12 12h6.5v4',
    eye:'M2 12q10-15 20 0-10 15-20 0 M12 9a3 3 0 1 0 .01 0',
    flag:'M5 21V3 M5 4c5-4 8 4 14 0v10c-6 4-9-4-14 0'
  };
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
  svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');svg.setAttribute('class','ico');
  const path=document.createElementNS(svg.namespaceURI,'path');path.setAttribute('d',paths[name]||paths.spark);
  svg.append(path);return svg;
}
export function action(text,cls,type,handler,id){
  const b=btn(text,cls,handler,id);b.prepend(icon(type));return b;
}
export function primary(text,handler,id='continue'){
  const b=btn(text,'primary',handler,id);b.append(icon('arrow'));return b;
}
export function progress(label, step, total, completed) {
  const bar=el('div','lesson-bar');
  const meter=el('progress','meter');
  meter.max=total;
  meter.value=completed;
  meter.setAttribute('aria-label','Retos completados');
  bar.append(el('strong','eyebrow',label),meter,el('span','ordinal',step+' / '+total));
  return bar;
}
export function avatar(face='ok'){
  const c=el('canvas','milo');c.setAttribute('aria-hidden','true');portrait(c,face);return c;
}
export function picker(lang,change){
  const wrap=el('label','lang'),s=el('select');s.setAttribute('aria-label','Lenguaje del curso');s.id='language';
  for(const [id,title] of Object.entries(languages)){const option=el('option','',title);option.value=id;s.append(option);}
  s.value=lang;s.onchange=()=>change(s.value);
  wrap.append(s,icon('down'));return wrap;
}
export function highlight(source){
  const code=el('code','syntax');
  for(const item of source.split(/("(?:[^"\\]|\\.)*"|\b(?:LEER|MOSTRAR|GUARDAR|EN|SI|SINO|ENTONCES|FIN|print|return|if|else|while|int|String|double|def|static|True|False|true|false|cout|endl|len|System|out|println|and|or|not|void|class|public|using|namespace)\b|\b\d+(?:\.\d+)?\b|§)/g)){
    if(!item)continue;
    if(item==='§'){code.append(el('span','hole','…'));continue;}
    let css='';
    if(item[0]==='"')css='str';else if(/^\d/.test(item))css='num';else if(/^[a-zA-Z]+$/.test(item)&&/^(LEER|MOSTRAR|GUARDAR|EN|SI|SINO|ENTONCES|FIN|print|return|if|else|while|int|String|double|def|static|True|False|true|false|cout|endl|len|System|out|println|and|or|not|void|class|public|using|namespace)$/.test(item))css='keyword';
    code.append(el('span',css,item));
  }
  return code;
}
export function modal(title){
  const dialog=el('dialog','sheet'),head=el('div','sheet-head');
  const heading=el('h2','',title);heading.id='modal-title-'+document.querySelectorAll('dialog').length;dialog.setAttribute('aria-labelledby',heading.id);
  const close=action('','icon-only','x',()=>dialog.close(),'close');close.setAttribute('aria-label','Cerrar');
  head.append(heading,close);dialog.append(head);
  const body=pages(dialog,'sheet-body');
  document.body.append(dialog);
  const updates=new MutationObserver(queueFit);
  updates.observe(body,{childList:true,subtree:true});
  dialog.addEventListener('close',()=>{updates.disconnect();dialog.remove();queueFit();});
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const box=dialog.getBoundingClientRect();
    if(e.clientX<box.left||e.clientX>box.right||e.clientY<box.top||e.clientY>box.bottom)dialog.close();
  });
  dialog.showModal();
  return {dialog,body};
}
export function flowLabel(label,kind='process'){
  const node=el('div','flow-shape '+kind);node.append(el('span','',label));return node;
}
export function playback(dialog,draw){
  let i=0,timer=null;
  const stop=()=>{clearInterval(timer);timer=null;};
  const go=index=>{stop();i=index;draw(i);};
  dialog.addEventListener('close',stop);
  function controls(count){
    const buttons=el('div','trace-buttons');
    const prev=action('','secondary','back',()=>go(i-1),'trace-back');
    prev.disabled=i===0;prev.setAttribute('aria-label','Paso anterior');
    const next=action('','secondary',i===count-1?'practice':'arrow',()=>go((i+1)%count),'trace-next');
    next.setAttribute('aria-label',i===count-1?'Volver al inicio':'Paso siguiente');
    const play=action(timer?'Pausar':'Reproducir','primary',timer?'pause':'play',()=>{
      if(timer)stop();
      else {
        if(i===count-1)i=0;
        timer=setInterval(()=>{
          if(!dialog.open||document.hidden)stop();
          else if(++i===count-1)stop();
          draw(i);
        },1150);
      }
      draw(i);
    },'trace-play');
    buttons.append(prev,play,next);
    return buttons;
  }
  return {go,controls};
}
export function explainProgram(source,lang,cases=[[{},[]]],fn=false,index=0){
  const {dialog,body}=modal('Paso a paso');
  const player=playback(dialog,draw);
  let selected=index;
  let report=run(source,lang,cases[selected]?.[0]||{},fn);
  function draw(i){
    body.replaceChildren();
    const {trace}=report;
    if(cases.length>1){
      const sel=el('select','case-select');sel.setAttribute('aria-label','Cambiar datos de entrada');
      cases.forEach(([vars],idx)=>{const option=el('option','',describeInput(vars,lang));option.value=idx;sel.append(option);});
      sel.value=selected;sel.onchange=()=>{
        selected=Number(sel.value);
        report=run(source,lang,cases[selected][0],fn);
        player.go(0);
      };body.append(sel);
    }
    if(!trace.length){body.append(el('p','note',report.error||'Completa el programa para ver el recorrido.'));return;}
    const step=trace[i],tree=el('div','flow-strip execution');
    tree.append(flowLabel(i?'Paso '+i:'Inicio','terminal'),el('span','flow-down','↓'));
    const kind=step.op==='if'||step.op==='while'?'diamond':step.op==='read'||step.op==='print'||step.op==='return'?'io':'process';
    tree.append(flowLabel(step.raw.replace(/^SI\s+(.+)\s+ENTONCES$/i,'¿$1?'),kind),el('span','flow-down','↓'),flowLabel(step.detail,'terminal'));
    body.append(el('p','eyebrow','Línea '+step.line+' · Paso '+(i+1)+' de '+trace.length),tree);
    const mem=describeInput(step.vars,lang);
    body.append(el('div','memory',mem||'Memoria vacía'),el('p','trace-output',step.op==='return'?'Devuelve · '+show(report.value,lang):'Pantalla · '+(step.out.length?display(step.out,lang):'…')));
    if(report.error&&i===trace.length-1)body.append(el('p','error',report.error));
    if(trace.length>1)body.append(player.controls(trace.length));
    body.append(action('Ver pseudocódigo','text-button','book',()=>{
      player.go(i);
      const {body:steps}=modal('Recorrido en pseudocódigo');
      trace.forEach((t,n)=>{
        const text=t.op==='print'?'Mostrar '+show(t.out.at(-1),lang):t.op==='if'||t.op==='while'?'Evaluar '+t.raw.replace(/^(?:if|while|SI)\s*/i,'').replace(/[:{]$|\s+ENTONCES$/i,'')+' → '+t.detail:t.detail;
        steps.append(el('div','memory',(n+1)+'. '+text));
      });
    }));
    fitScreen(tree);
  }
  player.go(0);
}
export function codeTools(input,lang,messageOnly=false){
  const line=el('div','key-row');
  const insert=(text)=>{
    input.focus();
    input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  const keys=messageOnly?[['MOSTRAR','MOSTRAR '],['Añadir comillas','""']]:lang==='pseudo'?[['MOSTRAR','MOSTRAR '],['""','""'],['↵','\n'],['>=','>='],['+','+']]:[['⇥','  '],['↵','\n'],['""','""'],['( )','()'],['[ ]','[]'],[lang==='py'?':':';',lang==='py'?':':';'],['=','=']];
  if(lang==='pseudo')line.classList.add('pseudo-keys');
  if(messageOnly)line.classList.add('message-keys');
  for(const [text,value] of keys){
    const key=btn(text,'key',()=>{
      if(value==='\n'){
        const current=input.value.slice(0,input.selectionStart).split('\n').at(-1);
        insert('\n'+current.match(/^ */)[0]+(/[:{]$/.test(current.trim())?'  ':''));
      }else{
        insert(value);
        if(['""','()','[]'].includes(value))input.setSelectionRange(input.selectionStart-1,input.selectionStart-1);
      }
    });
    if(text==='⇥')key.setAttribute('aria-label','Sangrar dos espacios');
    if(text==='↵')key.setAttribute('aria-label','Nueva línea');
    line.append(key);
  }
  return line;
}
export function inputBox(text,lines,change,label='Tu código'){
  const area=el('textarea','editor');area.spellcheck=false;area.setAttribute('autocomplete','off');area.setAttribute('autocapitalize','off');area.setAttribute('autocorrect','off');area.setAttribute('aria-label',label);area.rows=lines;area.maxLength=3200;area.value=text;
  area.addEventListener('input',()=>{
    const value=area.value.replace(/[“”]/g,'"').replace(/[‘’]/g,"'").replace(/\u00a0/g,' ');
    if(value!==area.value){
      const {selectionStart,selectionEnd}=area;area.value=value;area.setSelectionRange(selectionStart,selectionEnd);
    }
    change(value);
  });
  area.addEventListener('keydown',e=>{
    if(e.key==='Tab'&&!e.shiftKey){e.preventDefault();area.setRangeText('  ',area.selectionStart,area.selectionEnd,'end');area.dispatchEvent(new Event('input'));}
  });
  return area;
}
export function functionHeader(q){
  return q.fn?signature(q.fn,q.cases[0][0],q.lang):'';
}
