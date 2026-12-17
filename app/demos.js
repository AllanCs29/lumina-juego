import {animate,animateDoor,animateTrail} from './art.js?v=1.7.0';
import {orders,trailResult} from './foundations.js?v=1.7.0';
import {el,icon} from './ui.js?v=1.7.0';
import {run} from './engine.js?v=1.7.0';

function trail(container,sample){
  const board=el('canvas','scene');
  const commands=sample===1?[orders[1],orders[2]]:sample===0?[orders[2],orders[1]]:[];
  const route=trailResult({start:0,goal:1},commands);
  board.setAttribute('role','img');
  board.setAttribute('aria-label',route.grabbed?'Milo recogió el cristal.':'El cristal está una casilla a la derecha de Milo.');
  container.append(board);
  return ()=>animateTrail(board,route.positions,1,route.grabbed?'ok':route.problem?'miss':'idle',route.grabbed,()=>{});
}

function message(container,id,example){
  const canvas=el('canvas','scene');
  const speech=el('output','speech','…');
  container.append(canvas,speech);
  if(example){
    const program=id==='voz'?example[1].split(' → ').join('\n').replace(/[«»]/g,'"'):example[1];
    const {out}=run(program,'pseudo');
    // Keep one visible line per instruction across WebKit and Chromium.
    speech.replaceChildren(...out.map(value=>el('span','output-line',value)));
  }
  return ()=>animate(canvas,0,example?'ok':'idle');
}

function path(container,id,i){
  const condition=id==='mapa'?'¿Hay llave?':id==='rutas'?'¿Se cumple?':'¿Pase válido?';
  const labels=id==='mapa'?['Abrir','Esperar']:['Verdadero','Falso'];
  const diagram=el('div','concept-path');
  const decision=el('div','decision',condition);
  const options=el('div','routes');
  const yes=id==='rutas'?i===1:i===0;
  for(const [index,label] of labels.entries()){
    const active=i!==undefined && yes===(index===0);
    const node=el('div','route');
    node.append(el('span','branch',index===0?'Sí':'No'),el('b',active?'active':'',label));
    options.append(node);
  }
  diagram.append(decision,options);
  container.append(diagram);
}

function dataTable(container,id,i,example){
  const table=el('table','trial-table');
  const labels=id==='informe'?['Importes','Filas','Total']:['Día','Importe'];
  const heading=table.createTHead().insertRow();
  for(const label of labels)heading.append(el('th','',label));
  const row=table.createTBody().insertRow();
  const cells=id==='informe'?[example?.[1].split(' → ')[0],2,i===0?15:5]:example?.[1].split(',');
  for(const index of labels.keys()){
    const value=cells?.[index];
    row.append(el('td',value===''?'different':'',example?value===''?'Falta':value:'…'));
  }
  container.append(table);
}

function flow(container,id,i){
  const examples={
    entradas:['Entrada','Caja · nombre','Pantalla',['Ana','Luis'],['Ana','Luis']],
    cajas:['puntos','Guardar','puntos',[4,4],[5,1]],
    tipos:['Dato','Tipo','Uso',['12','"012"'],['Contar','Identificar']],
    funciones:['Entrada','doble(n)','Devuelve',[2,5],[4,10]],
    suma:['Total','Sumar positivos','Total nuevo',[5,5],[8,5]],
    bucle:['Fichas','Retirar una','Vueltas',[2,0],[2,0]],
    eventos:['Contador','Sumar 1','Contador',[2,2],[3,4]]
  };
  const [start,operation,end,inputs,outputs]=examples[id];
  const selected={
    cajas:['4 + 1','1'],tipos:['Entero','Texto'],funciones:['2 + 2','5 + 5'],
    suma:['5 + 3','Omitir −2'],bucle:['2 → 1 → 0','Termina'],eventos:['2 + 1','2 + 1 + 1']
  };
  const strip=el('div','demo-flow');
  const cell=(name,number)=>{
    const card=el('div','demo-value');
    card.append(el('small','',name),el('b','',number??'…'));
    return card;
  };
  strip.append(cell(start,inputs[i]),icon('arrow'),el('b','demo-process',selected[id]?.[i]??operation),icon('arrow'),cell(end,outputs[i]));
  container.append(strip);
}

export function demonstration(container,id,guide,i){
  const example=guide.cases[i];
  if(['pasos','mensajes','voz','calculos','decidir'].includes(id)){
    container.classList.add('scene-wrap');
    if(id==='pasos')return trail(container,i);
    if(id==='decidir'){
      const door=el('canvas','scene');
      door.setAttribute('aria-label',i===1?'La puerta se abrió.':'La puerta sigue cerrada.');
      container.append(door);
      return ()=>animateDoor(door,i===1);
    }
    return message(container,id,example);
  }
  if(['mapa','pruebas','rutas'].includes(id)){
    path(container,id,i);
  }else if(id==='lista'||id==='busca'){
    const cells=el('div','demo-list');
    const values=id==='lista'?['Sol','Mar','Río']:[2,4,6,8,10];
    values.forEach((value,index)=>{
      const mark=id==='lista'?index===i*2:i===0?index<2:index>2;
      const item=el('div',example&&mark?'active':'');
      item.append(el('small','','['+index+']'),el('b','',value));
      cells.append(item);
    });
    container.append(cells);
  }else if(id==='html'||id==='css'){
    const preview=el('div','demo-html');
    const title=el('b','','Mi registro');
    const control=el('span','','Registrar');
    if(id==='html'){
      title.hidden=i===1;control.hidden=i===0;
    }else{
      if(i===0)control.style.color='navy';
      if(i===1)title.style.color='navy';
    }
    preview.append(title,control);container.append(preview);
  }else if(['csv','limpia','informe'].includes(id)){
    dataTable(container,id,i,example);
  }else flow(container,id,i);
}
