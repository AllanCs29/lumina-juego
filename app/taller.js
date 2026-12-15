import {guias} from './guias.js?v=1.5.0';
import {byId,sections} from './route.js?v=1.5.0';
import {action,btn,el,primary,progress,turnPage} from './ui.js?v=1.5.0';
import {pages,fitScreen} from '../cuaderno/encuadre.mjs?v=1.5.0';

import {animateTrail} from './art.js?v=1.5.0';
import {orders,trailResult} from './foundations.js?v=1.5.0';

export function taller(app,id,draft,{persist,click,finish,back}){
  const guide=guias[id], unit=byId(id);
  const section=el('section','screen workshop');
  app.append(section);
  let stopScene=()=>{};
  function draw(focus){
    stopScene();
    let startScene;
    const exam=Boolean(draft.question);
    section.replaceChildren();
    const meter=progress(back?'Repaso de la ruta':'Antes de practicar',exam?2:1,2,exam?1:0);
    meter.querySelector('progress').setAttribute('aria-label','Pasos de preparación completados');
    section.append(meter);
    const body=pages(section,'workshop-body');
    const head=el('div','lesson-heading');
    head.append(el('p','eyebrow',sections[unit.section].title+' · Lección '+(unit.index+1)));
    const title=el('h1','',exam?guide.question:guide.title);
    title.id='task-title';title.tabIndex=-1;
    head.append(title);
    if(!exam)head.append(el('p','lead',guide.goal));
    body.append(head);
    const foot=el('div','lesson-footer');
    if(!exam){
      const station=el('div','workbench');
      station.append(el('p','',guide.rule));
      if(id==='pasos'){
        const board=el('canvas','scene guide-trail');
        const commands=draft.sample===1?[orders[1],orders[2]]:draft.sample===0?[orders[2],orders[1]]:[];
        const route=trailResult({start:0,goal:1},commands);
        board.setAttribute('role','img');
        board.setAttribute('aria-label',route.grabbed?'Milo llegó al cristal y lo recogió.':'El cristal está una casilla a la derecha de Milo.');
        station.append(board);
        startScene=()=>animateTrail(board,route.positions,1,route.grabbed?'ok':route.problem?'miss':'idle',route.grabbed,()=>{});
      }
      const controls=el('div','workbench-cases');
      guide.cases.forEach(([name],i)=>{
        const control=btn(name,'token',()=>{
          draft.sample=i;
          draft.seen=(draft.seen||0)|(1<<i);
          click('step');persist();draw('sample-'+i);
        },'sample-'+i);
        control.setAttribute('aria-pressed',String(draft.sample===i));
        controls.append(control);
      });
      const lab=el('div','workbench-lab');
      lab.append(el('b','workbench-label','Prueba los dos casos'),controls);
      const result=el('div','workbench-result');result.setAttribute('aria-live','polite');
      if(guide.cases[draft.sample]){
        const [,trace,explain]=guide.cases[draft.sample];
        result.append(el('code','',trace),el('p','',explain));
      }else result.append(el('p','note','Toca un caso para ver qué ocurre.'));
      lab.append(result);body.append(station,lab);
      const next=primary('Ponerlo a prueba',()=>{
        draft.question=true;persist();click();turnPage(()=>draw('title'));
      },'guide-question');
      next.disabled=draft.seen!==3;foot.append(next);
    }else{
      const choices=el('div','guide-options');
      guide.options.forEach((label,i)=>{
        const option=btn(label,'option',()=>{
          draft.answer=i;click(i===guide.answer?'yes':'no');persist();draw('answer-'+i);
        },'answer-'+i);
        option.setAttribute('aria-pressed',String(i===draft.answer));
        if(i===draft.answer)option.classList.add(i===guide.answer?'right':'wrong');
        option.disabled=draft.answer===guide.answer;
        choices.append(option);
      });
      body.append(choices);
      if(draft.answer!==undefined){
        const ok=draft.answer===guide.answer;
        const note=el('div','record'+(ok?' ok':''));
        note.setAttribute('role','status');note.append(el('strong','',ok?'Así funciona':'Pruébalo de nuevo'),el('p','',ok?guide.why:guide.hint));
        body.append(note);
      }
      if(draft.answer===guide.answer){
        foot.append(primary(back?back.label:'Empezar los ejercicios',()=>{click();turnPage(finish);},'guide-finish'));
      }else{
        foot.append(action('Volver al ejemplo','secondary','undo',()=>{draft.question=false;persist();draw('title');},'guide-example'));
      }
    }
    if(back&&(!exam||draft.answer!==guide.answer)){
      foot.append(btn(back.label,'text-button',finish,'guide-return'));
    }
    section.append(foot);
    const target=focus==='title'?title:focus?section.querySelector('[data-action="'+focus+'"]'):undefined;
    fitScreen(target);
    if(startScene)stopScene=startScene();
    if(target&&!target.disabled)target.focus({preventScroll:true});
    if(target?.disabled&&exam)section.querySelector('[data-action="guide-finish"]')?.focus({preventScroll:true});
  }
  draw();
  return ()=>stopScene();
}
