import {turnPage,el,btn,action,primary,picker,avatar,icon,modal,inputBox,codeTools,explainProgram,highlight} from './ui.js?v=1.7.0';
import {lessonScreen} from './lesson.js?v=1.7.0';
import {byId,units,sections,nextUnit,unlocked,projects,lesson,languageLabel} from './route.js?v=1.7.0';
import {KEY,restore,save,active,start,streak,display} from './play.js?v=1.7.0';
import {languages,run,show,completeSource,printLine} from './engine.js?v=1.7.0';
import {exportProject,report,csvExample,download} from './projects.js?v=1.7.0';
import {animate,landscape,setLandscape,reducedMotion,worldTheme,jewel,mountainWindow} from './art.js?v=1.7.0';
import {bridgeScreen,beaconScreen,bookKey} from '../cuaderno/cuaderno.mjs?v=1.7.0';
import {restore as restoreBook,period,names} from '../cuaderno/logica.mjs?v=1.7.0';
import {fitScreen,pages} from '../cuaderno/encuadre.mjs?v=1.7.0';
import {playSound as click,setSoundEnabled,unlockSound} from './sound.js?v=1.7.0';

import {guias} from './guias.js?v=1.7.0';
import {dailyGoal,dayKey,dueReview,leaveReview} from './repaso.js?v=1.7.0';
import {taller} from './taller.js?v=1.7.0';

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
const needsBridge=unit=>unit?.id==='voz' && !state.returning && !state.done.voz && !state.sessions.voz && state.done.decidir && book.unlocked<4;
const available=unit=>!!unit && !needsBridge(unit) && unlocked(unit,state.done,state.returning);
const session=()=>state.sessions[state.key];
const courseStep=()=>byId(session()?.id) || nextLesson();
const bridgeReady=()=>!!(state.done.decidir || book.unlocked || book.prediction.pick || book.mistakes.some(n=>n>0));
const beaconReady=()=>bridgeReady()||!!state.beacon;
const bridgeDue=()=>state.done.decidir && !state.done.voz && !session() && book.unlocked<4;
const bridgeFirst=()=>bridgeDue() || (state.lastTask==='bridge' && bridgeReady() && book.page<4);
const release=new URL(import.meta.url).searchParams.get('v');
const freshLaunch=!history.state?.lumina;
if(freshLaunch){
  // Old bookmarks enter the same application at the corresponding activity.
  if(location.pathname.endsWith('/logica.html')&&state.returning&&!state.done.pasos&&!state.sessions.pasos)start(state,'pasos');
  if(/\/cuaderno\/(index.html)?$/.test(location.pathname)){
    state.page=bridgeReady()?'bridge':'home';state.tab='home';
    if(bridgeReady())state.lastTask='bridge';
  }else if(location.pathname.endsWith('/estacion-03.html'))state.page=beaconReady()?'beacon':'practice';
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
function clearQuickReview(){
  if(session()?.single){
    if(state.review?.place===reviewPlace())delete state.review;
    leaveReview(state);
  }
}
function go(page){
  if(page==='map'&&state.review?.place==='map')delete state.review;
  state.page=page;click();persist();render();
}
function changeLang(value){state.lang=value;book.lang=value;persistBook();render(false);}
function enter(unit,index,daily=false){
  if(needsBridge(unit)){enterBridge();return;}
  if(!available(unit))return;
  clearQuickReview();
  start(state,unit.id,index);
  if(daily)session().daily=true;
  if(unit.specialty)state.track=unit.track;
  state.lastTask='lesson';
  click();persist();render();
}
function resumeLesson(){
  state.lastTask='lesson';
  if(session())go('lesson');
  else if(nextLesson())enter(nextLesson());
  else go(state.track?'map':'choice');
}
function beforeConditions(title,goal){
  const {body,dialog}=modal(title);
  const next=nextUnit(state.done,'');
  body.append(el('p','lead',goal+' Primero practica cómo ordenar pasos, leer datos y elegir un camino.'));
  if(next)body.append(primary('Seguir con «'+next.title+'»',()=>{dialog.close();enter(next);},'bridge-foundations'));
}
function enterBridge(page=book.page){
  clearQuickReview();
  if(!bridgeReady())return beforeConditions('Antes del puente','En esta misión usarás una regla para decidir cuándo bajar el puente.');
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
    const {unit,d,q}=active(state);
    if(q.kind==='message')label='Pseudocódigo';
    else if(unit.intro||unit.specialty||d.result?.ok)label=languageLabel(unit,state.lang);
  }
  if(state.page==='bridge'||state.page==='beacon')label='Pseudocódigo';
  if(state.review?.place===reviewPlace() && guias[state.review?.id])label=languageLabel(byId(state.review.id),state.lang);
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
  if(needsBridge(u)){
    const {body,dialog}=modal('El puente y el faro');
    body.append(el('p','lead','Primero pon a prueba tus decisiones en el puente y el faro. Después escribirás tus programas en '+languages[state.lang]+'.'),
      primary('Ir a mi misión',()=>{dialog.close();enterBridge();},'prerequisite'));
    return;
  }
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

let visibleDay;
function dailyProgress(){
  visibleDay=dayKey();
  const today=state.days[visibleDay]||0;
  const days=streak(state);
  const row=el('div','day-progress');
  const label=el('div','day-label');
  const goal=today>=dailyGoal?'Meta cumplida':'Meta de hoy';
  label.append(el('strong','',goal),el('span','',today>=dailyGoal?today+' retos resueltos':today+' de '+dailyGoal+' retos'));
  const gems=el('div','gems');
  for(let i=0;i<dailyGoal;i++)gems.append(jewel(today>i));
  const total=el('div','day-total');
  total.append(icon(days?'bolt':'spark'),el('b','',days?days+(days===1?' día':' días'):state.xp+' XP'));
  if(days)total.setAttribute('aria-label',days+(days===1?' día de racha':' días de racha'));
  row.append(label,gems,total);
  return row;
}
function reviewTicket(due){
  return ticket('Repaso de hoy',byId(due.id).title+' · 1 reto','practice',
    ()=>enter(byId(due.id),due.index,true),'daily-review');
}
function courseProgress(unit,mission){
  const line=el('div','stop-progress');
  const segment=sections[unit?.section]?.units||[];
  const completed=mission?book.unlocked:segment.filter(([id])=>state.done[id]).length;
  const total=mission?4:segment.length;
  for(let index=0;index<total;index++){
    const done=mission?index<completed:state.done[segment[index][0]];
    const here=index===(mission?book.page:unit.index);
    if(index)line.append(el('i'));
    const mark=el('span',done?'complete':here?'current':'');
    if(done)mark.append(icon('check'));
    line.append(mark);
  }
  line.setAttribute('role','img');
  line.setAttribute('aria-label',completed+' de '+total+(mission?' retos superados':' lecciones completadas'));
  return line;
}
function home(){
  const screen=el('section','screen start-page');
  const body=pages(screen,'start-body');
  const u=courseStep(),s=session();
  const mission=bridgeFirst();
  const due=dueReview(state);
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
    if(due)other=reviewTicket(due);
    else if(!needsBridge(u))other=ticket(courseLabel,u?(s?'Retomar mi lección':'Seguir el curso'):'Curso', 'book',returnToCourse,'start');
  }else{
    if(u){
      const unitNumber='Lección '+(u.index+1)+' de '+sections[u.section].units.length;
      caption.textContent=s?.single?'Repaso · 1 reto':sections[u.section].title;
      if(!s?.single)caption.append(el('span','',unitNumber));
      if(s?.preparation && !s.at && guias[u.id])goal.textContent=guias[u.id].title;
      else goal.textContent=s?'Reto '+(s.at+1)+' de '+s.items.length+' · '+lesson(u.id,state.lang,s.items[s.at].seed)[s.items[s.at].index].prompt:u.summary;
    }else{
      caption.textContent=state.track?'Especialidad completada':'Base completada';
      goal.textContent=state.track?'Prueba tus programas y descarga el código.':'Elige desarrollo web o automatización de datos.';
    }
    title.textContent=courseLabel;
    const label=u?(s?.single?'Continuar repaso':s?'Continuar lección':'Empezar lección'):state.track?'Abrir proyectos':'Elegir especialidad';
    startButton=primary(label,returnToCourse,'start');
    if(s?.single)other=action('Volver a mi ruta','text-button','back',()=>{clearQuickReview();go('home');},'exit-review');
    else if(due)other=reviewTicket(due);
    else if(bridgeReady()&&book.unlocked<4)other=ticket(missionTitle,'Reto '+(book.page+1)+' de 4','bridge',startMission,'bridge');
    else if(book.unlocked===4)other=ticket(missionTitle,'Ver misión completada','bridge',()=>enterBridge(4),'bridge');
  }
  const dock=mission?book.page>=3:u?.theme===1;
  const picture=landscape(true);
  setLandscape(picture,dock,dock);
  const view=el('div','postcard');
  const place=el('div','place');
  place.append(el('span','',dock?'Muelle de Bruma':'Ferrocarril del Norte'),el('span','',worldTheme().clock));
  view.append(picture,place);
  copy.append(caption);
  if(!s?.single&&(u||mission))copy.append(courseProgress(u,mission));
  copy.append(title,goal,startButton);
  body.append(view,copy);
  if(other)body.append(other);
  body.append(dailyProgress());
  app.append(screen);
}

function mapBanner(title,completed,total,region){
  const label=el('div','line-name '+region);
  label.append(el('h2','',title),el('span','',completed+' / '+total));
  return label;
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
  line.append(mapBanner(missionTitle,book.unlocked,4,'port'));
  for(let i=0;i<(book.unlocked===4?5:4);i++){
    const allowed=bridgeReady() && i<=book.unlocked;
    const row=mapRow({
      title:missionSteps[i], detail:names[i], passed:i<book.unlocked, allowed, mark:'bridge',
      current:bridgeFirst()&&i===book.page,
      enter:()=>{
        if(allowed||!bridgeReady()){enterBridge(i);return;}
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

function revisitUnit(unit){
  if(!guias[unit.id])return enter(unit);
  const {body,dialog}=modal(unit.title);
  const destination=bridgeFirst()?'bridge':session()?'lesson':'map';
  const returnTitle=destination==='bridge'?missionSteps[book.page]:destination==='lesson'?byId(session().id).title:'Mapa';
  body.append(el('p','lead',unit.summary),el('p','note','Prueba los ejemplos y vuelve a «'+returnTitle+'» al terminar.'));
  body.append(primary('Repasar la base',()=>{
    dialog.close();
    state.page=destination;
    reviewGuide(unit.id);
  },'map-review'),btn('Repetir la lección completa','secondary',()=>{dialog.close();enter(unit);},'map-repeat'));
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
    const line=el('div','line-group');
    line.append(mapBanner(section.title,completed,members.length,section.id));
    for(const item of members){
      const allowed=available(item),current=!bridgeFirst()&&u?.id===item.id;
      const row=mapRow({
        title:item.title, current, allowed, passed:!!state.done[item.id],mark:item.exam?'flag':'play',
        detail:item.exam?'Prueba de dominio':current?lesson(item.id,state.lang).length+' retos':item.summary,
        enter:()=>current?resumeLesson():state.done[item.id]?revisitUnit(item):allowed?enter(item):infoCard(item)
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
  const due=dueReview(state);
  if(due && !session()?.single)body.append(reviewTicket(due));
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
    body.append(scene,el('p','lead','Empieza con Milo. Aquí aparecerán retos nuevos para recordar lo aprendido y reforzar los pasos difíciles.'),
      primary(session()?'Seguir practicando':'Empezar la primera lección',resumeLesson,'start-practice'));
  }
  if(state.done.decidir){
    body.append(ticket('Tú pones la prueba','Encuentra el fallo de la puerta','trace',()=>enter(byId('decidir'),4),'practice-door'));
  }
  if(state.done.pasos && !state.firstMessage){
    body.append(ticket('Tu primer mensaje','Escribe una orden para Milo','code',()=>enter(byId('pasos'),4),'practice-message'));
  }
  body.append(ticket('Faro Norte',beaconReady()?'Prueba tu regla con 2, 3 y 4 baterías':'Después de «Elige un camino»','beacon',
    ()=>beaconReady()?go('beacon'):beforeConditions('Antes del Faro Norte','En este laboratorio vas a probar una condición con tres cargas distintas.'),'beacon'));
  app.append(screen);
}

function gallery(){
  const screen=el('section','screen gallery-page');
  screen.append(el('h1','','Proyectos'));
  const body=pages(screen,'project-list');
  body.append(action('Escribir código libre','primary','code',laboratory,'sandbox'));
  if(state.firstMessage)body.append(ticket('Mi mensaje','«'+state.firstMessage+'»','code',()=>{
    const {body}=modal('Mi mensaje');
    const source=printLine(JSON.stringify(state.firstMessage),state.lang);
    const output=el('div','console-out');
    output.append(highlight(source));
    body.append(el('b','',languages[state.lang]),output,action('Paso a paso','secondary','trace',()=>explainProgram(source,state.lang),'my-message-trace'));
  },'my-message'));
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
  if(!rec.practice && unit.id==='pasos' && state.firstMessage){
    stage.lastElementChild.textContent=state.firstMessage;
    stage.lastElementChild.classList.toggle('long',state.firstMessage.length>14);
    body.append(el('p','lead','Ordenaste las instrucciones y ejecutaste tu primer mensaje. Puedes volver a verlo en Proyectos.'));
  }
  const badges=el('div','stats');
  badges.append(el('span','',rec.count+(rec.count===1?' ejercicio':' ejercicios')),el('span','',rec.earned?'+'+rec.earned+' XP':'Práctica'),el('span','',streak(state)+' '+(streak(state)===1?'día':'días')));
  body.append(badges);
  if(unit.award&&!rec.practice){
    const prize=el('article','prize');prize.append(icon('lab'),el('strong','',projects[unit.award].name),el('p','',projects[unit.award].about),btn('Abrir mi proyecto','text-button',()=>openProject(unit.award),'open-project'));
    body.append(prize);
  }
  if(unit.id==='decidir'&&rec.first&&next?.id==='voz'&&!bridgeDue()){
    const bridge=el('div','handoff');
    bridge.append(el('p','note','Este mismo plan se puede escribir en '+languages[state.lang]+'. Puedes cambiar el lenguaje arriba.'));
    const pair=el('div','bridge-example');
    pair.append(highlight('MOSTRAR "Hola"'),el('span','','↓'),highlight(printLine('"Hola"',state.lang)));
    bridge.append(pair);body.append(bridge);
  }
  if(unit.id==='caja'&&rec.first)body.append(el('p','note','Ya puedes avanzar a diseño de algoritmos.'));
  if(unit.id==='balance'&&rec.first)body.append(el('p','note','Ya puedes elegir entre desarrollo web y automatización de datos.'));
  if(rec.practice){
    const mission=bridgeFirst();
    const label=mission?'Volver a la misión':session()?'Volver a mi lección':'Volver a mi ruta';
    screen.append(primary(label,()=>turnPage(()=>{
      if(mission)enterBridge();
      else if(session())resumeLesson();
      else go('home');
    }),'next'));
    app.append(screen);closeArt=animate(canvas,unit.theme,'ok');
    return;
  }
  const choose=unit.id==='balance';
  const checkpoint=unit.id==='decidir'&&rec.first&&bridgeDue();
  screen.append(primary(choose?'Elegir especialidad':checkpoint?'Jugar la misión del puente':next&&rec.first?'Siguiente lección':'Ver mapa',()=>turnPage(()=>{
    if(choose)go('choice');
    else if(checkpoint)enterBridge();
    else if(next&&rec.first)enter(next);
    else go('map');
  }),'next'));
  app.append(screen);closeArt=animate(canvas,unit.theme,'ok');
}
function reviewPlace(){
  if(state.page==='map')return 'map';
  if(state.page==='bridge')return 'bridge/'+book.page;
  if(state.page==='lesson'&&session())return 'lesson/'+state.key+'/'+session().at;
  return '';
}
function reviewGuide(id){
  if(!guias[id]||!reviewPlace())return;
  state.review={id,place:reviewPlace(),draft:{}};
  persist();render();
}
function lessonBasis(unit,q){
  if(q.quoteDemo||q.kind==='message')return 'mensajes';
  if(q.box)return 'entradas';
  if(q.loopFlow)return 'bucle';
  if(q.flow && !unit.intro)return 'mapa';
  if(unit.id==='caja')return q.fn?'funciones':'rutas';
  if(unit.id==='balance')return q.kind==='write'?'suma':'pruebas';
  if(unit.id==='habito')return q.kind==='webcode'?'eventos':'html';
  if(unit.id==='reporte')return q.kind==='write'?'suma':'informe';
  return unit.id;
}
function render(newPage=true){
  const previous=app.dataset.page;
  closeArt();closeArt=()=>{};
  applyPreferences();
  app.replaceChildren();app.dataset.page=state.page;
  app.dataset.fit='full';
  header();
  const review=state.review;
  if(review && review.place===reviewPlace() && guias[review.id]){
    const label=state.page==='map'?'Volver al mapa':state.page==='bridge'?(book.page===3?'Volver al faro':'Volver al puente'):'Volver a mi ejercicio';
    closeArt=taller(app,review.id,review.draft,{persist,click,back:{label},finish:()=>{
      delete state.review;persist();render();
    }});
  }else if(state.page==='lesson'){
    const {s,unit,q}=active(state);
    if(s.preparation && !s.at && guias[unit.id]){
      closeArt=taller(app,unit.id,s.preparation,{persist,click,finish:()=>{
        s.preparation=null;persist();render();
      }});
    }else{
      const id=lessonBasis(unit,q);
      closeArt=lessonScreen(app,state,{render,persist,changeLang,click,basis:byId(id).title,review:()=>reviewGuide(id)});
    }
  }else if(state.page==='bridge')closeArt=bridgeScreen(app,book,{persistBook,click,resumeLesson,reviewGuide});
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
document.addEventListener('visibilitychange',()=>{
  if(document.hidden)return;
  applyPreferences();
  if(state.page==='home'&&visibleDay!==dayKey())render(false);
});
const desktop=matchMedia('(min-width: 541px)');
function backdrop(){
  const existing=document.querySelector('.mountain-window');
  if(!desktop.matches){existing?.remove();return;}
  if(existing)return;
  const sky=el('canvas','mountain-window');
  sky.width=460;sky.height=184;sky.setAttribute('aria-hidden','true');
  mountainWindow(sky);document.body.prepend(sky);
}
desktop.addEventListener('change',backdrop);
backdrop();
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
