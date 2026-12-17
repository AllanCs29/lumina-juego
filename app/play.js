import {dailyGoal,dayKey,leaveReview,scheduleReview,rememberPlace} from './repaso.js?v=1.6.1';
import {doorPlan,evaluateDoor} from './pruebas.js?v=1.6.1';
import {trailResult} from './foundations.js?v=1.6.1';
import {run,show} from './engine.js?v=1.6.1';
import {byId,lesson,matrix} from './route.js?v=1.6.1';

export const KEY='lumina.aprende.1';
export {dayKey};
export function empty(lang='py'){
  return {lang,revision:2,returning:false,followBase:true,active:'pasos',page:'lesson',track:'',sessions:{},done:{},gallery:{},practice:{},xp:0,days:{},visits:{},sound:true};
}
export function restore(storage){
  try{
    const obj=JSON.parse(storage?.getItem(KEY)||'null');
    if(obj&&['py','cpp','java'].includes(obj.lang)&&obj.done&&obj.sessions&&byId(obj.active)){
      const state={...empty(),...obj};
      // Keep the cursor and draft slots intact when adding the new final challenges.
      for(const id of ['pasos','decidir']){
        const s=state.sessions[id];
        if(s && !s.single && !s.items.some(item=>item.index===4)){
          s.items.push({index:4,seed:s.items[0]?.seed??0});
        }
      }
      if(!obj.reviews){
        // Give existing players a way to revisit finished lessons with a new example.
        for(const id of Object.keys(state.done)){
          if(!state.done[id]||!byId(id))continue;
          const missed=Object.values(state.practice).filter(m=>m.id===id).sort((a,b)=>b.misses-a.misses)[0];
          const seed=Math.max(0,(state.visits[id]||1)-1);
          scheduleReview(state,{index:missed?.index??0,seed},id,!!missed);
        }
      }
      if(!obj.revision){
        state.returning=true;state.followBase=false;
        // Rebuild old feedback without grading again, preserving points and attempts.
        for(const session of Object.values(state.sessions)){
          if(session.id!=='voz')continue;
          for(const [slot,draft] of Object.entries(session.drafts)){
            const [at,lang]=slot.split('-'),item=session.items[Number(at)];
            if(item?.index===1&&draft.result&&draft.choice){
              const q=lesson('voz',lang,item.seed)[1];
              draft.result.message=check(q,draft).message;
            }
          }
        }
      }
      if(!['lesson','home','map','practice','gallery','summary','choice','bridge','beacon'].includes(state.page))state.page='home';
      return state;
    }
    const prev=JSON.parse(storage?.getItem('lumina-curso-diagramas-v1')||'null');
    return empty(['cpp','java'].includes(prev?.lang)?prev.lang:'py');
  }catch{return empty();}
}
export function save(storage,state){try{storage.setItem(KEY,JSON.stringify(state));return true;}catch{return false;}}
export const moves={up:[0,-1,'Arriba','↑'],down:[0,1,'Abajo','↓'],left:[-1,0,'Izquierda','←'],right:[1,0,'Derecha','→']};
export function pathFor(q,directions){
  const map=matrix(q.level),path=[map.start];let invalid=false;
  for(const m of directions){
    const [dx,dy]=moves[m],[x,y]=path.at(-1),to=[x+dx,y+dy];
    if(to.some(n=>n<0||n>=3)||map.walls.some(w=>w[0]===to[0]&&w[1]===to[1])){invalid=true;break;}
    path.push(to);
  }
  const reached=map.goal.every((n,i)=>n===path.at(-1)[i]);
  return {...map,path,invalid,reached,ok:reached&&!invalid&&directions.length<=q.steps};
}
export function searchState(q,picks){
  let low=0,high=q.values.length-1,found=false,invalid=false,comparison='';
  for(const pos of picks){
    const center=Math.floor((low+high)/2),value=q.values[pos];
    if(found||pos!==center){invalid=true;break;}
    if(value===q.target){found=true;comparison='¡Encontraste el '+value+' en la posición '+pos+'!';break;}
    if(value<q.target){low=pos+1;comparison=value+' es menor que '+q.target+'. Conserva la derecha.';}
    else{high=pos-1;comparison=value+' es mayor que '+q.target+'. Conserva la izquierda.';}
  }
  return {low,high,found,invalid,comparison,center:Math.floor((low+high)/2)};
}
export function shuffle(values,seed){
  const result=[...values];
  let v=[...seed].reduce((total,c)=>Math.imul(total^c.charCodeAt(0),16777619)>>>0,2166136261);
  for(let i=result.length-1;i>0;i--){
    v=(Math.imul(v,1664525)+1013904223)>>>0;
    const j=v%(i+1);[result[i],result[j]]=[result[j],result[i]];
  }
  if(result.length>1&&result.every((s,i)=>s===values[i]))result.push(result.shift());
  return result;
}
export function newDraft(q){
  return {text:q.initial||'',picks:[],choice:'',attempts:0,hint:false,showExample:false,result:null,web:0,phase:0};
}
export function start(state,id,reviewIndex){
  const u=byId(id);
  if(!u)return;
  const single=Number.isInteger(reviewIndex),key=single?id+'-practice':id;
  if(single)rememberPlace(state);
  else if(state.sessions[state.key]?.single)leaveReview(state);
  state.active=id;state.page='lesson';
  if(!single)state.followBase=u.intro;
  state.key=key;
  if(single||!state.sessions[key]){
    const seed=state.visits[id]||0;
    const previous=state.reviews?.[id+'.'+reviewIndex]?.seed;
    const items=single?[{index:reviewIndex,seed:(previous??seed)+1,again:true}]:lesson(id,state.lang,seed).map((_,index)=>({index,seed}));
    state.sessions[key]={id,items,at:0,earned:0,answers:{},drafts:{},single,attempts:0,preparation:single?null:{}};
  }
  return active(state);
}
export function active(state){
  const key=state.key||state.active;
  const s=state.sessions[key];if(!s||!s.items?.[s.at])return start(state,state.active);
  const item=s.items[s.at],unit=byId(s.id),q=lesson(s.id,state.lang,item.seed)[item.index];
  const slot=String(s.at)+'-'+q.lang;
  const d=s.drafts[slot]??=newDraft(q);
  return {s,item,unit,q,d};
}
export function program(q,d){
  if(q.kind==='message')return 'MOSTRAR '+JSON.stringify(d.text.trim());
  if(q.kind==='probe')return doorPlan(q.limit,d.choice||'>');
  if(q.kind==='trailPlan')return d.picks.join(' · ');
  if(q.kind==='trail')return q.code||d.choice;
  if(q.kind==='piece'||q.kind==='visual')return q.base.split('§').join(d.choice||'§');
  if(q.kind==='build')return d.picks.join(q.sep);
  if(q.kind==='predict'||q.kind==='choose')return q.code;
  return d.text;
}
export function display(value,l){
  if(Array.isArray(value))return value.length?value.map(v=>show(v,l)).join(' · '):'Sin salida';
  return show(value,l);
}
export const describeInput=(input,l)=>Object.entries(input||{}).map(([k,v])=>k+' = '+show(v,l)).join('  ·  ');
export function resultAt(q,d,index=0){
  return run(program(q,d),q.lang,q.cases?.[index]?.[0]||q.input||{},!!q.fn||q.code?.includes('return '));
}
function fail(message,extra={}){return {ok:false,message,...extra};}
function success(message,extra={}){return {ok:true,message,...extra};}
function checkProgram(q,d){
  const source=program(q,d);
  if(!source.trim()||source.includes('§'))return fail('Completa la instrucción antes de probarla.');
  if(q.skill==='loop'&&!/\bwhile\b/.test(source))return fail('Usa un ciclo while para recorrer listas de cualquier tamaño.');
  for(const [i,[input,expected]] of q.cases.entries()){
    const r=resultAt(q,d,i),context=describeInput(input,q.lang);
    if(r.error)return fail('Línea '+r.line+' · '+r.error,{caseAt:i,context});
    if(JSON.stringify(r.value)!==JSON.stringify(expected)){
      let message='Se esperaba '+display(expected,q.lang)+' y obtuviste '+display(r.value,q.lang)+'.';
      if(display(expected,q.lang)===display(r.value,q.lang))message='El contenido se ve igual, pero cambia el tipo. Revisa si necesitas texto o un número.';
      else if(q.box&&q.kind==='piece')message=d.choice==='"'+q.box+'"'?'Con comillas le pides a Milo repetir la palabra «'+q.box+'». Usa la caja sin comillas para leer su contenido.':'Esa opción muestra un valor fijo. Usa el nombre de la caja para leer su contenido.';
      else if(q.kind==='piece'&&d.choice.startsWith('"')&&typeof expected[0]==='number')message='Entre comillas la operación se muestra como texto. Para obtener un número, deja que la máquina haga la cuenta.';
      else if(q.cases.length===1&&q.kind==='piece')message='Tu instrucción muestra «'+display(r.value,q.lang)+'». '+(d.attempts?'Busca «'+display(expected,q.lang)+'» y prueba otra pieza.':'Compara lo que aparece con lo que pide el reto.');
      else if(q.kind==='build')message='El orden cambió el resultado. Mira qué instrucción se ejecutó primero.';
      return fail(message,{caseAt:i,context});
    }
  }
  return success(q.explain||(q.cases.length>1?'Tu programa superó '+q.cases.length+' pruebas con entradas diferentes.':q.kind==='write'?'Tu código produce la salida que buscabas.':'Milo ejecutó las instrucciones en el orden que elegiste.'));
}
export function isIncrement(source){
  return /^(?:veces\s*\+\+|\+\+\s*veces|veces\s*\+=\s*1|veces\s*=\s*(?:veces\s*\+\s*1|1\s*\+\s*veces))\s*;?$/.test(source.trim());
}
export function check(q,d){
  if(q.kind==='probe')return evaluateDoor(q,d);
  if(q.kind==='message'){
    if(!d.text.trim())return fail('Escribe un mensaje para que Milo pueda decirlo.');
    const result=resultAt(q,d);
    if(result.error)return fail(result.error);
    return success('Milo ejecutó tu orden. MOSTRAR indica la acción y el texto entre comillas es lo que dice.');
  }
  if(q.kind==='trail'){
    if(d.choice===q.answer)return success(q.explain);
    if(q.mode==='guess')return fail(d.choice==='B'?'B es la primera parada. Falta seguir la segunda flecha.':'Esa es la casilla inicial. Sigue las dos flechas para saber dónde termina Milo.');
    return fail('Milo se alejó del cristal. Vuelve a intentarlo desde el centro con la otra flecha.');
  }
  if(q.trail||q.kind==='trailPlan'){
    const result=trailResult(q,d.picks);
    if(result.problem)return fail(result.problem);
    if(!result.grabbed)return fail(result.at===q.goal?'Llegaste al cristal. Falta la orden de recogerlo.':'Revisa las flechas para acercarte al cristal.');
    return success(q.explain);
  }
  if(q.kind==='search'){
    const p=searchState(q,d.picks);
    if(p.invalid)return fail('Ese número no está en el centro. Deja la misma cantidad de casillas activas a cada lado.');
    return p.found?success('Encontraste el objetivo en '+d.picks.length+' comparaciones. El orden te permitió eliminar varias casillas de un solo golpe.'):fail('Aún quedan casillas por comparar.');
  }
  if(q.kind==='grid'){
    const p=pathFor(q,d.picks);
    if(p.invalid)return fail('Ahí hay una roca o termina el tablero. Cambia la última dirección.');
    return p.ok?success('Llegaste al cristal en '+d.picks.length+' movimientos. La lista de órdenes es tu algoritmo.'):fail('Esta ruta necesita más pasos. Deshaz una orden y busca un camino más corto.');
  }
  if(q.kind==='webcode')return isIncrement(d.text)?success('El botón ya suma un registro por toque. Prueba tu app en el siguiente reto.'):fail('El valor debe aumentar exactamente en uno y conservar los registros anteriores.');
  if(q.kind==='webtest')return d.phase===3?success('Probaste la meta, el reinicio y un registro nuevo. Tu aplicación ya está en Proyectos.'):fail('Pruébala en los tres estados.');
  if(q.kind==='predict'){
    const actual=resultAt(q,d),output=display(actual.value,q.lang),right=d.choice===q.answer;
    if(q.quoteDemo){
      if(right)return success('Exacto. Las comillas indican dónde empieza y termina el texto. En pantalla aparece '+output+'.');
      if(d.choice==='"'+q.answer+'"')return fail('Elegiste el texto tal como se escribe en la instrucción. Aquí buscamos lo que dice Milo. Las comillas se quedan en el código.');
      return fail('«'+d.choice+'» indica cómo mostrar el mensaje. Fíjate en las letras entre comillas. ¿Cuáles dirá Milo?');
    }
    if(q.box&&d.choice===q.box)return fail('Elegiste la etiqueta de la caja. Para ver el resultado, mira el dato que guardó LEER.');
    if(q.box&&d.choice==='LEER')return fail('LEER guarda el dato de entrada en la caja. MOSTRAR enseña su contenido.');
    const label=q.code.includes('return ')?'La función devuelve ':'En pantalla aparece ';
    if(right)return success(q.explain||label+output+'. '+q.hint);
    if(!d.attempts)return fail(q.hint);
    return fail(label+output+'. '+q.hint);
  }
  if(q.kind==='choose'||q.kind==='visual')return d.choice===q.answer?success(q.explain||q.tip):fail(q.hint);
  if(q.kind==='build'&&!q.cases){
    return program(q,d)===q.answer?success(q.flow?'Tu plan se puede ejecutar de principio a fin.':q.git?'La versión incluye la corrección revisada.':'Tu botón ya tiene una etiqueta de apertura y una de cierre.'):fail('Revisa el orden. '+q.hint);
  }
  return checkProgram(q,d);
}
export function submit(state){
  const {s,d,q,unit,item}=active(state);
  if(d.result?.ok)return d.result;
  const res=check(q,d);d.result=res;
  const k=unit.id+'.'+item.index;
  if(!res.ok){
    d.attempts++;s.attempts++;
    state.practice[k]={id:unit.id,index:item.index,misses:(state.practice[k]?.misses||0)+1};
    return res;
  }
  const needsRetry=d.attempts>0||d.hint||(unit.exam&&d.showExample);
  if(q.kind!=='message')scheduleReview(state,item,unit.id,needsRetry);
  else state.firstMessage=d.text.trim();
  if(needsRetry&&!s.single&&(!item.again||unit.exam)){
    s.items.push({index:item.index,seed:item.seed+1,again:true});res.retry=true;
  }else if(!needsRetry)delete state.practice[k];
  const award=!item.again&&!s.answers[item.index]&&!state.done[unit.id]?10:0;
  res.award=award;
  state.xp+=award;s.earned+=award;
  const day=dayKey();state.days[day]=(state.days[day]||0)+1;
  res.goalReached=state.days[day]===dailyGoal;
  const solution={source:program(q,d),lang:q.lang,fn:q.fn,input:q.cases?.[0]?.[0]||{},seed:item.seed};
  if(q.project)solution.project=q.project;
  if(q.kind==='webcode')solution.source=d.text.trim();
  s.answers[item.index]=solution;
  return res;
}
export function advance(state){
  const {s,d,unit}=active(state);
  if(!d.result?.ok)return;
  if(s.at+1<s.items.length){s.at++;return;}
  state.visits[s.id]=(state.visits[s.id]||0)+1;
  const first=!s.single&&!state.done[s.id];
  if(!s.single){
    state.done[s.id]=true;
    const solution=Object.values(s.answers).find(a=>a.project===unit.award);
    if(unit.award&&solution){
      if(unit.award==='habito')solution.source=s.answers[1].source;
      state.gallery[unit.award]={...solution,id:s.id};
    }
  }
  state.summary={id:unit.id,earned:s.earned,count:s.items.length,practice:s.single,first,attempts:s.attempts};
  if(s.single)leaveReview(state,true);
  else{delete state.sessions[state.key];state.key='';}
  state.page='summary';
}
export function streak(state){
  const date=new Date();let n=0;
  if(!state.days[dayKey(date)])date.setDate(date.getDate()-1);
  while(state.days[dayKey(date)]){n++;date.setDate(date.getDate()-1);}
  return n;
}
