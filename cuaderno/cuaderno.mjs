import {bridgeLoads, bridgeRule, checks, fresh, gate, harborTest, names, readRule} from './logica.mjs?v=1.6.0';
import {complete, flow, harbor, harborLedger, hints, lessonCode, prediction, repair} from './hojas.mjs?v=1.6.0';
import {fitScreen, pages} from './encuadre.mjs?v=1.6.0';
import {turnPage, action, btn, el, modal, progress} from '../app/ui.js?v=1.6.0';
import {landscape, setLandscape, reducedMotion} from '../app/art.js?v=1.6.0';

export const bookKey = 'lumina-cuaderno-norte-v1';

// The signal follows the executed instruction, even when the prediction was wrong.
function signal(book, trial) {
  const {page, prediction:p, repair:r, flow:d, harbor:h} = book;
  if (page === 4) return true;
  if (page === 3) {
    if(h.experiment<3)return h.experiment===1;
    if (!h.report) return false;
    const result = harborTest(h.draft);
    return result.ok || result.mismatch?.actual === 'down';
  }
  if (page === 2) return d.report && (gate(bridgeRule,d.trace) === 'down' ? d.yes : d.no) === 'down';
  if (page === 1) {
    if (trial !== null) return gate('carga '+r.op+' 2',bridgeLoads[trial-1]) === 'down';
    if (r.report) {
      const rows = checks('carga '+r.op+' 2',bridgeLoads,n=>n>=2);
      return (rows.find(row=>!row.pass) ?? rows.at(-1)).actual === 'down';
    }
    return r.last !== null && gate('carga > 2',r.last) === 'down';
  }
  return p.pick && gate(bridgeRule,p.load) === 'down';
}

export function bridgeScreen(app, book, {persistBook, click, resumeLesson, reviewGuide}) {
  const screen = el('section','screen guard');
  let bar = el('div');
  screen.append(bar);
  const stack = pages(screen,'guard-body');
  const scene = landscape();
  const title = el('h1');
  title.id = 'task-title';
  title.tabIndex = -1;
  stack.append(scene,title);
  const foot = el('div','lesson-footer');
  screen.append(foot);
  app.append(screen);
  let timer = null, trial = null;

  function grade(pass) {
    if (pass) book.unlocked = Math.max(book.unlocked,book.page+1);
    else book.mistakes[book.page]++;
    const cue=['bridge','bridge','yes','lighthouse'][book.page];
    click(pass?cue:'no');
  }

  function hint() {
    const {body,dialog} = modal('Pista');
    const [first,second] = hints[book.page];
    const more = btn('Otra pista','secondary',()=>more.replaceWith(el('p','',second)));
    body.append(el('p','',first),more,reviewButton(()=>dialog.close()));
    if(book.page===3 && book.harbor.experiment===3){
      body.append(btn('Volver a probar las baterías','secondary',()=>{
        dialog.close();book.harbor.experiment=0;update();
      },'repeat-batteries'));
    }
  }
  function reviewButton(close){
    const syntax=book.page===3 && book.harbor.report && harborTest(book.harbor.draft).error;
    const id=syntax?'entradas':'decidir';
    const label=syntax?'Del dato al resultado':'Elige un camino';
    const button=action('Repasar «'+label+'»','text-button','book',()=>{
      if(close)close();
      reviewGuide(id);
    },'bridge-review');
    return button;
  }
  function compare() {
    const {body} = modal('Mi regla en código');
    body.innerHTML = lessonCode(book);
    body.onclick = event => {
      const tab = event.target.closest('[data-action=language]');
      if (!tab) return;
      book.lang = tab.dataset.value;
      persistBook();
      body.innerHTML = lessonCode(book);
      body.querySelector('[aria-pressed=true]').focus({preventScroll:true});
    };
  }
  function tests() {
    const {body} = modal('Pruebas del faro');
    body.innerHTML = harborLedger(book);
  }
  function replay() {
    const {dialog,body} = modal('¿Repetir esta misión?');
    const restart = btn('Volver a empezar','primary',()=>{
      Object.assign(book,fresh(),{time:book.time,lang:book.lang});
      dialog.close();
      update();
    });
    body.append(el('p','','Se borrarán tus respuestas del puente y el faro.'),restart,btn('Conservarlas','secondary',()=>dialog.close()));
  }

  function draw() {
    const template = [prediction,repair,flow,harbor,complete][book.page];
    const view = template(book,trial);
    const changed = screen.dataset.view !== view.key;
    const previous = document.activeElement;
    screen.dataset.view = view.key;
    const newBar = progress(names[book.page],Math.min(book.page+1,4),4,book.unlocked);
    if (book.page < 4) {
      const help = action('Pista','text-button','idea',hint,'bridge-hint');
      help.classList.toggle('offer',book.mistakes[book.page]>=2 && book.unlocked<=book.page);
      newBar.append(help);
    } else newBar.append(action('Repetir','text-button','practice',replay,'restart-bridge'));
    bar.replaceWith(newBar);
    bar = newBar;
    title.textContent = view.title;
    while (title.nextElementSibling) title.nextElementSibling.remove();
    stack.insertAdjacentHTML('beforeend',view.body);
    foot.innerHTML = view.actions;
    const feedback = stack.querySelector('[data-feedback]');
    feedback?.setAttribute('role','status');
    if(book.page<4 && book.mistakes[book.page]>=2 && feedback && !feedback.classList.contains('ok')){
      feedback.append(reviewButton());
    }
    setLandscape(scene,book.page>=3,signal(book,trial));
    const source = screen.querySelector('.rule');
    if (source && feedback) source.dataset.signal = scene.classList.contains('active')?'on':'off';
    const sameButton = previous?.dataset.action && [...screen.querySelectorAll('[data-action]')]
      .find(b=>b.dataset.action===previous.dataset.action && b.dataset.value===previous.dataset.value);
    fitScreen(changed ? (feedback || title) : sameButton);
    if (changed && !title.hidden) title.focus({preventScroll:true});
    else if (!changed && sameButton) sameButton.focus({preventScroll:true});
  }
  function update() {
    persistBook();
    draw();
  }
  function prove() {
    if (trial!==null) return;
    const rows = checks('carga '+book.repair.op+' 2',bridgeLoads,n=>n>=2);
    trial = reducedMotion()?rows.length:1;
    function tick() {
      if (trial===rows.length) {
        grade(rows.every(row=>row.pass));
        book.repair.report=true;
        trial=null;
        update();
        return;
      }
      draw();
      timer=setTimeout(()=>{trial++; tick();},760);
    }
    tick();
  }
  function walk() {
    const d = book.flow;
    if (!d.yes || !d.no) return;
    const bad = checks(bridgeRule,bridgeLoads,n=>n>=2,d).find(row=>!row.pass);
    d.report = true;
    d.trace = bad ? bad.load : 2;
    if (bad) d.target = bad.branch;
    grade(!bad);
    update();
  }
  function testHarbor() {
    const field = stack.querySelector('#condition');
    if (!field) return;
    field.blur();
    book.harbor.report = true;
    if(harborTest(book.harbor.draft).ok)click('lighthouse');
    else grade(false);
    update();
  }
  function insert(value) {
    const field = stack.querySelector('#condition');
    const token = value==='carga'?value:' '+value+' ';
    if (field.value.length-(field.selectionEnd-field.selectionStart)+token.length>field.maxLength) return;
    field.setRangeText(token,field.selectionStart,field.selectionEnd,'end');
    book.harbor.draft = field.value;
    persistBook();
    field.focus({preventScroll:true});
  }

  const actions = {
    next:()=>{if(book.page<book.unlocked){book.page++;click(book.page===4?'finish':'tap');turnPage(update);}},
    predict:pick=>{
      if(book.prediction.pick)return;
      book.prediction.pick=pick;
      grade(gate(bridgeRule,book.prediction.load)===pick);
      update();
    },
    'retry-load':()=>{
      const p=book.prediction, order=[2,1,3];
      p.load=order[(order.indexOf(p.load)+1)%order.length];
      p.pick=null;
      update();
    },
    'select-load':v=>{book.repair.load=Number(v);book.repair.last=null;update();},
    'test-load':()=>{
      book.repair.last=book.repair.load;
      book.repair.found=book.repair.load===2;
      update();
    },
    'retry-probe':()=>{book.repair.last=null;update();},
    'retry-repair':()=>{book.repair.report=false;update();},
    operator:v=>{book.repair.op=v;click('piece');update();},
    prove, walk,
    branch:v=>{book.flow.target=v;book.flow.report=false;update();},
    'retry-flow':()=>{book.flow.report=false;update();},
    place:v=>{
      const d=book.flow;
      d[d.target]=v;
      click('piece');
      d.target=d.target==='yes'?'no':'yes';
      d.report=false;
      update();
    },
    trace:v=>{book.flow.trace=Number(v);update();click(scene.classList.contains('active')?'bridge':'step');},
    'battery-step':()=>{
      if(book.harbor.experiment>=3)return;
      book.harbor.experiment++;
      click(book.harbor.experiment===1?'lighthouse':'step');update();
    },
    'begin-why':()=>{book.harbor.reason=1;update();},
    'compare-words':()=>{if(book.harbor.words.trim()){book.harbor.reason=2;update();}},
    'compare-oral':()=>{book.harbor.reason=2;update();},
    'edit-words':()=>{book.harbor.reason=1;book.harbor.guess='';update();},
    'why-pick':v=>{
      if(book.harbor.reason!==2)return;
      book.harbor.guess=v;
      const correct=v==='three';
      if(correct)book.harbor.reason=3;
      grade(correct);update();
    },
    insert, 'harbor-test':testHarbor,
    'retry-harbor':()=>{
      book.harbor.report=false;update();
      stack.querySelector('#condition').focus({preventScroll:true});
    },
    code:compare, tests, 'return-course':resumeLesson
  };
  screen.addEventListener('click',event=>{
    const button=event.target.closest('button[data-action]');
    if(button&&!button.disabled&&Object.hasOwn(actions,button.dataset.action))actions[button.dataset.action](button.dataset.value);
  });
  stack.addEventListener('input',event=>{
    if(event.target.id==='reason-words'){
      book.harbor.words=event.target.value;
      foot.querySelector('[data-action="compare-words"]').disabled=!book.harbor.words.trim();
      persistBook();
    }
    if(event.target.id==='condition'){
      book.harbor.draft=event.target.value;
      persistBook();
    }
  });
  stack.addEventListener('keydown',event=>{
    if(event.target.id==='condition'&&event.key==='Enter'&&!event.isComposing){
      event.preventDefault();testHarbor();
    }
  });
  draw();
  return ()=>clearTimeout(timer);
}

export function beaconScreen(app, state, persist, click) {
  const draft = state.beacon ??= {load:2, rule:'carga > 3', passed:[], tested:false};
  const screen = el('section','screen guard');
  const stack = pages(screen,'guard-body');
  const scene = landscape();
  const title = el('h1','','Faro Norte');
  const controls = el('div','tokens');
  const field = el('input');
  field.value=draft.rule;
  field.maxLength=90;
  field.autocapitalize='off';field.autocomplete='off';field.spellcheck=false;
  field.setAttribute('aria-label','Condición que enciende el Faro Norte');
  const entry = el('label','entry');
  entry.append(el('b','','SI'),field);
  const rule = el('div','beacon-rule'),keys = el('div','keys');
  keys.setAttribute('role','group');keys.setAttribute('aria-label','Signo de comparación');
  for(const [symbol,label] of [['>','Mayor que'],['>=','Mayor o igual que'],['==','Igual a']]){
    const key=btn(symbol,'key',()=>{
      const sign=/(?:>=|==|<=|!=|[<>=≤≥≠])/;
      field.value=sign.test(field.value)?field.value.replace(sign,symbol):'carga '+symbol+' 3';
      if(draft.rule!==field.value)field.dispatchEvent(new Event('input'));
    });
    key.dataset.sign=symbol;key.setAttribute('aria-label',label);key.title=label;keys.append(key);
  }
  rule.append(entry,keys);
  const feedback = el('p');
  feedback.setAttribute('role','status');
  const test = action('Probar mi regla','primary','play',()=>{field.blur();draft.tested=true;update(true);},'beacon-test');
  stack.append(scene,title,el('p','','El faro necesita al menos 3 baterías. Toca un signo o edita la regla. Pruébala con las tres cargas.'),rule,controls,feedback);
  screen.append(test);
  app.append(screen);

  function update(testedNow=false) {
    setLandscape(scene,true,false);
    feedback.className='receipt';
    feedback.textContent='Pruebas superadas · '+draft.passed.length+' de 3';
    if(draft.tested){
      try{
        const on=gate(readRule(draft.rule),draft.load)==='down';
        const pass=on===(draft.load>=3);
        if(testedNow)click(pass?(on?'lighthouse':'yes'):'no');
        setLandscape(scene,true,on);
        if(pass&&!draft.passed.includes(draft.load))draft.passed.push(draft.load);
        feedback.className='record'+(pass?' ok':'');
        const result='Con '+draft.load+', el faro '+(on?'se enciende. ':'se queda apagado. ');
        feedback.textContent=result+(draft.passed.length===3?'Pasaste las tres pruebas. El 3 está incluido.':
          pass?'Prueba otra carga.':draft.load===3?'El 3 también cuenta. ¿Cómo incluyes el límite?':
          draft.load>3?'Con más de 3 debe encenderse.':'Con 2 debe esperar.');
      }catch(e){if(testedNow)click('no');feedback.textContent=e.message;feedback.className='record';}
    }
    controls.replaceChildren();
    for(const n of [2,3,4]){
      const option=btn((draft.passed.includes(n)?'✓ ':'')+n+' baterías','token',()=>{
        draft.load=n;draft.tested=false;update();
      });
      option.setAttribute('aria-pressed',String(n===draft.load));
      controls.append(option);
    }
    persist();fitScreen(draft.tested?feedback:undefined);
  }
  field.oninput=()=>{draft.rule=field.value;draft.tested=false;draft.passed=[];update();};
  field.onkeydown=event=>{if(event.key==='Enter'&&!event.isComposing){event.preventDefault();test.click();}};
  update();
}
