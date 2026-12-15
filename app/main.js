import {turnPage,el,btn,action,primary,picker,avatar,icon,modal,inputBox,codeTools,explainProgram,highlight} from './ui.js?v=1.4.4';
import {lessonScreen} from './lesson.js?v=1.4.4';
import {byId,units,sections,nextUnit,unlocked,projects,lesson,languageLabel} from './route.js?v=1.4.4';
import {KEY,restore,save,active,start,streak,display} from './play.js?v=1.4.4';
import {languages,run,show,completeSource,printLine} from './engine.js?v=1.4.4';
import {exportProject,report,csvExample,download} from './projects.js?v=1.4.4';
import {animate,landscape,setLandscape,reducedMotion,worldTheme} from './art.js?v=1.4.4';
import {bridgeScreen,beaconScreen,bookKey} from '../cuaderno/cuaderno.mjs?v=1.4.4';
import {restore as restoreBook,period,names} from '../cuaderno/logica.mjs?v=1.4.4';
import {fitScreen,pages} from '../cuaderno/encuadre.mjs?v=1.4.4';
import {playSound as click,setSoundEnabled,unlockSound} from './sound.js?v=1.4.4';

const app=document.getElementById('app');
let storage;try{storage=localStorage;}catch{}
const state=restore(storage);
setSoundEnabled(state.sound);
let savedBook;
try{savedBook=JSON.parse(storage?.getItem(bookKey) || 'null');}catch{}
const book=restoreBook(savedBook);
if(!savedBook)book.lang=state.lang;
else try{if(!storage?.getItem(KEY))state.lang=book.lang;}catch{}
const nextLesson=()=>nextUnit(state.done,state.track,state.returning&&!state.followBase);
const available=unit=>unlocked(unit,state.done,state.returning);
const session=()=>state.sessions[state.key];
const courseStep=()=>byId(session()?.id) || nextLesson();
const bridgeDue=()=>state.done.decidir && !state.done.voz && !session() && book.unlocked<4;
const bridgeFirst=()=>bridgeDue() || (state.lastTask==='bridge' && book.page<4);
const release=new URL(import.meta.url).searchParams.get('v');
const freshLaunch=!history.state?.lumina;
if(freshLaunch){
  // Old bookmarks enter the same application at the corresponding activity.
  if(location.pathname.endsWith('/logica.html')&&state.returning&&!state.done.pasos&&!state.sessions.pasos)start(state,'pasos');
  if(/\/cuaderno\/(index.html)?$/.test(location.pathname)){
    state.page='bridge';state.tab='home';
    state.lastTask='bridge';
  }else if(location.pathname.endsWith('/estacion-03.html'))state.page='beacon';
  else state.page='home';
}
let closeArt=()=>{},bookSaved=true;
const persist=()=>{document.getElementById('warning').hidden=save(storage,state)&&bookSaved;};
function persistBook(){
  try{storage.setItem(bookKey,JSON.stringify(book));bookSaved=true;}catch{bookSaved=false;}
  persist();
}
function applyPreferences(){
  const root=document.documentElement;
  root.dataset.time=book.time==='auto'?period(new Date().getHours()):book.time;
  root.toggleAttribute('data-still',!!state.still);
}
function showSound(button){
  button.replaceChildren(icon(state.sound?'sound':'mute'));
  button.setAttribute('aria-label','Efectos de sonido');
  button.setAttribute('aria-pressed',String(state.sound));
  button.title=state.sound?'Silenciar efectos de sonido':'Activar efectos de sonido';
}
function toggleSound(value){
  state.sound=value;
  setSoundEnabled(value);
  if(value){unlockSound();click('yes');}
  showSound(app.querySelector('[data-action="sound"]'));
  const field=document.getElementById('preference-sound');
  if(field)field.checked=value;
  persist();
}
function go(page){state.page=page;click();persist();render();}
function changeLang(value){state.lang=value;book.lang=value;persistBook();render(false);}
function enter(unit,index){
  if(!available(unit))return;
  if(unit.specialty)state.track=unit.track;
  state.lastTask='lesson';
  start(state,unit.id,index);click();persist();render();
}
function resumeLesson(){
  state.lastTask='lesson';
  if(session())go('lesson');
  else if(nextLesson())enter(nextLesson());
  else go(state.track?'map':'choice');
}
function enterBridge(page=book.page){
  if(page>book.unlocked)return;
  book.page=page;state.lastTask='bridge';
  persistBook();go('bridge');
}
function header(){
  const h=el('header','masthead'),word=btn('Lúmina','wordmark',()=>go('home'));
  word.setAttribute('aria-label','Lúmina · Inicio');
  h.append(word);
  let label='';
  if(state.page==='lesson'){
    const {unit,d}=active(state);
    if(unit.intro||unit.specialty||d.result?.ok)label=languageLabel(unit,state.lang);
  }
  if(state.page==='bridge'||state.page==='beacon')label='Pseudocódigo';
  h.append(label?el('span','fixed-lang',label):picker(state.lang,changeLang));
  const sound=btn('','icon-only',()=>toggleSound(!state.sound),'sound');
  showSound(sound);
  const settings=action('','icon-only','gear',settingsSheet,'settings');
  settings.setAttribute('aria-label','Ajustes');settings.title='Ajustes';
  h.append(sound,settings);app.append(h);
}
function settingsSheet(){
  const {body}=modal('Ajustes');
  const lang=el('div','setting'),select=picker(state.lang,changeLang);select.querySelector('select').id='preference-language';lang.append(el('b','','Lenguaje del curso'),select);body.append(lang);
  const light=el('label','setting','Paisaje'),time=el('select','case-select');
  for(const [id,label] of Object.entries({auto:'Hora local',dawn:'Amanecer',day:'Día',dusk:'Atardecer',night:'Noche'})){
    const option=el('option','',label);option.value=id;time.append(option);
  }
  time.value=book.time;
  time.onchange=()=>{book.time=time.value;persistBook();render(false);};
  light.append(time);body.append(light);
  const motion=el('label','setting','Animaciones'),animated=el('input');
  animated.type='checkbox';animated.checked=!reducedMotion();
  animated.disabled=matchMedia('(prefers-reduced-motion: reduce)').matches;
  animated.onchange=()=>{state.still=!animated.checked;persist();render(false);};
  motion.append(animated);body.append(motion);
  if(animated.disabled)body.append(el('p','note','Tu dispositivo tiene activado «Reducir movimiento».'));
  const sound=el('label','setting','Efectos de sonido'),toggle=el('input');
  toggle.id='preference-sound';toggle.type='checkbox';toggle.checked=state.sound;
  toggle.onchange=()=>toggleSound(toggle.checked);sound.append(toggle);body.append(sound);
  body.append(el('p','note','Tus lecciones y borradores se guardan en este navegador. Puedes cambiar de lenguaje cuando quieras.'));
  body.append(el('small','version','Lúmina '+release));
}
function nav(){
  const menu=el('nav','bottom');menu.setAttribute('aria-label','Menú principal');
  const views=['home','map','practice','gallery'];
  if(views.includes(state.page))state.tab=state.page;
  const parent=state.page==='beacon'?'practice':state.page==='choice'?'map':state.tab||'home';
  for(const [id,label,type] of [['home','Inicio','home'],['map','Mapa','route'],['practice','Practicar','target'],['gallery','Proyectos','lab']]){
    const link=action(label,'nav-link',type,()=>go(id),id==='map'?'route':id);
    if(state.page===id)link.setAttribute('aria-current','page');
    else if(parent===id)link.setAttribute('aria-current','location');
    menu.append(link);
  }app.append(menu);
}
function infoCard(u){
  const {body,dialog}=modal(u.title);
  const requirement=byId(u.previous)?.title;
  body.append(el('p','lead',u.summary),el('p','note','Para desbloquearla completa «'+requirement+'».'));
  const step=available(byId(u.previous))?byId(u.previous):nextLesson();
  if(step)body.append(primary('Ir a «'+step.title+'»',()=>{dialog.close();enter(step);},'prerequisite'));
}
function chooseTrack(track){
  if(!state.done.balance)return;
  state.track=track;
  const next=nextLesson();
  if(next)enter(next);else go('map');
}
function trackCards(container){
  for(const section of sections.filter(s=>['web','data'].includes(s.id))){
    const ready=!!state.done.balance,selected=section.id===state.track;
    const card=el('article','career '+section.id+(selected?' selected':''));
    const head=el('div','career-title');
    head.append(icon(section.id==='web'?'code':'lab'),el('h3','',section.title));
    card.append(head,el('p','',section.summary));
    const desc=el('div','career-topics');
    for(const [,name] of section.units)desc.append(el('span','',name));card.append(desc);
    if(ready){
      card.append(btn(selected?'Ver mi especialidad':'Elegir esta ruta','secondary',()=>chooseTrack(section.id),'choose-'+section.id));
    }else card.append(action('Requiere dominar algoritmos','locked-track','lock',()=>infoCard(byId(section.units[0][0]))));
    container.append(card);
  }
}
const portfolio={
  web:[
    ['1 · Producto y diseño','Convierte el contador en un registro de hábitos. Permite crear y borrar hábitos con nombre y meta. Impide guardar metas de cero o negativas.'],
    ['2 · Datos y estado','Guarda la fecha y los avances de cada hábito por separado. Comprueba que al recargar se mantienen y que el día nuevo empieza en cero.'],
    ['3 · Accesibilidad y pruebas','Usa cada control con teclado y con el dedo. Prueba nombres largos, pantallas estrechas y recargas. Escribe una prueba automática para la meta exacta.'],
    ['4 · Entrega','Crea un repositorio Git. Separa estructura, estilos y lógica. Documenta el uso con capturas y publica una demostración sin datos personales.']
  ],
  data:[
    ['1 · Reglas de negocio','Amplía el informe para separar ventas y reembolsos por fecha. Diseña un archivo pequeño y calcula a mano los resultados esperados.'],
    ['2 · Datos y SQL','Importa las filas válidas a SQLite. Calcula totales con SUM y GROUP BY. Comprueba que coinciden con los resultados de Python.'],
    ['3 · Calidad y pruebas','Registra la fila y la causa de cada rechazo. Crea pruebas automáticas para archivos vacíos, importes negativos y duplicados.'],
    ['4 · Entrega','Versiona con Git. Incluye datos ficticios, instrucciones y una muestra del informe. Pide a otra persona que lo ejecute desde cero y corrige las dudas.']
  ]
};
function portfolioCard(track){
  const goal=track==='web'?'Registro de hábitos':'Informe por fecha';
  const wrap=el('details','route-group portfolio'),summary=el('summary','route-caption');
  const counter=el('span');
  summary.append(el('strong','','Proyecto de portafolio'),counter,icon('down'));
  const inner=el('div','portfolio-body');
  inner.append(el('h3','',goal),el('p','note','Reto independiente para hacer con tu archivo descargado. Marca lo que hayas probado por tu cuenta. Este seguimiento es personal.'));
  state.portfolio??={};const done=state.portfolio[track]??={};
  function update(){counter.textContent=portfolio[track].filter((_,i)=>done[i]).length+' / '+portfolio[track].length;}
  portfolio[track].forEach(([name,goal],i)=>{
    const row=el('label','task-list'),box=el('input'),info=el('span');box.type='checkbox';box.checked=!!done[i];
    box.onchange=()=>{done[i]=box.checked;update();persist();};
    info.append(el('strong','',name),el('span','note',goal));row.append(box,info);inner.append(row);
  });
  const award=track==='web'?'habito':'reporte';
  inner.append(btn('Abrir mi proyecto','secondary',()=>openProject(award),'portfolio-'+track));
  update();wrap.append(summary,inner);return wrap;
}
const missionTitle='El puente y el faro';
const missionSteps=['¿Baja el puente?','Repara la condición','Completa el diagrama','Enciende el faro','Misión cumplida'];

function ticket(label,detail,type,onClick,id){
  const button=btn('','ticket',onClick,id);
  const mark=el('span','ticket-mark');
  mark.append(icon(type));
  const copy=el('span','ticket-copy');
  copy.append(el('strong','',label),el('small','',detail));
  button.append(mark,copy,icon('arrow'));
  return button;
}

function home(){
  const screen=el('section','screen start-page');
  const body=pages(screen,'start-body');
  const u=courseStep(),s=session();
  const mission=bridgeFirst();
  const startMission=()=>enterBridge();
  const courseLabel=u?u.title:state.track?'Mis proyectos':'Elige tu especialidad';
  const returnToCourse=u?resumeLesson:()=>go(state.track?'gallery':'choice');
  const copy=el('div','start-copy');
  const caption=el('p','eyebrow'),title=el('h1'),goal=el('p','lead');
  let startButton,other;
  if(mission){
    caption.textContent='Misión · Reto '+(book.page+1)+' de 4';
    title.textContent=missionTitle;
    goal.textContent=['Decide si hay energía para bajar el puente.','Encuentra el fallo y repara la regla.','Traza los caminos del sí y del no.','Escribe la condición que enciende el faro.'][book.page];
    startButton=primary(book.unlocked||book.prediction.pick?'Continuar misión':'Empezar misión',startMission,'bridge');
    other=ticket(courseLabel,u?(s?'Retomar mi lección':'Seguir el curso'):'Curso', 'book',returnToCourse,'start');
  }else{
    if(u){
      const unitNumber='Lección '+(u.index+1)+' de '+sections[u.section].units.length;
      caption.textContent=s?.single?'Repaso':sections[u.section].title+' · '+unitNumber;
      goal.textContent=s?'Reto '+(s.at+1)+' de '+s.items.length+' · '+lesson(u.id,state.lang,s.items[s.at].seed)[s.items[s.at].index].prompt:u.summary;
    }else{
      caption.textContent=state.track?'Especialidad completada':'Base completada';
      goal.textContent=state.track?'Prueba tus programas y descarga el código.':'Elige desarrollo web o automatización de datos.';
    }
    title.textContent=courseLabel;
    const label=u?(s?'Continuar lección':'Empezar lección'):state.track?'Abrir proyectos':'Elegir especialidad';
    startButton=primary(label,returnToCourse,'start');
    const missionStatus=book.unlocked===4?'Completada':book.unlocked?'Reto '+(book.page+1)+' de 4':'4 retos';
    other=ticket(missionTitle,'Misión de condiciones · '+missionStatus,'bridge',startMission,'bridge');
  }
  const dock=mission?book.page>=3:u?.theme===1;
  const picture=landscape(true);
  setLandscape(picture,dock,dock);
  const view=el('div','postcard');
  const place=el('div','place');
  place.append(el('span','',dock?'Muelle de Bruma':'Ferrocarril del Norte'),el('span','',worldTheme().clock));
  view.append(picture,place);
  copy.append(caption,title,goal,startButton);
  body.append(view,copy,other);
  app.append(screen);
}

function mapRow({title,detail,passed,allowed,current,mark,enter}){
  const status=passed?'done':allowed?'next':'locked';
  const row=btn('','unit '+status,enter);
  if(current)row.setAttribute('aria-current','step');
  const stamp=el('span','station-mark');
  stamp.append(current?avatar('idle'):icon(passed?'check':allowed?mark:'lock'));
  const copy=el('span','unit-copy');
  copy.append(el('b','',title),el('small','',(current?'Estás aquí · ':'')+detail));
  row.append(stamp,copy);
  if(current)row.append(icon('play'));
  return row;
}
function bridgeMap(body){
  const line=el('div','line-group mission-line');
  const head=el('div','line-name');
  head.append(el('h2','',missionTitle),el('span','',book.unlocked+' / 4'));
  line.append(head);
  for(let i=0;i<(book.unlocked===4?5:4);i++){
    const allowed=i<=book.unlocked;
    const row=mapRow({
      title:missionSteps[i], detail:names[i], passed:i<book.unlocked, allowed, mark:'bridge',
      current:bridgeFirst()&&i===book.page,
      enter:()=>{
        if(allowed){enterBridge(i);return;}
        const {body,dialog}=modal(missionSteps[i]);
        body.append(el('p','','Completa «'+missionSteps[i-1]+'» para abrir este reto.'),
          primary('Ir a mi reto',()=>{dialog.close();enterBridge(book.unlocked);}));
      }
    });
    row.dataset.bridge=i;
    line.append(row);
  }
  body.append(line);
}

function map(){
  const screen=el('section','screen map-page');
  const head=el('div','map-heading'),days=streak(state);
  head.append(el('h1','','Mapa'),el('span','note',state.xp+' XP · '+days+(days===1?' día':' días')+' de racha'));
  screen.append(head);
  const body=el('div','map-list'),u=courseStep();
  body.tabIndex=0;body.setAttribute('aria-label','Mapa de niveles');
  if(state.returning&&!state.done.decidir){
    const alternative=nextUnit(state.done,state.track,!!u?.intro);
    if(alternative&&alternative.id!==u?.id){
      const caption=alternative.intro?'Antes del código · ':'Retomar · ';
      body.append(action(caption+alternative.title,'secondary','play',()=>enter(alternative),'alternate'));
    }
  }
  for(const section of sections){
    const specialty=['web','data'].includes(section.id);
    if(specialty&&section.id!==state.track)continue;
    const members=units.filter(x=>x.track===section.id),completed=members.filter(x=>state.done[x.id]).length;
    const line=el('div','line-group'),title=el('div','line-name');
    title.append(el('h2','',section.title),el('span','',completed+' / '+members.length));
    line.append(title);
    for(const item of members){
      const allowed=available(item),current=!bridgeFirst()&&u?.id===item.id;
      const row=mapRow({
        title:item.title, current, allowed, passed:!!state.done[item.id],mark:item.exam?'flag':'play',
        detail:item.exam?'Prueba de dominio':languageLabel(item,state.lang)+' · '+lesson(item.id,state.lang).length+' retos',
        enter:()=>current?resumeLesson():allowed?enter(item):infoCard(item)
      });
      row.dataset.unit=item.id;line.append(row);
    }
    body.append(line);
    if(section.id==='base')bridgeMap(body);
    if(specialty&&completed===members.length)body.append(portfolioCard(section.id));
  }
  body.append(el('h2','group-title','Especialidades'));
  trackCards(body);
  screen.append(body);
  app.append(screen);
  const here=body.querySelector('[aria-current="step"]') || body.querySelector('.portfolio');
  if(here){
    const score=head.lastElementChild;
    const jump=action('Ir a mi nivel','text-button','target',()=>center(!reducedMotion()),'locate');
    jump.hidden=true;head.append(jump);
    function center(smooth){
      const offset=here.getBoundingClientRect().top-body.getBoundingClientRect().top;
      const top=Math.max(0,body.scrollTop+offset-body.clientHeight*.3);
      body.scrollTo({top,behavior:smooth?'smooth':'auto'});
    }
    body.addEventListener('scroll',()=>{
      const position=here.getBoundingClientRect(),map=body.getBoundingClientRect();
      jump.hidden=position.top<map.bottom&&position.bottom>map.top;
      score.hidden=!jump.hidden;
    },{passive:true});
    requestAnimationFrame(()=>center(false));
  }
}

function practice(){
  const screen=el('section','screen practice-page');
  screen.append(el('h1','','Practicar'));
  const body=pages(screen);
  const mistakes=Object.values(state.practice).filter(x=>byId(x.id)).sort((a,b)=>b.misses-a.misses);
  const done=units.filter(u=>state.done[u.id]);
  function group(title,entries,onStart,id){
    const panel=el('div','practice-list'),caption=el('label','',title);
    const select=el('select','case-select');select.id='review-'+id;
    caption.htmlFor=select.id;
    entries.forEach((label,i)=>{
      const option=el('option','',label);option.value=i;select.append(option);
    });
    const launch=primary(id==='retry'?'Practicar este reto':'Repetir lección',()=>onStart(Number(select.value)),id);
    panel.append(caption,select,launch);body.append(panel);
  }
  if(mistakes.length){
    group('Retos para reforzar',mistakes.map(m=>lesson(m.id,state.lang)[m.index].prompt),
      i=>enter(byId(mistakes[i].id),mistakes[i].index),'retry');
  }
  if(done.length)group('Lecciones completadas',done.map(u=>u.title),i=>enter(done[i]),'repeat');
  if(!done.length&&!mistakes.length){
    const scene=landscape(true);
    setLandscape(scene,true,true);
    body.append(scene,el('p','lead','Aquí podrás repetir lecciones y practicar los retos que te cuesten más. Ya puedes probar una regla en el Faro Norte.'));
  }
  body.append(ticket('Faro Norte','Prueba tu regla con 2, 3 y 4 baterías','beacon',()=>go('beacon'),'beacon'));
  app.append(screen);
}

function gallery(){
  const screen=el('section','screen gallery-page');
  screen.append(el('h1','','Proyectos'));
  const body=pages(screen,'project-list');
  body.append(action('Escribir código libre','primary','code',laboratory,'sandbox'));
  for(const [id,item] of Object.entries(projects)){
    const solved=state.gallery[id],unit=units.find(u=>u.award===id);
    const row=ticket(item.name,solved?'Probar y descargar':'En «'+unit.title+'»',solved?'code':'lock',
      ()=>solved?openProject(id):available(unit)?enter(unit):infoCard(unit));
    row.classList.add('project');
    row.dataset.project=id;
    body.append(row);
  }
  app.append(screen);
}
function laboratory(){
  const {body}=modal('Programa libre');
  const lang=state.lang;
  state.notes??={};
  const src=state.notes[lang]??printLine('"Hola, mundo"',lang);
  body.append(el('p','lead','Experimenta en '+languages[lang]+' con mensajes, cálculos, variables, condiciones y ciclos.'));
  const output=el('pre','console-out'),editor=inputBox(src,7,v=>{state.notes[lang]=v;persist();live();});
  const live=()=>{const r=run(editor.value,lang);output.textContent=r.error?'Línea '+r.line+' · '+r.error:r.out.map(v=>show(v,lang)).join('\n')||'Todavía no hay salida.';};
  body.append(editor,codeTools(editor,lang),output,action('Paso a paso','text-button','trace',()=>explainProgram(editor.value,lang)));
  const get=btn('Descargar código','secondary',()=>download({name:lang==='java'?'Main.java':lang==='py'?'programa.py':'programa.cpp',text:completeSource({source:editor.value,lang})}),'download-lab');
  body.append(get);live();
}
function openProject(id){
  const solution=state.gallery[id];if(!solution)return;
  const file=exportProject(solution),{body}=modal(projects[id].name);
  const task=lesson(solution.id,solution.lang,solution.seed).find(q=>q.project===id);
  if(id==='envio')body.append(el('p','note',task.tip.replace('Ahora cambia la tarifa. ','')));
  if(id==='filtro')body.append(el('p','note',task.tip.split('. ')[0]+'. Escribe números enteros separados por comas.'));
  if(id==='habito'){
    const frame=el('iframe','web-project');frame.setAttribute('sandbox','allow-scripts');frame.title='Mi contador';frame.srcdoc=file.text;body.append(frame);
    body.append(el('p','note','Prueba el botón aquí. Al guardar el archivo HTML puedes abrirlo como una página independiente.'));
  }else if(id==='reporte'){
    body.append(el('p','lead','Tu función suma ventas desde '+task.cut+' inclusive. Pega tus datos o abre un CSV con las columnas dia e importe. Usa números enteros.'));
    const upload=el('input','csv-upload');upload.type='file';upload.accept='.csv,text/csv';upload.setAttribute('aria-label','Abrir archivo CSV');
    const out=el('pre','console-out'),csv=el('textarea','editor');csv.value=csvExample;csv.setAttribute('aria-label','Datos CSV');csv.rows=5;
    const saveCsv=btn('Guardar resumen.csv','secondary',()=>download({name:'resumen.csv',text:report(csv.value,solution.source).csv,type:'text/csv'}),'download-csv');
    function preview(){
      try{
        const r=report(csv.value,solution.source);
        out.textContent='Total · '+r.total+'\nFilas válidas · '+r.rows+'\nFilas omitidas · '+(r.skipped.join(', ')||'ninguna');
        saveCsv.disabled=false;
      }catch(e){out.textContent=e.message;saveCsv.disabled=true;}
    }
    upload.onchange=async()=>{
      const f=upload.files?.[0];if(!f)return;
      try{if(f.size>500000)throw Error('Usa un archivo de hasta 500 kB.');csv.value=await f.text();preview();}catch(e){out.textContent=e.message;saveCsv.disabled=true;}
    };
    csv.oninput=preview;body.append(upload,csv,out,saveCsv);preview();
  }else{
    const values={...solution.input},out=el('pre','console-out');
    const update=()=>{const result=run(solution.source,solution.lang,values,!!solution.fn);out.textContent=result.error||(id==='mensaje'?result.out.join('\n'):'Resultado · '+display(result.value,solution.lang));};
    for(const [key,v] of Object.entries(values)){
      const label=el('label','variable-entry',key),field=el('input');field.type=Array.isArray(v)?'text':'number';field.value=Array.isArray(v)?v.join(', '):v;
      field.oninput=()=>{
        if(Array.isArray(v))values[key]=field.value.trim()?field.value.split(',').map(t=>Number(t.trim())):[];
        else values[key]=Number(field.value);
        if([values[key]].flat().some(n=>!Number.isSafeInteger(n))){out.textContent='Escribe números enteros separados por comas.';return;}
        update();
      };
      label.append(field);body.append(label);
    }
    body.append(out);update();
    if(id==='mensaje'){
      const tryIt=btn('Personalizar mi programa','secondary',()=>{
        const {body:panel}=modal('Hazlo tuyo');
        const lang=solution.lang,output=el('pre','console-out');
        const editor=inputBox(state.customGreeting?.[lang]??solution.source,5,v=>{
          state.customGreeting??={};state.customGreeting[lang]=v;persist();updateGreeting();
        });
        const downloadGreeting=btn('Guardar '+file.name,'primary',()=>download({...file,text:completeSource({source:editor.value,lang})}),'save-greeting');
        function updateGreeting(){
          const r=run(editor.value,lang);
          output.textContent=r.error?'Línea '+r.line+' · '+r.error:r.out.map(v=>show(v,lang)).join('\n');
          downloadGreeting.disabled=!!r.error;
        }
        panel.append(el('p','note','Prueba con tu nombre o escribe otro saludo. Tu primera solución se conserva.'),editor,codeTools(editor,lang),output,downloadGreeting);
        updateGreeting();
      },'customize');
      body.append(tryIt);
    }
  }
  const code=action('Ver archivo completo','text-button','code',()=>{
    const {body}=modal(file.name);
    const source=inputBox(file.text,14,()=>{},file.name);
    source.readOnly=true;
    body.append(source);
  });
  body.append(code,action('Descargar '+file.name,'primary','save',()=>download(file),'download'));
}
function choice(){
  if(!state.done.balance){go('home');return;}
  const screen=el('section','screen choice-page');
  screen.append(el('h1','','Elige una especialidad'));
  const body=pages(screen);
  body.append(el('p','lead','Ya superaste las dos pruebas de dominio. Puedes cambiar de ruta en el mapa.'));
  trackCards(body);app.append(screen);
}
function summary(){
  const rec=state.summary;if(!rec){go('home');return;}
  const unit=byId(rec.id),next=nextLesson();
  const screen=el('section','screen summary-page'),stage=el('div','scene-wrap');
  const body=pages(screen);
  const canvas=el('canvas','scene');stage.append(canvas,el('span','speech','¡Vamos!'));
  body.append(stage,el('span','signed',rec.practice?'Repaso completado':unit.exam?'Prueba superada':'Lección completada'),el('h1','',unit.title));
  const badges=el('div','stats');
  badges.append(el('span','',rec.count+(rec.count===1?' ejercicio':' ejercicios')),el('span','',rec.earned+' XP'),el('span','',streak(state)+' '+(streak(state)===1?'día':'días')));
  body.append(badges);
  if(unit.award&&!rec.practice){
    const prize=el('article','prize');prize.append(icon('lab'),el('strong','',projects[unit.award].name),el('p','',projects[unit.award].about),btn('Abrir mi proyecto','text-button',()=>openProject(unit.award),'open-project'));
    body.append(prize);
  }
  if(unit.id==='decidir'&&rec.first&&next?.id==='voz'){
    const bridge=el('div','handoff');
    bridge.append(el('p','note','Este mismo plan se puede escribir en '+languages[state.lang]+'. Puedes cambiar el lenguaje arriba.'));
    const pair=el('div','bridge-example');
    pair.append(highlight('MOSTRAR "Hola"'),el('span','','↓'),highlight(printLine('"Hola"',state.lang)));
    bridge.append(pair);body.append(bridge);
  }
  if(unit.id==='caja'&&rec.first)body.append(el('p','note','Ya puedes avanzar a diseño de algoritmos.'));
  if(unit.id==='balance'&&rec.first)body.append(el('p','note','Ya puedes elegir entre desarrollo web y automatización de datos.'));
  const choose=unit.id==='balance'&&!rec.practice;
  const checkpoint=unit.id==='decidir'&&rec.first&&bridgeDue();
  screen.append(primary(choose?'Elegir especialidad':checkpoint?'Jugar la misión del puente':next&&rec.first?'Siguiente lección':'Ver mapa',()=>turnPage(()=>{
    if(choose)go('choice');
    else if(checkpoint)enterBridge();
    else if(next&&rec.first)enter(next);
    else go('map');
  }),'next'));
  app.append(screen);closeArt=animate(canvas,unit.theme,'ok');
}
function render(newPage=true){
  const previous=app.dataset.page;
  closeArt();closeArt=()=>{};
  applyPreferences();
  app.replaceChildren();app.dataset.page=state.page;
  app.dataset.fit='full';
  header();
  if(state.page==='lesson')closeArt=lessonScreen(app,state,{render,persist,changeLang,click});
  else if(state.page==='bridge')closeArt=bridgeScreen(app,book,{persistBook,click,resumeLesson});
  else if(state.page==='beacon')beaconScreen(app,state,persist,click);
  else if(state.page==='home')home();
  else if(state.page==='map')map();
  else if(state.page==='choice')choice();
  else if(state.page==='practice')practice();
  else if(state.page==='gallery')gallery();
  else summary();
  nav();
  const screen=app.querySelector('.screen');
  if(newPage)screen.classList.add('arrive');
  const result=screen.querySelector('#feedback,[data-feedback]');
  fitScreen(result);
  if(newPage&&previous&&previous!==state.page){
    const title=screen.querySelector('h1');
    if(title&&!title.hidden){title.tabIndex=-1;title.focus({preventScroll:true});}
  }
  if(history.state?.lumina!==state.page){
    const addEntry=previous&&newPage&&state.page!=='summary'&&previous!=='summary';
    history[addEntry?'pushState':'replaceState']({lumina:state.page},'');
  }
}
window.addEventListener('popstate',event=>{
  state.page=event.state?.lumina||'home';
  if(state.page==='lesson'&&!session())state.page='home';
  render(false);persist();
});
matchMedia('(prefers-reduced-motion: reduce)').addEventListener('change',()=>render(false));
document.addEventListener('visibilitychange',()=>{if(!document.hidden)applyPreferences();});
render();persist();
if('serviceWorker' in navigator&&location.protocol!=='file:'){
  const workers=navigator.serviceWorker;
  workers.addEventListener('message',event=>{
    if(event.data?.type==='lumina-release'&&event.data.version!==release)location.reload();
  });
  workers.register(new URL('./sw.js',document.baseURI),{updateViaCache:'none'}).then(reg=>{
    const update=()=>{if(!document.hidden&&navigator.onLine)reg.update().catch(()=>{});};
    document.addEventListener('visibilitychange',update);
    window.addEventListener('online',update);
  }).catch(()=>{});
}
