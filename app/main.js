import {el,btn,action,primary,picker,avatar,icon,modal,inputBox,codeTools,explainProgram,highlight} from './ui.js?v=1.2.0';
import {lessonScreen} from './lesson.js?v=1.2.0';
import {byId,units,sections,nextUnit,unlocked,projects,lesson,languageLabel} from './route.js?v=1.2.0';
import {restore,save,active,start,dayKey,streak,display} from './play.js?v=1.2.0';
import {languages,run,show,completeSource,printLine} from './engine.js?v=1.2.0';
import {exportProject,report,csvExample,download} from './projects.js?v=1.2.0';
import {animate,scene,worldTheme} from './art.js?v=1.2.0';

const app=document.getElementById('app');
let storage;try{storage=localStorage;}catch{}
const state=restore(storage);
const nextLesson=()=>nextUnit(state.done,state.track,state.returning&&!state.followBase);
const available=unit=>unlocked(unit,state.done,state.returning);
// A new direct link can introduce the extra unit once without replacing older drafts.
if(location.pathname.endsWith('/logica.html')&&state.returning&&!state.done.pasos&&!state.sessions.pasos){
  start(state,'pasos');
}
let closeArt=()=>{},audioContext;
const persist=()=>{document.getElementById('warning').hidden=save(storage,state);};
function click(kind){
  if(!state.sound)return;
  try{
    audioContext??=new AudioContext();
    const ctx=audioContext,duration=kind==='yes'?.065:.035;
    if(ctx.state==='suspended')ctx.resume();
    const buffer=ctx.createBuffer(1,Math.floor(ctx.sampleRate*duration),ctx.sampleRate),data=buffer.getChannelData(0);
    for(let i=0;i<data.length;i++)data[i]=(Math.random()*2-1)*.15*(1-i/data.length)**3;
    const src=ctx.createBufferSource(),filter=ctx.createBiquadFilter();filter.type='lowpass';filter.frequency.value=kind==='no'?680:2600;
    src.buffer=buffer;src.connect(filter);filter.connect(ctx.destination);src.start();
  }catch{}
}
function go(page){state.page=page;click();persist();render();}
function changeLang(value){state.lang=value;persist();render(false);}
function enter(unit,index){
  if(!available(unit))return;
  if(unit.specialty)state.track=unit.track;
  start(state,unit.id,index);click();persist();render();
}
function header(){
  const h=el('header','homepage-bar'),word=el('div','wordmark','Lúmina'),total=el('span','xp',state.xp+' XP');
  word.prepend(avatar());total.prepend(icon('bolt'));
  const settings=action('','icon-only','gear',settingsSheet,'settings');settings.setAttribute('aria-label','Preferencias');
  h.append(word,total,settings);app.append(h);
}
function settingsSheet(){
  const {body}=modal('Preferencias');
  const lang=el('div','setting'),select=picker(state.lang,changeLang);select.querySelector('select').id='preference-language';lang.append(el('b','','Lenguaje de la base'),select);body.append(lang);
  const sound=el('label','setting','Sonidos al tocar');const toggle=el('input');toggle.type='checkbox';toggle.checked=state.sound;
  toggle.onchange=()=>{state.sound=toggle.checked;click('yes');persist();};sound.append(toggle);body.append(sound);
  body.append(el('p','note','Tus respuestas se guardan en este navegador. Puedes cambiar de lenguaje sin perder las lecciones que ya completaste.'));
  const p=el('p','note','Los ejercicios ejecutan las instrucciones que has aprendido. En Proyectos puedes descargar código fuente y probarlo por tu cuenta.');body.append(p);
}
function nav(){
  const menu=el('nav','bottom');menu.setAttribute('aria-label','Menú principal');
  for(const [id,label,type] of [['home','Mi ruta','route'],['practice','Practicar','practice'],['gallery','Proyectos','lab']]){
    const link=action(label,'nav-link',type,()=>go(id),id);
    if(state.page===id)link.setAttribute('aria-current','page');menu.append(link);
  }app.append(menu);
}
function infoCard(u){
  const {body}=modal(u.title);
  const requirement=byId(u.previous)?.title;
  body.append(el('p','lead',u.summary),el('p','note','Para desbloquearla completa «'+requirement+'».'));
  const list=el('ul','preview-list');
  for(const q of lesson(u.id,state.lang))list.append(el('li','',q.prompt));
  body.append(list);
}
function chooseTrack(track){
  if(!state.done.balance)return;
  state.track=track;go('home');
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
function home(){
  header();
  const body=el('div','page-body'),u=nextLesson();
  const hero=el('section','route-hero'),text=el('div','hero-copy');
  const count=state.days[dayKey()]||0,days=streak(state);
  text.append(el('span','eyebrow','Hoy · '+count+(count===1?' ejercicio':' ejercicios')+' · '+days+(days===1?' día':' días')+' de racha'));
  if(u){
    text.append(el('h1','',u.title),el('p','',u.summary));
    hero.append(text,primary(state.sessions[u.id]?'Continuar aprendiendo':'Empezar lección',()=>enter(u),'start'));
  }else{
    text.append(el('h1','',state.track?'¡Proyecto terminado!':'Elige una especialidad'),el('p','',state.track?'Abre el reto de portafolio al final de tu ruta o elige otra especialidad.':'Ya superaste las dos pruebas de dominio.'));
    hero.append(text,primary('Explorar especialidades',()=>go('choice'),'specialties'));
  }
  const region=worldTheme(u?.theme||0),strip=el('div','route-landscape'),canvas=el('canvas','scene');
  canvas.setAttribute('aria-hidden','true');
  strip.append(canvas,el('span','world-label',region.label+' · '+region.clock));
  hero.append(strip);scene(canvas,region.region,'idle',17,region);
  body.append(hero);
  if(state.returning&&!state.done.decidir){
    const alternative=nextUnit(state.done,state.track,!!u?.intro);
    if(alternative&&alternative.id!==u?.id){
      const caption=alternative.intro?'Antes del código · ':'Retomar · ';
      body.append(action(caption+alternative.title,'secondary resume-route',alternative.intro?'book':'play',()=>enter(alternative),'alternate'));
    }
  }
  const label=el('div','section-heading');label.append(el('h2','','Mi ruta'),picker(state.lang,changeLang));body.append(label);
  for(const section of sections){
    const specialty=['web','data'].includes(section.id);
    if(specialty&&section.id!==state.track)continue;
    const members=units.filter(x=>x.track===section.id),completed=members.filter(x=>state.done[x.id]).length;
    const group=el('details','route-group');group.open=u?.track===section.id||(!u&&state.track===section.id);
    const cap=el('summary','route-caption');cap.append(el('strong','',section.title),el('span','',completed+' / '+members.length),icon('down'));
    group.append(cap);
    for(const item of members){
      const passed=!!state.done[item.id],allowed=available(item);
      const entry=btn('','unit '+(passed?'done':allowed?'next':'locked'),()=>allowed?enter(item):infoCard(item));entry.dataset.unit=item.id;
      const mark=el('i');mark.append(icon(passed?'check':!allowed?'lock':item.exam?'flag':'play'));
      const copy=el('span','unit-copy');copy.append(el('b','',item.title),el('small','',item.exam?'Prueba de dominio':lesson(item.id,state.lang).length+' ejercicios · '+languageLabel(item,state.lang)));
      entry.append(mark,copy);if(item.award)entry.append(icon('lab'));group.append(entry);
    }
    body.append(group);
    if(specialty&&completed===members.length)body.append(portfolioCard(section.id));
  }
  const station=el('aside','station-link'),stationCopy=el('div');
  const notebook=el('a','secondary','Abrir cuaderno');
  notebook.href='./cuaderno/';
  const practiceLink=el('a','text-button','Práctica libre en Estación 03');
  practiceLink.href='./estacion-03.html';
  stationCopy.append(el('span','eyebrow','Condicionales · 4 hojas'),el('h3','','Cuaderno de guardia'),el('p','note','Predice si bajará el puente, completa su diagrama y escribe la regla que enciende el faro.'));
  station.append(stationCopy,notebook,practiceLink);body.append(station);
  const specialties=el('div','section-heading');specialties.append(el('h2','','Especialidades'));
  if(state.done.balance)specialties.append(btn('Elegir','text-button',()=>go('choice'),'specialties'));body.append(specialties);
  const cards=el('div','careers');trackCards(cards);body.append(cards);
  app.append(body);nav();
}
function practice(){
  header();const body=el('div','page-body');
  body.append(el('h1','','Práctica'),el('p','lead','Refuerza una idea con datos distintos o vuelve a jugar una lección completa.'));
  const difficult=Object.values(state.practice).sort((a,b)=>b.misses-a.misses);
  if(difficult.length){
    body.append(el('h2','group-title','Para reforzar'));
    for(const item of difficult){
      const u=byId(item.id);if(!u)continue;
      const q=lesson(item.id,state.lang,(state.visits[item.id]||0)+1)[item.index];
      body.append(action(q.prompt,'practice-row','practice',()=>enter(u,item.index)));
    }
  }
  const done=units.filter(u=>state.done[u.id]);
  if(!done.length&&!difficult.length){
    const p=el('div','empty');p.append(avatar('idle'),el('h3','','Tu primera práctica te espera'),el('p','','Al completar una lección podrás repetirla con nuevas entradas.'),primary('Empezar',()=>enter(nextLesson()||byId('pasos')),'start'));body.append(p);
  }else if(done.length){
    body.append(el('h2','group-title','Lecciones que ya resolviste'));
    for(const u of done)body.append(action(u.title,'practice-row','check',()=>enter(u)));
  }
  app.append(body);nav();
}
function gallery(){
  header();const body=el('div','page-body');
  body.append(el('h1','','Mis proyectos'),el('p','lead','Abre lo que construiste, cambia los datos y descarga el código.'));
  body.append(action('Escribir un programa libre','secondary lab-link','code',()=>laboratory(),'sandbox'));
  for(const [id,item] of Object.entries(projects)){
    const solved=state.gallery[id],unit=units.find(u=>u.award===id);
    const card=el('article','project'+(solved?' complete':''));
    const mark=el('span','project-icon');mark.append(icon(solved?'code':'lock'));
    const details=el('div');details.append(el('h3','',item.name),el('p','',item.about));
    const link=btn(solved?'Abrir proyecto →':'En «'+unit.title+'»','text-button',()=>solved?openProject(id):available(unit)?enter(unit):infoCard(unit));
    link.dataset.project=id;details.append(link);card.append(mark,details);body.append(card);
  }
  app.append(body);nav();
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
  const code=el('details','example');code.append(el('summary','','Ver archivo completo'),highlight(file.text));
  body.append(code,action('Descargar '+file.name,'primary','save',()=>download(file),'download'));
}
function choice(){
  if(!state.done.balance){go('home');return;}
  header();const body=el('div','page-body');
  body.append(el('span','eyebrow','Base común superada'),el('h1','','Elige tu siguiente proyecto'),el('p','lead','Las dos especialidades están abiertas. Puedes cambiar de ruta cuando quieras.'));
  const cards=el('div','careers');trackCards(cards);body.append(cards);app.append(body);nav();
}
function summary(){
  const rec=state.summary;if(!rec){go('home');return;}
  const unit=byId(rec.id),next=nextLesson();
  const screen=el('section','summary-page'),stage=el('div','scene-wrap');
  const canvas=el('canvas','scene');stage.append(canvas,el('span','speech','¡Vamos!'));
  screen.append(stage,el('span','eyebrow',rec.practice?'Repaso completado':unit.exam?'Prueba superada':'Lección completada'),el('h1','',unit.title));
  const badges=el('div','stats');
  badges.append(el('span','',rec.count+(rec.count===1?' ejercicio':' ejercicios')),el('span','',rec.earned+' XP'),el('span','',streak(state)+' '+(streak(state)===1?'día':'días')));
  screen.append(badges);
  if(unit.award&&!rec.practice){
    const prize=el('article','prize');prize.append(icon('lab'),el('strong','',projects[unit.award].name),el('p','',projects[unit.award].about),btn('Abrir mi proyecto','text-button',()=>openProject(unit.award),'open-project'));
    screen.append(prize);
  }
  if(unit.id==='decidir'&&rec.first&&next?.id==='voz'){
    const bridge=el('div','handoff');
    bridge.append(el('p','note','Ya escribiste un plan con palabras. Elige cómo quieres escribir la misma idea en código.'),picker(state.lang,changeLang));
    const pair=el('div','bridge-example');
    pair.append(highlight('MOSTRAR "Hola"'),el('span','','↓'),highlight(printLine('"Hola"',state.lang)));
    bridge.append(pair);screen.append(bridge);
  }
  if(unit.id==='caja'&&rec.first)screen.append(el('p','note','Ya puedes avanzar a diseño de algoritmos.'));
  if(unit.id==='balance'&&rec.first)screen.append(el('p','note','Ya puedes elegir entre desarrollo web y automatización de datos.'));
  const choose=unit.id==='balance'&&!rec.practice;
  screen.append(primary(choose?'Elegir especialidad':next&&rec.first?'Siguiente lección':'Ver mi ruta',()=>{
    if(choose)go('choice');else if(next&&rec.first)enter(next);else go('home');
  },'next'),action('Mi ruta','text-button','route',()=>go('home'),'route'));
  app.append(screen);closeArt=animate(canvas,unit.theme,'ok');
}
function render(reset=true){
  closeArt();app.replaceChildren();app.dataset.page=state.page;
  if(state.page==='lesson')closeArt=lessonScreen(app,state,{render,persist,go,changeLang,click});
  else if(state.page==='home')home();
  else if(state.page==='choice')choice();
  else if(state.page==='practice')practice();
  else if(state.page==='gallery')gallery();
  else summary();
  if(reset)window.scrollTo(0,0);
}
if(state.page==='lesson')active(state);
render();persist();
if('serviceWorker' in navigator&&location.protocol!=='file:'&&!navigator.serviceWorker.controller){
  navigator.serviceWorker.register('./sw.js',{updateViaCache:'none'}).catch(()=>{});
}
