import {guias} from './guias.js?v=1.7.0';
import {byId} from './route.js?v=1.7.0';
import {action,btn,el,icon,primary,progress,turnPage} from './ui.js?v=1.7.0';
import {pages,fitScreen} from '../cuaderno/encuadre.mjs?v=1.7.0';
import {animateChest} from './art.js?v=1.7.0';
import {demonstration} from './demos.js?v=1.7.0';

export function taller(app,id,draft,{persist,click,finish,back}){
  const guide=guias[id], unit=byId(id);
  const section=el('section','screen workshop');
  app.append(section);
  let stopScene=()=>{};
  function draw(focus){
    stopScene();
    let startScene;
    const exam=Boolean(draft.question);
    const solved=exam&&draft.answer===guide.answer;
    section.replaceChildren();
    const meter=progress(back?'Repaso':exam?'Tu turno':'Explora',exam?2:1,2,solved?2:exam?1:0);
    meter.querySelector('progress').setAttribute('aria-label','Pasos de preparación completados');
    section.append(meter);
    const body=pages(section,'workshop-body');
    const head=el('div','lesson-heading');
    const title=el('h1',exam?'guide-prompt':'',exam?guide.question:guide.title);
    title.id='task-title';title.tabIndex=-1;
    head.append(title);
    if(!exam)head.append(el('p','lead',guide.goal));
    else head.prepend(el('p','eyebrow',unit.title));
    body.append(head);
    const foot=el('div','lesson-footer');
    if(!exam){
      const station=el('div','workbench');
      const demo=el('div','guide-demo');
      startScene=demonstration(demo,id,guide,draft.sample);
      station.append(demo,el('p','',guide.rule));
      const controls=el('div','workbench-cases');
      const seen=draft.seen||0;
      guide.cases.forEach(([name],i)=>{
        const control=btn(name,'token',()=>{
          draft.sample=i;
          draft.seen=seen|(1<<i);
          click('step');persist();draw('sample-'+i);
        },'sample-'+i);
        const visited=Boolean(seen&(1<<i));
        control.prepend(icon(visited?'undo':'play'));
        control.setAttribute('aria-pressed',String(draft.sample===i));
        control.setAttribute('aria-label',name+(visited?', volver a probar':''));
        controls.append(control);
      });
      const lab=el('div','workbench-lab');
      const result=el('div','workbench-result');result.setAttribute('aria-live','polite');
      if(guide.cases[draft.sample]){
        if(id==='pasos' && draft.sample===0)result.classList.add('stopped');
        const [,trace,explain]=guide.cases[draft.sample];
        result.append(el('code','',trace),el('p','',explain));
      }else result.append(icon('idea'),el('p','',id==='pasos'?'Toca los dos planes, uno a la vez. Observa en cuál consigue el cristal.':'Toca los dos botones, uno a la vez, y compara lo que pasa.'));
      lab.append(controls,result);body.append(station,lab);
      const next=primary('Resolver el reto',()=>{
        draft.question=true;persist();click();turnPage(()=>draw('title'));
      },'guide-question');
      next.disabled=seen!==3;
      if(next.disabled){
        next.replaceChildren(document.createTextNode(seen?'Falta probar «'+guide.cases[seen===1?1:0][0]+'»':'0 de 2 casos probados'));
      }
      foot.append(next);
    }else{
      if(id==='pasos'){
        const scene=el('div','scene-wrap'),board=el('canvas','scene chest-demo');
        board.setAttribute('aria-hidden','true');scene.append(board);body.append(scene);
        startScene=()=>animateChest(board,draft.answer);
      }
      const choices=el('div','guide-options');
      const selected=draft.pick??draft.answer;
      choices.setAttribute('role','group');choices.setAttribute('aria-labelledby',title.id);
      if(guide.options.every(text=>text.length<11) && guide.options.map(s=>s.length).reduce((a,b)=>a+b,0)<=22)choices.classList.add('short-answers');
      guide.options.forEach((label,i)=>{
        const option=btn(label,'option',()=>{
          draft.pick=i;delete draft.answer;click('piece');persist();draw('answer-'+i);
        },'answer-'+i);
        option.setAttribute('aria-pressed',String(i===selected));
        if(i===draft.pick)option.classList.add('selected');
        if(i===draft.answer){
          option.classList.add(i===guide.answer?'right':'wrong');
          option.prepend(icon(i===guide.answer?'check':'x'));
        }
        option.disabled=solved;
        choices.append(option);
      });
      body.append(choices);
      if(draft.answer!==undefined){
        const note=el('div','record'+(solved?' ok':''));
        note.setAttribute('role','status');note.dataset.feedback='';
        note.append(el('strong','',solved?'Así funciona':'Pruébalo de nuevo'),el('p','',solved?guide.why:guide.hint));
        body.append(note);
      }
      if(solved){
        foot.append(primary(back?back.label:'Empezar los ejercicios',()=>{click();turnPage(finish);},'guide-finish'));
      }else{
        foot.classList.add('guide-check');
        const ready=draft.pick!==undefined;
        const check=action(ready?'Comprobar':draft.answer!==undefined?'Elige otra opción':'Elige una opción','primary',ready?'check':'idea',()=>{
          draft.answer=draft.pick;delete draft.pick;
          click(draft.answer===guide.answer?'yes':'no');persist();draw('answer-'+draft.answer);
        },'check-guide');
        check.disabled=!ready;
        foot.append(action('Ver ejemplo','secondary','undo',()=>{draft.question=false;persist();draw('title');},'guide-example'),check);
      }
    }
    if(back&&!solved)foot.append(btn(back.label,'text-button',finish,'guide-return'));
    section.append(foot);
    const target=focus==='title'?title:focus?section.querySelector('[data-action="'+focus+'"]'):undefined;
    fitScreen(exam&&draft.answer!==undefined?section.querySelector('[data-feedback]'):target);
    if(startScene)stopScene=startScene();
    if(target&&!target.disabled&&target.getClientRects().length)target.focus({preventScroll:true});
    if(target?.disabled&&exam)section.querySelector('[data-action="guide-finish"]')?.focus({preventScroll:true});
  }
  draw();
  return ()=>stopScene();
}
