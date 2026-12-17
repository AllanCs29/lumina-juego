import {exampleFor,runExample} from './ejemplos.js?v=1.7.0';
import {doorExercise} from './puerta.js?v=1.7.0';
import {doorValues} from './pruebas.js?v=1.7.0';
import {languages,printLine} from './engine.js?v=1.7.0';
import {turnPage,el,btn,modal,action,primary,progress,avatar,highlight,inputBox,flowLabel,codeTools,playback,explainProgram,functionHeader,icon} from './ui.js?v=1.7.0';
import {orders,trailResult} from './foundations.js?v=1.7.0';
import {jewel,animate,animateTrail,worldTheme} from './art.js?v=1.7.0';
import {active,advance,display,describeInput,isIncrement,moves,pathFor,searchState,program,resultAt,shuffle,submit} from './play.js?v=1.7.0';
import {fitScreen,pages} from '../cuaderno/encuadre.mjs?v=1.7.0';

function world(stage,unit,q,d){
  const face=d.result?(d.result.ok?'ok':'miss'):'idle';
  const canvas=el('canvas','scene');canvas.width=216;canvas.height=102;
  canvas.setAttribute('aria-label','Milo en '+worldTheme(unit.theme).label);
  const speech=el('output','speech');speech.setAttribute('aria-live','polite');
  let text='…';
  if(q.kind==='message')text=d.result?.ok?display(resultAt(q,d).value,q.lang):'…';
  else if(q.kind==='predict'&&(!d.choice||(!d.result?.ok&&d.attempts<2)))text='?';
  else if(q.kind==='build'&&!q.cases)text=q.flow&&d.result?.ok?(q.loopFlow?'Plan listo':String(2*q.flowValue)):'…';
  else if((q.kind==='piece'&&d.choice)||q.kind==='predict'||q.kind==='build'&&d.picks.length){
    const r=resultAt(q,d,d.result?.caseAt||0);
    if(!r.error)text=display(r.value,q.lang);
    else if(d.result)text='¿…?';
  }
  speech.textContent=text;speech.classList.toggle('long',text.length>14);
  stage.append(canvas,speech);
  return ()=>animate(canvas,unit.theme,face);
}
function taskLabel(q,unit){
  if(q.kind==='message')return 'Ejecuta una orden';
  if(q.kind==='probe')return 'Prueba y repara';
  if(q.kind==='predict')return q.code.includes('return ')?'Predice el valor':'Predice la salida';
  if(q.kind==='piece')return q.lang==='pseudo'?'Completa la instrucción':'Completa el código';
  if(q.kind==='write')return q.lang==='pseudo'?'Escribe en pseudocódigo':q.fn?'Escribe la función':'Escribe el código';
  if(q.kind==='build')return q.flow?'Construye el diagrama':q.trail||q.git?'Ordena los pasos':'Ordena las instrucciones';
  if(q.kind==='trail')return q.mode==='guess'?'Predice el resultado':'Da una instrucción';
  if(q.kind==='trailPlan')return 'Crea tu algoritmo';
  if(q.kind==='visual')return 'Completa y observa el cambio';
  return unit.title;
}
function examplePair(pair){
  const sample=el('aside','example-pair');
  const instruction=el('div'),result=el('div');
  instruction.append(el('small','','Ejemplo de instrucción'),el('code','',pair[0]));
  result.append(el('small','','En pantalla'),el('strong','',pair[1]));
  sample.append(instruction,icon('arrow'),result);
  return sample;
}
function iceOrders(q,d){
  if(q.kind!=='trail')return d.picks;
  if(!d.choice)return [];
  return q.mode==='guess'?q.plan:[d.choice];
}
function putTrail(container,q,d,through){
  const scene=el('div','trail-scene'),canvas=el('canvas','scene'),labels=el('div','trail-labels');
  const guessing=q.mode==='guess',target=guessing?null:q.goal;
  const plan=iceOrders(q,d),steps=plan.slice(0,through);
  const {at,grabbed}=trailResult(q,steps);
  // Picking up a crystal takes a step too, even though Milo stays on the same floe.
  const positions=[q.start,...steps.map((_,i)=>trailResult(q,steps.slice(0,i+1)).at)];
  const complete=steps.length===plan.length;
  const face=complete&&d.result?(d.result.ok?'ok':'miss'):'idle';
  const collected=grabbed||complete&&q.mode==='walk'&&d.result?.ok;
  const letters=['A','B','C'];
  canvas.setAttribute('role','img');
  canvas.setAttribute('aria-label','Milo está en '+letters[at]+(target!==null&&!collected?'. Cristal en '+letters[target]:''));
  for(let i=0;i<3;i++)labels.append(el('span',i===at?'on-ice':'',letters[i]));
  scene.append(canvas,labels);container.append(scene);
  if(guessing&&through===undefined){
    const plan=el('div','given-plan');
    q.plan.forEach((step,i)=>plan.append(el('span','',(i+1)+' · '+step)));
    container.append(plan);
  }
  const from=through!==undefined?Math.max(0,through-1):d.result?0:Math.max(0,steps.length-1);
  return ()=>animateTrail(canvas,positions,target,face,collected,(step,finished)=>{
    [...labels.children].forEach((label,i)=>label.classList.toggle('on-ice',i===positions[step]));
    const commands=scene.parentElement.querySelectorAll('.given-plan span,.plan-slots .filled,.placed');
    commands.forEach((node,i)=>node.classList.toggle('running',!finished&&step===i));
  },from);
}
function explainTrail(q,d){
  const {dialog,body}=modal('Los pasos de Milo');
  const commands=iceOrders(q,d);
  const instructions=['Mover a la izquierda','Mover a la derecha','Recoger el cristal'];
  const nodes=['Inicio · '+('ABC'[q.start]),...commands.map(s=>instructions[orders.indexOf(s)]),'Fin · '+('ABC'[trailResult(q,commands).at])];
  const board=el('div'),path=el('div','ice-path');
  const player=playback(dialog,draw);
  let stop=()=>{},previous=-1;
  dialog.addEventListener('close',()=>stop());
  nodes.forEach((label,i)=>{
    const type=i===0||i===nodes.length-1?'terminal':'process';
    path.append(btn(label,'flow-shape '+type,()=>player.go(i)));
  });
  body.append(board,el('p','note','Los óvalos marcan el inicio y el fin. Cada rectángulo es una orden. Toca un paso para verlo.'),path,el('div'));
  function draw(i){
    if(previous!==i){
      previous=i;stop();
      board.replaceChildren();
      stop=putTrail(board,q,d,i)();
      [...path.children].forEach((node,n)=>{
        if(n===i)node.setAttribute('aria-current','step');
        else node.removeAttribute('aria-current');
      });
    }
    body.lastElementChild.replaceWith(player.controls(nodes.length));
    fitScreen(path);
  }
  player.go(0);
}
function gridView(q,d){
  const box=el('div','board-wrap'),grid=el('div','board'),p=pathFor(q,d.picks);
  const here=p.path.at(-1);
  for(let y=0;y<3;y++)for(let x=0;x<3;x++){
    const cell=el('div','cell');
    if(p.walls.some(a=>a[0]===x&&a[1]===y))cell.append(el('i','rock'));
    else if(here[0]===x&&here[1]===y){
      const milo=avatar(p.reached?'ok':'idle');
      const from=p.path.at(-2);
      if(from){
        milo.style.setProperty('--dx',from[0]-x);
        milo.style.setProperty('--dy',from[1]-y);
        milo.classList.add('hop');
      }
      cell.append(milo);
    }
    else if(p.goal[0]===x&&p.goal[1]===y)cell.append(el('i','crystal'));
    else if(p.path.some(a=>a[0]===x&&a[1]===y))cell.append(el('i','trail'));
    grid.append(cell);
  }
  const dirs=d.picks.map(k=>moves[k][3]).join('  ')||'· · ·';
  const info=el('div','board-info');info.append(el('b','',dirs),el('span','',d.picks.length+' / '+q.steps+' pasos'));
  box.append(grid,info);return box;
}
function searchView(q,d,move){
  const p=searchState(q,d.picks),card=el('div','search-board'),row=el('div','search-row');
  const label=el('span','eyebrow','Objetivo · '+q.target+'   /   Intentos · '+d.picks.length+' de 3');
  q.values.forEach((value,index)=>{
    const disabled=index<p.low||index>p.high;
    const cell=btn(value,'search-item'+(p.found&&value===q.target?' located':''),()=>move(index));
    cell.disabled=disabled||p.found;cell.dataset.pos=index;
    cell.setAttribute('aria-label',value+', posición '+index+(disabled?', descartado':''));
    row.append(cell);
  });
  const result=el('p','search-hint',p.comparison||'Comienza en el centro de las siete casillas.');
  result.setAttribute('aria-live','polite');card.append(label,row,result);return card;
}
function introductoryExample(lang,changeLang){
  const {body,dialog}=modal('Un mensaje, tres lenguajes');
  body.append(el('p','lead','Un programa es una lista de instrucciones. Estos tres programas le piden a Milo lo mismo. Los tres muestran «Sol».'));
  for(const [id,name] of Object.entries(languages)){
    const b=btn('','lang-sample'+(lang===id?' current':''),()=>{dialog.close();changeLang(id);});
    b.dataset.language=id;
    b.append(el('strong','',name+(id===lang?' · En uso':'')),highlight(printLine('"Sol"',id)));body.append(b);
  }
  body.append(el('p','note','Si es tu primera vez, puedes empezar con Python. Toca un ejemplo para elegirlo. Puedes cambiar de lenguaje en cualquier momento.'));
}
function webPreview(q,d,refresh,act){
  const card=el('section','web-card');
  const title=el(q.preview==='title'&&d.choice?d.choice:'h2','',q.title||'Mi hábito');
  const counter=el('output','',d.web),goal=q.goal||3;
  const control=el(q.preview==='button'&&d.choice?d.choice:'button','demo-btn',q.controlText||'Sumar');
  const progress=el('progress');progress.max=goal;progress.value=d.web;progress.setAttribute('aria-label','Avance de la meta');
  if(control.tagName==='BUTTON')control.type='button';
  const info=el('p','',d.web>=goal?'¡Meta cumplida!':'Meta de hoy · '+goal);
  card.append(title);
  if(q.preview==='title')return card;
  if(q.preview==='button'||q.markup){
    if(q.markup&&d.picks.join('')!==q.answer||!q.markup&&!d.choice)card.append(el('code','',d.picks.join('')||'…'));
    else{
      card.append(control);
      if(control.tagName==='BUTTON')control.onclick=()=>{control.textContent='¡Funciona!';};
    }
    return card;
  }
  if(q.preview==='selector'){
    control.style.background='#e1e0e9';control.style.color='#25254b';
  }
  if(q.preview==='selector'&&d.choice){
    const selected=d.choice==='button'?control:d.choice==='h1'?title:info;
    selected.style.background='#5945dd';selected.style.color='white';
  }
  if(q.preview==='color')control.style.color=d.choice||'#d3cffc';
  if(q.preview==='radius')control.style.borderRadius=d.choice||'0px';
  if(q.preview==='target'){counter.textContent=goal;progress.value=goal;info.textContent=d.choice==='>='?'¡Meta cumplida!':'Meta de hoy · '+goal;}
  const actions=el('div','demo-actions');
  function update(n,reset=false){
    if(q.kind==='webtest'){
      d.web=n;
      if(d.phase===0&&n>=goal)d.phase=1;
      else if(d.phase===1&&reset)d.phase=2;
      else if(d.phase===2&&n===1)d.phase=3;
      if(d.phase===3){act();return;}
      refresh();return;
    }
    counter.textContent=String(n);progress.value=n;info.textContent=n>=goal?'¡Meta cumplida!':'Meta de hoy · '+goal;
  }
  if(['event','increment','content'].includes(q.preview)||q.kind==='webtest'||q.kind==='webcode'){
    if(q.kind==='visual'&&!d.choice)control.disabled=true;
    control.onclick=()=>{
      if(q.kind==='visual'&&d.choice&&!d.result){
        d.web=d.choice===q.answer?1:q.preview==='increment'&&d.choice==='veces - 1'?-1:0;
        act();return;
      }
      if(q.kind==='webtest'&&d.result?.ok)return;
      const prev=Number(counter.textContent);
      if(q.kind==='webcode'&&!isIncrement(d.text))return update(0);
      if(q.preview==='event'&&d.choice!=='click'||q.preview==='content'&&d.choice!=='textContent')return update(prev);
      if(q.preview==='increment'&&d.choice!=='veces + 1')return update(d.choice==='veces - 1'?prev-1:0);
      update(prev+1);
    };
    actions.append(control,btn('Reiniciar','demo-reset',()=>{if(!d.result?.ok||q.kind!=='webtest')update(0,true);},'reset-demo'));
  }else{control.tabIndex=-1;control.setAttribute('aria-disabled','true');actions.append(control);}
  card.append(counter,progress,info,actions);return card;
}
function dragPiece(chip,container,onMove){
  let start;
  chip.addEventListener('pointerdown',e=>{if(e.isPrimary&&e.button===0){start={x:e.clientX,y:e.clientY};chip.setPointerCapture?.(e.pointerId);}});
  chip.addEventListener('pointermove',e=>{
    if(!start||Math.hypot(e.clientX-start.x,e.clientY-start.y)<7)return;
    start.drag=true;chip.classList.add('dragging');chip.style.transform='translate('+(e.clientX-start.x)+'px,'+(e.clientY-start.y)+'px)';
  });
  function end(e){
    const was=start?.drag;start=null;chip.style.transform='';chip.classList.remove('dragging');
    if(!was||e.type!=='pointerup')return;
    const r=container.getBoundingClientRect();
    chip.addEventListener('click',evt=>{evt.preventDefault();evt.stopImmediatePropagation();},{once:true,capture:true});
    if(e.clientX<r.left-12||e.clientX>r.right+12||e.clientY<r.top-22||e.clientY>r.bottom+22)return;
    const children=[...container.querySelectorAll('.placed')].filter(b=>b!==chip);
    const spot=children.findIndex(child=>{const b=child.getBoundingClientRect();return e.clientY<b.top||e.clientY<=b.bottom&&e.clientX<b.left+b.width/2;});
    onMove(spot<0?children.length:spot);
  }
  chip.onpointerup=end;chip.onpointercancel=end;
}
export function lessonScreen(app,state,{render,persist,changeLang,click,basis,review}){
  const {s,d,q,unit,item}=active(state);
  const locked=!!d.result?.ok;
  const demo=exampleFor(s.id,item.index,q.lang);
  const untouched=!d.result && !d.attempts && !d.choice && !d.pending && !d.picks.length && (!item.again||s.single);
  if(demo&&!locked&&(d.walk>=0 || (d.walk===undefined && untouched))){
    return teach(app,demo,q,d,{click,persist,render});
  }
  const section=el('section','screen lesson-page');
  section.dataset.kind=q.kind;
  section.classList.toggle('solved',locked);
  const bar=progress(item.again?'Repaso':taskLabel(q,unit),s.at+1,s.items.length,s.at+Number(locked));
  if(!locked&&d.attempts<2){
    if(demo)bar.append(action('Ejemplo','text-button','book',()=>{
      d.walk=0;d.revisiting=true;click();refresh();
    },'revisit-example'));
    else bar.append(action('Repasar','text-button','book',review,'review-base'));
  }
  section.append(bar);
  const body=pages(section,'lesson-body'),top=el('div','lesson-heading');
  const title=el('h1','',q.prompt);title.id='task-title';
  top.append(title);
  if(!locked)top.append(el('p','lead',q.tip));
  body.append(top);
  if(q.examplePair&&!d.choice)body.append(examplePair(q.examplePair));
  if(q.examplePair)section.classList.add('contrast-lesson');
  const working=body,more=el('div','small-tools');
  let launch=()=>()=>{};
  function refresh(){persist();render(false);}
  function judge(){
    if(d.result?.ok)return;
    const res=submit(state);
    const crystal=q.trail||q.kind==='trailPlan'||q.kind==='trail'&&q.mode==='walk';
    click(res.ok?(crystal?'crystal':'yes'):'no');persist();render(false);
  }
  function edit(){d.result=null;persist();}
  function choose(choice){
    if(locked)return;
    d.choice=choice;d.web=0;
    if(q.kind==='visual'&&['event','increment','content'].includes(q.preview)){
      edit();refresh();return;
    }
    judge();
  }
  // A selection is a draft. Only a deliberate check executes it or counts a miss.
  const actsOnScene=q.kind==='visual'&&['event','increment','content'].includes(q.preview);
  const selectable=q.kind==='trail'?q.mode==='guess':!!q.choices&&!actsOnScene;
  const picked=d.pending??d.choice;
  function selectAnswer(value){
    if(!selectable)return choose(value);
    if(locked)return;
    d.pending=value;d.choice='';d.result=null;click('piece');refresh();
  }
  function optionState(button,value){
    const selected=picked===value;
    button.disabled=locked;button.dataset.choice=value;
    button.setAttribute('aria-pressed',String(selected));
    if(selected)button.classList.add(locked?'right':d.result?'wrong':'selected');
  }
  const context=q.cases?.[d.result?.caseAt||0]?.[0]||q.input||{};
  const input=describeInput(context,q.lang);
  if(input)body.append(el('div','input-line',q.box&&q.input?.nombre?'La persona escribe «'+q.input.nombre+'»':'Entrada · '+input));
  const foot=el('div','lesson-footer');
  if(q.kind==='probe'){
    launch=doorExercise({q,d,body,foot,heading:top,title,click,refresh,judge});
  }else if(q.kind==='message'){
    const picture=el('div','scene-wrap');
    launch=world(picture,unit,q,d);
    const source=el('div','code-panel');
    const updateSource=()=>source.replaceChildren(highlight(d.text.trim()?program(q,d):'MOSTRAR "…"'));
    updateSource();
    body.append(picture,source);
    if(!locked){
      const label=el('label','message-label','¿Qué dirá Milo?');
      const field=el('input','message-field');
      field.id='first-message';field.maxLength=28;field.value=d.text;
      field.placeholder='Por ejemplo, '+q.sample;field.enterKeyHint='go';field.autocomplete='off';
      const execute=action('Ejecutar mi mensaje','primary','play',()=>{field.blur();judge();},'run-message');
      execute.disabled=!field.value.trim();
      field.oninput=()=>{
        d.text=field.value;edit();updateSource();
        execute.disabled=!field.value.trim();
      };
      field.onkeydown=event=>{
        if(event.key==='Enter'&&!event.isComposing){event.preventDefault();execute.click();}
      };
      label.append(field);body.append(label);
      foot.append(execute);
    }else{
      const example=el('div','message-source');
      example.append(el('small','','La misma orden en '+languages[state.lang]),highlight(printLine(JSON.stringify(d.text.trim()),state.lang)));
      body.append(example);
    }
  }else if(q.kind==='trail'||q.kind==='trailPlan'){
    launch=putTrail(working,q,d);
    const bank=el('div','word-bank trail-controls');
    if(q.kind==='trail'){
      const options=q.mode==='guess'?['A','B','C']:orders.slice(0,2);
      for(const choice of options){
        const opt=btn(choice,'option',()=>selectAnswer(choice));
        optionState(opt,choice);
        bank.append(opt);
      }
    }else{
      const list=el('div','plan-slots');
      for(let i=0;i<q.steps;i++)list.append(el('span',d.picks[i]?'filled':'',d.picks[i]||String(i+1)));
      working.append(list);
      orders.forEach((command,i)=>{
        const b=btn(command,'option',()=>{
          if(locked||d.picks.length>=q.steps)return;
          d.picks.push(command);
          if(d.picks.length===q.steps||trailResult(q,d.picks).problem)judge();
          else{edit();click('step');refresh();}
        });
        b.dataset.order=i;b.disabled=locked||d.picks.length>=q.steps||!!d.result;bank.append(b);
      });
      if(d.picks.length&&!locked){
        more.append(action('Deshacer','text-button','undo',()=>{d.picks.pop();edit();refresh();},'undo'));
        more.append(action('Reiniciar','text-button','practice',()=>{d.picks=[];edit();refresh();},'reset-plan'));
      }
    }
    working.append(bank);
  }else if(q.kind==='search'){
    working.append(searchView(q,d,pos=>{
      if(locked)return;
      d.picks.push(pos);
      const p=searchState(q,d.picks);
      if(p.invalid){submit(state);d.picks.pop();click('no');refresh();}
      else if(p.found)judge();
      else{edit();click();refresh();}
    }));
  }else if(q.kind==='grid'){
    working.append(gridView(q,d));
    const directions=el('div','dpad');
    for(const key of ['left','up','down','right']){
      const [, ,label,arrow]=moves[key],b=btn(arrow,'dir',()=>{
        if(d.result?.ok)return;
        d.picks.push(key);const p=pathFor(q,d.picks);
        if(p.invalid||p.reached||d.picks.length===q.steps){
          if(p.invalid){submit(state);d.picks.pop();click('no');refresh();}
          else judge();
        }else{edit();click('step');refresh();}
      });
      b.dataset.move=key;b.setAttribute('aria-label',label);b.disabled=locked||d.picks.length>=q.steps;directions.append(b);
    }
    const undo=action('Deshacer','text-button','undo',()=>{d.picks.pop();edit();refresh();},'undo');
    undo.disabled=locked||!d.picks.length;working.append(directions,undo);
  }else if(q.kind==='write'||q.kind==='webcode'){
    const box=el('div','editor-box');
    const live=el('output','live-result',''),side=el('div','live-panel');
    const face=avatar(locked?'ok':d.result?'miss':'idle');side.append(face,live);
    const update=()=>{
      const result=resultAt(q,d,d.result?.caseAt||0);
      const multiple=!q.fn&&result.out.length>1;
      live.textContent=result.error?'Esperando una instrucción completa…':multiple?'Salida\n'+result.out.map(line=>display(line,q.lang)).join('\n'):(q.fn?'Devuelve · ':'Salida · ')+display(result.value,q.lang);
      live.classList.toggle('waiting',!!result.error);
    };
    const editor=inputBox(d.text,q.lines||2,text=>{
      d.text=text;edit();
      document.getElementById('feedback')?.remove();
      if(q.kind!=='webcode')update();
    });
    editor.disabled=locked;editor.id='source';editor.placeholder=q.fn?'Escribe aquí el cuerpo de la función…':'Escribe aquí…';
    if(q.fn)box.append(el('div','signature',functionHeader(q)));
    box.append(editor);if(q.fn&&q.lang!=='py')box.append(el('div','signature','}'));
    if(!locked){
      if(unit.id==='mensajes')editor.placeholder='Tu instrucción completa';
      box.append(codeTools(editor,q.lang,unit.id==='mensajes'));
    }
    if(q.kind==='webcode')working.append(webPreview(q,d,refresh,judge));
    else{update();working.append(side);}
    working.append(box);
    if(q.example&&!locked){
      more.append(action('Ejemplo','text-button','book',()=>{
        if(!d.showExample){d.showExample=true;persist();}
        const {body:sample}=modal(q.lang==='pseudo'?'Ejemplo en pseudocódigo':'Ejemplo de sintaxis');
        sample.append(el('p','lead',q.tip),highlight(q.example));
      },'example'));
    }
  }else if(q.kind==='webtest'){
    working.append(webPreview(q,d,refresh,judge));
    const milestones=el('div','milestones');
    ['Llegar a la meta','Reiniciar','Sumar de nuevo'].forEach((label,i)=>{
      const item=el('span',d.phase>i?'passed':d.phase===i?'next':'',label);item.prepend(icon(d.phase>i?'check':'flag'));milestones.append(item);
    });working.append(milestones);
  }else if(q.kind==='build'){
    const form=q.trail?' route-steps':q.sep==='\n'?' full-lines':'';
    const zone=el('div','assembly'+(q.flow?' flow-assembly':'')+form);
    const bank=el('div','word-bank'+form);
    const stage=el('div','scene-wrap');
    if(q.trail)launch=putTrail(working,q,d);
    else if(q.markup)working.append(webPreview(q,d,refresh,judge));
    else if(!q.flow&&!q.git){launch=world(stage,unit,q,d);working.append(stage);}
    if(q.flow)zone.append(flowLabel('Inicio','terminal'));
    function move(word,from,to){
      if(locked)return;
      if(from!==null)d.picks.splice(from,1);
      d.picks.splice(to,0,word);edit();
      if(q.trail&&d.picks.length===q.words.length)judge();else{click(q.trail?'step':'piece');refresh();}
    }
    d.picks.forEach((word,i)=>{
      const b=btn(q.flow?'':word,'placed',()=>{d.picks.splice(i,1);edit();refresh();});
      if(q.flow){
        const shape=word.startsWith('¿')?'diamond':/^(Leer|Mostrar|Devolver)/i.test(word)?'io':'process';
        b.append(flowLabel(word,shape));
        b.style.setProperty('--step',i);
      }
      b.disabled=locked;b.dataset.placed=i;
      dragPiece(b,zone,to=>move(word,i,to));zone.append(b);
    });
    if(q.trail){
      for(let i=d.picks.length;i<q.words.length;i++)zone.append(el('span','slot-empty','Paso '+(i+1)));
    }else if(d.picks.length<q.words.length)zone.append(el('span','slot-empty','Paso '+(d.picks.length+1)+' de '+q.words.length));
    if(q.flow){
      if(q.loopFlow&&locked){
        zone.classList.add('loop-complete');
        const group=el('div','flow-repeat');
        const parts=[...zone.querySelectorAll('.placed')];
        group.append(el('div','decision-yes','Sí ↓'),parts[2],parts[3],el('span','repeat-label','↩ Volver a la pregunta'));
        parts[1].after(group,el('div','decision-no','No ↓'));
      }
      zone.append(el('span','flow-down','↓'),flowLabel('Fin','terminal'));
    }
    for(const word of shuffle(q.words,unit.id+s.at+item.seed)){
      if(d.picks.includes(word))continue;
      const b=btn(word,'tile',()=>move(word,null,d.picks.length));
      b.dataset.word=word;dragPiece(b,zone,to=>move(word,null,to));bank.append(b);
    }
    if(!locked&&d.picks.length)more.append(action('Deshacer','text-button','undo',()=>{d.picks.pop();edit();refresh();},'undo'));
    working.append(zone,bank);
    if(!q.trail&&!locked){
      const complete=d.picks.length===q.words.length;
      const label=d.result?'Toca una pieza para quitarla':complete?'Comprobar orden':'Toca las piezas en orden';
      const check=action(label,'primary',complete?'check':'idea',judge,'check-order');
      check.disabled=!complete||!!d.result;
      foot.append(check);
    }
  }else{
    const stage=el('div','scene-wrap');
    if(q.kind==='visual')working.append(webPreview(q,selectable?{...d,choice:picked}:d,refresh,judge));
    else if(q.kind==='choose'){
      if(q.diamond){const shapes=el('div','flow-strip');shapes.append(flowLabel(q.code,'diamond'),el('b','flow-down','Sí ↓'));working.append(shapes);}
      else if(q.table){
        const table=el('table','data-table');
        q.table.split('\n').forEach((line,i)=>{const tr=el('tr');line.split(',').forEach(c=>tr.append(el(i?'td':'th','',c)));table.append(tr);});working.append(table);
      }else working.append(el('pre','sample',q.code));
    }else if(!q.fn&&!q.code?.includes('return ')&&program(q,d).split('\n').length<=4){
      launch=world(stage,unit,q,d);working.append(stage);
    }else{
      const line=el('div','live-panel');line.append(avatar(locked?'ok':'idle'));
      const hidePrediction=q.kind==='predict'&&!d.result?.ok&&d.attempts<2;
      const r=d.choice&&!hidePrediction?resultAt(q,d,d.result?.caseAt||0):null;
      const returns=q.fn||q.code?.includes('return ');
      line.append(el('div','live-result',r&&!r.error?(returns?'Devuelve · ':'En pantalla · ')+display(r.value,q.lang):returns?'¿Qué valor devuelve?':'¿Qué resultado dará?'));working.append(line);
    }
    if(q.kind!=='choose'){
      const source=el('div','code-panel');
      if(q.fn)source.append(el('div','signature',functionHeader(q)));
      source.append(highlight(program(q,d.pending===undefined?d:{...d,choice:picked})));
      if(q.fn&&q.lang!=='py')source.append(el('div','signature','}'));
      working.append(source);
    }
    const bank=el('div','word-bank answers');
    bank.setAttribute('role','group');
    bank.setAttribute('aria-label',q.kind==='piece'?'Elige qué poner en el espacio':q.prompt);
    for(const answer of shuffle(q.choices,unit.id+item.index+item.seed)){
      const opt=btn(answer,q.kind==='piece'||q.kind==='visual'?'tile':'option',()=>selectAnswer(answer));
      optionState(opt,answer);
      bank.append(opt);
    }
    working.append(bank);
    if(q.kind==='visual'&&['event','increment','content'].includes(q.preview)&&d.choice&&!d.result){
      working.append(el('p','test-control','Ahora toca «Sumar» en la tarjeta para probar tu elección.'));
    }
  }
  if(selectable&&!locked){
    const ready=d.pending!==undefined;
    const instruction=d.result?'Elige otra opción':q.kind==='piece'||q.kind==='visual'?'Elige la pieza que falta':q.mode==='guess'?'Elige una casilla':'Elige una respuesta';
    const check=action(ready?'Comprobar':instruction,'primary',ready?'check':'idea',()=>{
      const answer=d.pending;
      delete d.pending;choose(answer);
    },'check-answer');
    check.disabled=!ready;
    foot.append(check);
  }
  if(unit.id==='voz'&&item.index===0&&!d.choice){
    const tip=el('div','first-guide');
    tip.append(action('¿Cómo se escribe en cada lenguaje?','text-button','code',()=>introductoryExample(state.lang,changeLang),'languages'));
    working.append(tip);
  }
  const ice=unit.id==='pasos'&&q.kind!=='message'&&locked;
  const canTrace=q.kind==='write'||q.kind==='predict'&&d.choice||q.kind==='piece'&&d.choice||q.kind==='build'&&q.cases&&d.picks.length;
  if(canTrace||ice||locked&&['message','probe'].includes(q.kind)){
    const cases=q.kind==='probe'?doorValues(q.limit).map(fichas=>[{fichas},[]]):q.cases||[[q.input||{},[]]];
    const inspect=ice?()=>explainTrail(q,d):()=>explainProgram(program(q,d),q.lang,cases,!!q.fn||!!q.code?.includes('return '),d.result?.caseAt||0);
    const pair=locked||q.kind==='write'&&!more.children.length;
    if(pair)foot.classList.add('paired');
    (pair?foot:more).append(action('Paso a paso',pair?'secondary':'text-button','trace',inspect,'trace'));
  }
  if(!locked&&d.attempts>=2&&!d.hint)more.append(action('Pedir una pista','text-button','idea',()=>{d.hint=true;refresh();},'hint'));
  if(more.children.length)body.append(more);
  if(!locked&&d.hint)body.append(el('p','tip','Milo · '+q.hint));
  if(d.result){
    const box=el('div','response '+(locked?'correct':'incorrect'));box.id='feedback';box.setAttribute('role','status');
    const lead=el('div','response-title');
    if(d.result.goalReached)lead.append(jewel(true),el('strong','','¡Meta diaria cumplida!'));
    else lead.append(icon(locked?'check':'idea'),el('strong','',locked?(s.at===0?'¡Lo lograste!':'¡Bien hecho!'):'Inténtalo de nuevo'));
    if(locked&&d.result.award)lead.append(el('b','xp-gain','+'+d.result.award+' XP'));
    box.append(lead,el('p','',d.result.message));
    if(!locked&&d.attempts>=2)box.append(btn('Repasar «'+basis+'»','text-button',review,'suggested-review'));
    if(d.result.context)box.append(el('small','',d.result.context));
    if(d.result.retry)box.append(el('small','','Al final probarás otro ejemplo.'));
    section.append(box);
  }
  if(locked)foot.append(primary(s.at+1===s.items.length?(s.single?'Terminar repaso':'Terminar'):'Continuar',()=>{
    advance(state);click(state.page==='summary'?'finish':'tap');persist();turnPage(render);
  }));
  else if(q.kind==='write'||q.kind==='webcode')foot.append(action(foot.children.length?'Probar':q.lang==='pseudo'?'Probar mi plan':'Probar mi código','primary','play',()=>{document.activeElement?.blur();judge();},'run'));
  if(foot.children.length)section.append(foot);
  app.append(section);
  return launch();
}

function teach(app,example,q,d,{click,persist,render}){
  const {steps}=example,n=d.walk||0;
  const ran=n>0,last=n===steps.length;
  const current=steps[Math.max(0,n-1)];
  const result=ran?runExample(current,q.lang):null;
  const section=el('section','screen mini-lesson');
  const body=pages(section);
  const head=el('div','lesson-heading');
  head.append(el('p','eyebrow','Antes del reto · '+(q.lang==='pseudo'?'Pseudocódigo':languages[q.lang])),
    el('h1','',example.title),el('p','lead',example.goal));
  body.append(head);
  let start=()=>()=>{};
  const code=el('div','code-panel');
  code.append(highlight(current.source));
  if(current.box || current.fn){
    const strip=el('div','walk-values');
    const key=current.box||'x';
    const value=(ran?result.vars[key]:current.fn?current.input[key]:undefined)??'Vacía';
    for(const [label,val] of [[current.fn?'Entrada · x':'Caja · '+key,value],[current.fn?'Devuelve':'Pantalla',ran?(current.fn?result.value:result.out.join(' · ')||'Sin mensaje'):'…']]){
      const cell=el('div');
      cell.append(el('small','',label),el('b','',String(val)));strip.append(cell);
    }
    strip.setAttribute('role','status');
    body.append(code,strip);
  }else{
    const picture=el('div','scene-wrap');
    const canvas=el('canvas','scene'),speech=el('output','speech',ran?result.out.join(' · '):'…');
    picture.append(canvas,speech);body.append(picture,code);
    start=()=>animate(canvas,0,ran?'ok':'idle');
  }
  const info=el('div','walk-explain');
  info.setAttribute('role','status');
  info.append(el('strong','',ran?'Qué pasó':'Cómo se lee'),el('p','',ran?current.why:example.note));
  body.append(info);
  const foot=el('div','lesson-footer');
  if(!last){
    foot.append(action(steps[n].button,'primary','play',()=>{d.walk=n+1;click('step');persist();render(false);},'run-example'));
  }else{
    foot.classList.add('paired');
    foot.append(action('Repetir','secondary','undo',()=>{d.walk=0;click();persist();render(false);},'reset-example'),
      primary(d.revisiting?'Volver al reto':example.cta,()=>{d.walk=-1;delete d.revisiting;click();persist();turnPage(render);},'try-exercise'));
  }
  section.append(foot);app.append(section);
  return start();
}
