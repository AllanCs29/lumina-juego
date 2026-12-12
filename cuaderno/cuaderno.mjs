import {answerText, bridgeLoads, bridgeRule, checks, fresh, gate, harborTest, hours, languages, operators, period, restore} from './logica.mjs';
import {button, complete, esc, flow, harbor, harborLedger, hints, lessonCode, levelMap, prediction, repair, settings} from './hojas.mjs?v=2';
import {fitScreen, resetPart} from './encuadre.mjs?v=2';

const storageKey = 'lumina-cuaderno-norte-v1';
const byId = id=>document.getElementById(id);
const leaf = byId('leaf');
const scene = byId('scene');
const drawer = byId('drawer');
const help = byId('open-help');
let state = fresh();
let storageReady = true;
let timer = null;
let repairProgress = null;

try {state = restore(JSON.parse(localStorage.getItem(storageKey)));} catch { /* Open a new notebook if storage is unavailable. */ }
function save() {
  try {localStorage.setItem(storageKey,JSON.stringify(state));storageReady=true;} catch {storageReady=false;}
}
function win(page) {state.unlocked=Math.max(state.unlocked,page+1);}
function miss() {state.mistakes[state.page]=Math.min(1000,state.mistakes[state.page]+1);}
function tell(text) {byId('announce').textContent=text;}
function updateLight() {
  scene.dataset.time=state.time==='auto'?period(new Date().getHours()):state.time;
}
function displayScene(on) {
  const dock=state.page>=3;
  scene.classList.toggle('dock',dock);
  scene.classList.toggle('active',Boolean(on));
  scene.setAttribute('aria-label',dock?(on?'El faro del muelle está encendido.':'El faro del muelle está apagado.'):(on?'Puente abajo. Semáforo verde.':'Puente levantado. Semáforo rojo.'));
  updateLight();
}
function initialScene() {
  const {page,prediction:p,repair:r,flow:d,harbor:h}=state;
  if(page===4) return true;
  if(page===3) {
    if(!h.report) return false;
    const result=harborTest(h.draft);
    return result.ok||result.mismatch?.actual==='down';
  }
  if(page===2) return d.report && (gate(bridgeRule,d.trace)==='down'?d.yes:d.no)==='down';
  if(page===1) {
    if(repairProgress!==null) return gate('carga '+r.op+' 2',bridgeLoads[Math.max(0,repairProgress-1)])==='down';
    if(r.report) {
      const rows=checks('carga '+r.op+' 2',bridgeLoads,n=>n>=2);
      return (rows.find(row=>!row.pass)??rows.at(-1)).actual==='down';
    }
    return r.last!==null && gate('carga > 2',r.last)==='down';
  }
  return p.pick && gate(bridgeRule,p.load)==='down';
}
function restoreButton(container, previous) {
  if(!previous?.dataset.action) return;
  const replacement=[...container.querySelectorAll('button[data-action]')].find(el=>el.dataset.action===previous.dataset.action && el.dataset.value===previous.dataset.value && !el.disabled);
  replacement?.focus({preventScroll:true});
}
function render({focus=false,announce=false}={}) {
  const templates=[prediction,repair,flow,harbor,complete];
  const page=templates[state.page](state,repairProgress);
  const oldKey=leaf.dataset.page;
  const prev=leaf.contains(document.activeElement)?document.activeElement:null;
  if(page.key!==oldKey) resetPart();
  leaf.dataset.page=page.key;
  byId('task-title').textContent=page.title;
  byId('exercise').innerHTML=page.body;
  byId('response').innerHTML=page.actions;
  byId('counter').textContent=state.page<4?'Hoja '+(state.page+1)+' de 4':'Parte firmado';
  const offer=state.page<4 && state.unlocked<=state.page && state.mistakes[state.page]>=2;
  help.textContent=offer?'Pedir una pista':'Ayuda';
  help.classList.toggle('offered',offer);
  displayScene(initialScene());
  fitScreen();
  if(focus || (prev && oldKey!==page.key)) byId('task-title').focus({preventScroll:true});
  else if(prev) restoreButton(leaf,prev);
  if(announce) {
    const feedback=leaf.querySelector('[data-feedback]');
    if(feedback) tell([...feedback.children].map(el=>el.textContent).join(' '));
  }
}
function go(page) {
  if(!Number.isInteger(page)||page<0||page>state.unlocked) return;
  if(timer!==null) clearTimeout(timer);
  timer=null;repairProgress=null;
  state.page=page;
  if(drawer.open) drawer.close();
  resetPart();tell('');save();render({focus:true});
}
function showDialog(mode, step=0) {
  const previous=drawer.open?drawer.dataset.mode:null;
  const previousFocus=document.activeElement;
  const body=byId('drawer-body'), title=byId('drawer-title'), controls=byId('drawer-actions');
  let heading, content, actions;
  switch(mode) {
    case 'index':
      heading='Mapa de niveles';
      content=levelMap(state);
      actions=button('Ajustes','settings','','secondary')+button('Volver a la hoja','close');
      break;
    case 'settings':
      heading='Ajustes del cuaderno';content=settings(state,storageReady);actions=button('Volver al mapa','index');
      break;
    case 'reset-prompt':
      heading='¿Abrir otro cuaderno?';content='<p>Se borrarán las respuestas de este cuaderno en este navegador.</p>';
      actions=button('Conservarlo','settings','','secondary')+button('Empezar de nuevo','reset');
      break;
    case 'code':
      heading='Mi regla en código';content=lessonCode(state);actions=button('Volver al parte','close');
      break;
    case 'tests':
      heading='Pruebas del faro';content=harborLedger(state,step);
      content+='<div class="group-turns">'+button('‹','test-group',step-1,'',step===0,'aria-label="Cargas anteriores"')+'<span>'+(step===2?'Carga 6':'Cargas '+step*3+' a '+(step*3+2))+'</span>'+button('›','test-group',step+1,'',step===2,'aria-label="Cargas siguientes"')+'</div>';
      actions=button('Volver a mi resultado','close');
      break;
    default:
      heading='Notas del guardia';content='<p>'+esc(hints[state.page][step])+'</p>';
      actions=button(step?'Primera pista':'Otra pista','hint-page',1-step,'secondary')+button('Volver a la hoja','close');
  }
  drawer.dataset.mode=mode;
  title.textContent=heading; body.innerHTML=content;controls.innerHTML=actions;
  controls.classList.toggle('dual',controls.children.length===2);
  const space=body.parentElement;
  if(previous!==mode) space.scrollTop=0;
  if(mode==='index') {
    byId('drawer-turns').hidden=true;
    space.tabIndex=0;space.setAttribute('role','region');space.setAttribute('aria-label','Recorrer el mapa de niveles');
  } else {
    space.removeAttribute('tabindex');space.removeAttribute('role');space.removeAttribute('aria-label');
  }
  if(mode!=='code' || previous!==mode) resetPart('drawer');
  if(!drawer.open) {byId('condition')?.blur();drawer.showModal();}
  fitScreen();
  if(previous===mode && mode==='code') restoreButton(drawer,previousFocus);
  else title.focus({preventScroll:true});
  if(mode==='index') {
    const here=body.querySelector('[aria-current="step"]');
    if(here) space.scrollTop=Math.max(0,here.getBoundingClientRect().top-space.getBoundingClientRect().top+space.scrollTop-(space.clientHeight-here.offsetHeight)/2);
  }
}
function predict(pick) {
  if(state.page!==0 || state.prediction.pick || !Object.hasOwn(answerText,pick)) return;
  const p=state.prediction;p.pick=pick;
  if(gate(bridgeRule,p.load)===pick) win(0);else miss();
  save();render({announce:true});
}
function prove() {
  if(repairProgress!==null) return;
  const r=state.repair, rows=checks('carga '+r.op+' 2',bridgeLoads,n=>n>=2);
  repairProgress=window.matchMedia('(prefers-reduced-motion: reduce)').matches?3:1;
  r.report=false;
  function tick() {
    if(repairProgress===3) {
      if(rows.every(row=>row.pass)) win(1);else miss();
      r.report=true;repairProgress=null;timer=null;save();render({announce:true});return;
    }
    render();timer=setTimeout(()=>{repairProgress++;tick();},300);
  }
  tick();
}
function walk() {
  const d=state.flow;
  if(!d.yes||!d.no) return;
  const bad=checks(bridgeRule,bridgeLoads,n=>n>=2,d).find(row=>!row.pass);
  d.report=true;
  if(bad) {d.target=bad.branch;d.trace=bad.load;miss();}
  else {d.trace=2;win(2);}
  save();render({announce:true});
}
function testHarbor() {
  byId('condition')?.blur();state.harbor.report=true;
  if(harborTest(state.harbor.draft).ok) win(3);else miss();
  save();render({focus:true,announce:true});
}
function insert(key) {
  const field=byId('condition');if(!field) return;
  const start=field.selectionStart??field.value.length, end=field.selectionEnd??start;
  const token=key==='carga'?'carga':' '+key+' ';
  if(field.value.length-(end-start)+token.length>field.maxLength) return;
  field.setRangeText(token,start,end,'end');
  state.harbor.draft=field.value;save();field.focus({preventScroll:true});
}
function redraw() {tell('');save();render();}
const actions={
  index:()=>showDialog('index'), help:()=>showDialog('help'), settings:()=>showDialog('settings'),
  close:()=>drawer.close(),code:()=>showDialog('code'),tests:()=>showDialog('tests'),
  'test-group':v=>showDialog('tests',Math.max(0,Math.min(2,Number(v)))),
  'hint-page':v=>showDialog('help',Number(v)),
  'reset-prompt':()=>showDialog('reset-prompt'),reset:()=>{state=fresh();go(0);},
  go:v=>go(Number(v)),next:()=>go(state.page+1),predict,
  'retry-load':()=>{const p=state.prediction;const order=[2,1,3];p.load=order[(order.indexOf(p.load)+1)%3];p.pick=null;redraw();},
  'select-load':v=>{state.repair.load=Number(v);state.repair.last=null;redraw();},
  'test-load':()=>{const r=state.repair;r.last=r.load;r.found=r.load===2;save();render({announce:true});if(r.found)tell('Con dos baterías el puente sigue levantado. Ahora puedes reparar la regla.');},
  'retry-probe':()=>{state.repair.last=null;redraw();},
  'retry-repair':()=>{state.repair.report=false;redraw();},
  operator:v=>{if(operators.includes(v)&&repairProgress===null){state.repair.op=v;redraw();}},
  prove,walk,
  branch:v=>{state.flow.target=v;state.flow.report=false;redraw();},
  'retry-flow':()=>{state.flow.report=false;redraw();},
  place:v=>{const d=state.flow;d[d.target]=v;d.target=d.target==='yes'?'no':'yes';d.report=false;redraw();},
  trace:v=>{state.flow.trace=Number(v);save();render({announce:true});},
  insert,'harbor-test':testHarbor,
  'retry-harbor':()=>{state.harbor.report=false;redraw();byId('condition').focus({preventScroll:true});},
  language:v=>{if(Object.hasOwn(languages,v)){state.lang=v;save();showDialog('code');}}
};
byId('open-index').addEventListener('click',actions.index);
help.addEventListener('click',actions.help);
document.addEventListener('click',event=>{
  const el=event.target.closest('button[data-action]');
  if(el && !el.disabled && Object.hasOwn(actions,el.dataset.action)) actions[el.dataset.action](el.dataset.value);
});
drawer.addEventListener('click',event=>{
  if(event.target!==drawer) return;
  const r=drawer.getBoundingClientRect();
  if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom) drawer.close();
});
drawer.addEventListener('change',event=>{
  const {id,value}=event.target;
  if(id==='time'&&hours.includes(value)){state.time=value;updateLight();}
  if(id==='language'&&Object.hasOwn(languages,value)) state.lang=value;
  save();
});
leaf.addEventListener('input',event=>{if(event.target.id==='condition'){state.harbor.draft=event.target.value;save();}});
leaf.addEventListener('keydown',event=>{if(event.target.id==='condition'&&event.key==='Enter'&&!event.isComposing){event.preventDefault();testHarbor();}});
window.addEventListener('pageshow',updateLight);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)updateLight();});
window.setInterval(updateLight,60000);
save();render();
