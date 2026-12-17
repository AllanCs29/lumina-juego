import {action,btn,el,primary} from './ui.js?v=1.7.0';
import {doorTrial,doorValues,evaluateDoor} from './pruebas.js?v=1.7.0';
import {animateDoor} from './art.js?v=1.7.0';

function report(q,d,corrected){
  const table=el('table','trial-table');
  const heading=el('tr');
  // Separate a wrong prediction from a genuine bug in the rule.
  const predicting=d.result?.step==='predict';
  const columns=corrected?['Fichas','Antes','Ahora','Pedido']:
    predicting?['Fichas','Predijiste','Ocurrió']:['Fichas','Máquina','Pedido'];
  for(const label of columns){
    const th=el('th','',label);th.scope='col';heading.append(th);
  }
  table.createTHead().append(heading);
  const body=table.createTBody();
  for(const [i,n] of d.picks.entries()){
    const test=doorTrial(q.limit,n,corrected?d.choice:'>');
    const row=el('tr');
    const predicted=d.predictions[i];
    const original=doorTrial(q.limit,n);
    const cell=(label,missed=false)=>el('td',missed?'different':'',(missed?'× ':'')+label);
    const count=el('th','',String(n));count.scope='row';
    row.append(count);
    if(predicting)row.append(cell(predicted,original.actual!==predicted),cell(original.actual));
    else{
      if(corrected)row.append(cell(original.actual));
      row.append(cell(test.actual,test.mismatch),cell(test.wanted));
    }
    body.append(row);
  }
  return table;
}

function paths(limit,fichas,chosen,choose){
  const diagram=el('div','diagram path-question');
  const diamond=el('div','decision');
  diamond.append(el('code','','¿'+fichas+' > '+limit+'?'));
  const routes=el('div','routes');
  for(const [label,command] of [['Sí','Abre'],['No','Espera']]){
    const path=el('div','route');
    const option=btn(command,'token',()=>choose(command),'path-'+command);
    option.setAttribute('aria-label',label+', '+command);
    option.setAttribute('aria-pressed',String(chosen===command));
    path.append(el('span','branch',label),option);
    routes.append(path);
  }
  diagram.append(diamond,routes);
  return diagram;
}

// The two answers are committed before either branch is revealed.
export function doorExercise({q,d,body,foot,heading,title,click,refresh,judge}){
  const locked=!!d.result?.ok;
  const canvas=el('canvas','scene door-scene');
  canvas.setAttribute('aria-hidden','true');
  const open=locked;
  d.predictions??=[];
  const predictions=d.predictions;
  function stage(phase){
    d.phase=phase;
    d.result=null;
    click('step');
    refresh();
  }
  function prompt(name,words){
    title.textContent=name;
    const intro=heading.querySelector('p');
    if(intro)intro.textContent=words;
  }
  if(d.phase===0){
    body.append(canvas,el('b','', 'Elige dos cantidades distintas'));
    const numbers=el('div','trial-values');
    for(const n of doorValues(q.limit)){
      const picked=d.picks.includes(n);
      const button=btn(String(n),'token',()=>{
        if(picked)d.picks.splice(d.picks.indexOf(n),1);
        else d.picks.push(n);
        d.predictions=[];d.choice='';
        click('piece');refresh();
      },'count-'+n);
      button.setAttribute('aria-pressed',String(picked));
      button.disabled=!picked && d.picks.length===2;
      numbers.append(button);
    }
    body.append(numbers);
    const next=primary(['Elige dos cantidades','Elige una cantidad más','Predecir las rutas'][d.picks.length],()=>stage(1),'start-trial');
    next.disabled=d.picks.length!==2;foot.append(next);
  }else if(d.phase===1||d.phase===2){
    const i=d.phase-1,n=d.picks[i];
    prompt('¿Qué hará la máquina?','La máquina abre con más de '+q.limit+' fichas. Tienes '+n+'. Elige la rama que seguirá, incluso si la regla está mal.');
    body.append(el('p','eyebrow','Predicción '+d.phase+' de 2 · '+n+' fichas'));
    body.append(paths(q.limit,n,predictions[i],value=>{
      predictions[i]=value;
      click('piece');refresh();
    }));
    const next=primary(!predictions[i]?'Elige una rama':i?'Probar rutas':'Siguiente',()=>{
      if(!i){stage(2);return;}
      const result=evaluateDoor(q,d);
      d.phase=3;
      if(result.ready){click('yes');refresh();}
      else judge();
    },'check-path');
    next.disabled=!predictions[i];
    foot.classList.add('paired');
    foot.append(btn(i?'Anterior':'Cambiar fichas','secondary',()=>stage(i?1:0),'back-trial'),next);
  }else{
    const repairing=d.phase===4;
    if(locked){
      title.textContent='La puerta ya funciona';
      body.append(canvas);
    }else if(repairing){
      prompt('Repara la condición','Elige el signo que permita abrir la puerta con '+q.limit+' fichas o más. Comprueba la nueva regla con cinco cantidades.');
    }else{
      if(d.result?.step==='predict'){
        prompt('Revisa tu predicción','Compara lo que elegiste con lo que hace la máquina al usar fichas > '+q.limit+'.');
      }else prompt('¿Dónde falla la puerta?','La máquina usa > '+q.limit+'. El pedido exige que abra con '+q.limit+' fichas o más.');
    }
    body.append(report(q,d,locked));
    if(!repairing && d.result){
      const change=d.result.step==='pick';
      foot.append(primary(change?'Elegir otras cantidades':'Corregir mi ruta',()=>{
        if(change){d.picks=[];d.predictions=[];}
        else predictions[d.result.index]=null;
        stage(change?0:d.result.index+1);
      },'retry-trial'));
    }else if(!repairing){
      body.append(el('p','record','Predijiste las dos rutas. Con '+q.limit+' fichas la máquina espera, aunque el pedido dice que debe abrir.'));
      foot.append(primary('Reparar la puerta',()=>stage(4),'fix-door'));
    }else if(!locked){
      const rule=el('div','code-panel');
      rule.append(el('code','syntax','SI fichas '+(d.choice||'___')+' '+q.limit+' ENTONCES\n  MOSTRAR "Abre"'));
      const signs=el('div','trial-values');
      for(const sign of ['==','>','>=']){
        const option=btn(sign,'token',()=>{d.choice=sign;d.result=null;click('piece');refresh();});
        option.append(el('small','',{'==':'igual a','>':'más de','>=':'al menos'}[sign]));
        option.dataset.sign=sign;
        option.setAttribute('aria-pressed',String(d.choice===sign));signs.append(option);
      }
      body.append(rule,signs);
      const test=action(d.choice?'Probar con cinco cantidades':'Elige un signo','primary','play',judge,'test-door');
      test.disabled=!d.choice;foot.append(test);
    }
  }
  return ()=>canvas.isConnected?animateDoor(canvas,open):()=>{};
}
