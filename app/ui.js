import {show,run,languages,signature} from './engine.js?v=1.2.0';
import {portrait} from './art.js?v=1.2.0';
import {describeInput,display} from './play.js?v=1.2.0';
export function el(tag,cls='',text){
  const n=document.createElement(tag);if(cls)n.className=cls;
  if(text!==undefined)n.textContent=text;
  return n;
}
export function btn(text,cls,action,identifier){
  const b=el('button',cls,text);b.type='button';if(identifier)b.dataset.action=identifier;
  if(action)b.addEventListener('click',action);
  return b;
}
export function icon(name){
  const paths={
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
  const dialog=el('dialog','sheet'),head=el('div','sheet-head'),body=el('div','sheet-body');
  const heading=el('h2','',title);heading.id='modal-title-'+document.querySelectorAll('dialog').length;dialog.setAttribute('aria-labelledby',heading.id);
  const close=action('','icon-only','x',()=>dialog.close(),'close');close.setAttribute('aria-label','Cerrar');
  head.append(heading,close);dialog.append(head,body);document.body.append(dialog);
  dialog.addEventListener('close',()=>dialog.remove());dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
  dialog.showModal();return {dialog,body};
}
export function flowLabel(label,kind='process'){
  const node=el('div','flow-shape '+kind);node.append(el('span','',label));return node;
}
export function explainProgram(source,lang,cases=[[{},[]]],fn=false,index=0){
  const {body}=modal('Paso a paso');let i=0,selected=index;
  function draw(){
    body.replaceChildren();
    const input=cases[selected]?.[0]||{},report=run(source,lang,input,fn),trace=report.trace;
    if(cases.length>1){
      const sel=el('select','case-select');sel.setAttribute('aria-label','Cambiar datos de entrada');
      cases.forEach(([vars],idx)=>{const option=el('option','',describeInput(vars,lang));option.value=idx;sel.append(option);});
      sel.value=selected;sel.onchange=()=>{selected=Number(sel.value);i=0;draw();};body.append(sel);
    }
    if(!trace.length){body.append(el('p','note',report.error||'Completa el programa para ver el recorrido.'));return;}
    const step=trace[i],tree=el('div','flow-strip');
    tree.append(flowLabel(i?'Paso '+i:'Inicio','terminal'),el('span','flow-down','↓'));
    const kind=step.op==='if'||step.op==='while'?'diamond':step.op==='read'||step.op==='print'||step.op==='return'?'io':'process';
    tree.append(flowLabel(step.raw.replace(/^SI\s+(.+)\s+ENTONCES$/i,'¿$1?'),kind),el('span','flow-down','↓'),flowLabel(step.detail,'terminal'));
    body.append(el('p','eyebrow','Línea '+step.line+' · Paso '+(i+1)+' de '+trace.length),tree);
    const mem=describeInput(step.vars,lang);
    body.append(el('div','memory',mem||'Memoria vacía'),el('p','trace-output',step.op==='return'?'Devuelve · '+show(report.value,lang):'Pantalla · '+(step.out.length?display(step.out,lang):'…')));
    if(report.error&&i===trace.length-1)body.append(el('p','error',report.error));
    const controls=el('div','two-buttons');
    const prev=action('Atrás','secondary','back',()=>{i--;draw();},'trace-back');prev.disabled=i===0;
    const next=primary(i===trace.length-1?'Repetir':'Siguiente',()=>{i=(i+1)%trace.length;draw();},'trace-next');
    controls.append(prev,next);body.append(controls);
    const details=el('details','pseudo');details.append(el('summary','','Ver el recorrido en pseudocódigo'));
    const list=el('ol');
    for(const t of trace){
      const text=t.op==='print'?'Mostrar '+show(t.out.at(-1),lang):t.op==='if'||t.op==='while'?'Evaluar '+t.raw.replace(/^(?:if|while|SI)\s*/i,'').replace(/[:{]$|\s+ENTONCES$/i,'')+' → '+t.detail:t.detail;
      list.append(el('li','',text));
    }
    details.append(list);body.append(details);
  }
  draw();
}
export function codeTools(input,lang){
  const line=el('div','key-row');
  const insert=(text)=>{
    input.focus();
    input.setRangeText(text,input.selectionStart,input.selectionEnd,'end');
    input.dispatchEvent(new Event('input',{bubbles:true}));
  };
  const keys=lang==='pseudo'?[['MOSTRAR','MOSTRAR '],['""','""'],['↵','\n'],['>=','>='],['+','+']]:[['⇥','  '],['↵','\n'],['""','""'],['( )','()'],['[ ]','[]'],[lang==='py'?':':';',lang==='py'?':':';'],['=','=']];
  if(lang==='pseudo')line.classList.add('pseudo-keys');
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
