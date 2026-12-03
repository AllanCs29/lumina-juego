/* Radio Aurora: the same small machines drive the playfield, checks and diagrams. */
(function(root){
 'use strict';
 const STATIONS=[
  {name:'La baliza dormida',concept:'Secuencias',place:'Muelle Ámbar',reward:'La barca ya recibe tus señales.',skills:'Dar instrucciones en orden',badge:'Emisor'},
  {name:'Una chispa de reserva',concept:'Variables',place:'Refugio Glaciar',reward:'Ya puedes recargar las baterías del refugio.',skills:'Cambiar un valor guardado',badge:'Cargador'},
  {name:'La barrera de NIX',concept:'Condiciones',place:'Paso Boreal',reward:'NIX puede cruzar cuando tiene suficiente carga.',skills:'Elegir entre dos caminos',badge:'Sensor'},
  {name:'Rieles sobre el hielo',concept:'Bucles',place:'Vía de la Bruma',reward:'El carro de suministros ya puede cruzar el hielo.',skills:'Repetir una instrucción',badge:'Constructor'},
  {name:'El faro del norte',concept:'Diagramas',place:'Cabo Lumbre',reward:'El faro transmite tu señal a las cinco estaciones.',skills:'Construir y probar un diagrama',badge:'Faro'}
 ];
 const WORD={on:'Encender',off:'Apagar',send:'Emitir',read:'Leer carga',add:'Sumar',sub:'Restar',out:'Mostrar carga'};
 const QUICK=['Pulso','Predicción','Mando libre'];
 const TOTAL=STATIONS.length*3;
 const int=(n,lo,hi)=>Number.isInteger(n)?Math.max(lo,Math.min(hi,n)):lo;
 function empty(){return {blocks:[],value:'',choice:'',yes:'wait',no:'pass',attempts:0,mark:''};}
 function cleanDraft(raw){
  const d=empty();if(!raw||typeof raw!=='object')return d;
  const safeWord=v=>typeof v==='string'&&Object.hasOwn(WORD,v);
  d.blocks=(Array.isArray(raw.blocks)?raw.blocks:[]).filter(safeWord).slice(0,5);
  d.value=typeof raw.value==='string'?raw.value.slice(0,4):'';
  d.choice=typeof raw.choice==='string'?raw.choice.slice(0,12):'';
  for(const k of ['yes','no'])if(['wait','pass'].includes(raw[k]))d[k]=raw[k];
  d.attempts=int(raw.attempts,0,99);d.mark=['ok','miss'].includes(raw.mark)?raw.mark:'';
  return d;
 }
 function clean(raw){
  raw=raw&&typeof raw==='object'?raw:{};
  const cursor=int(raw.cursor,0,TOTAL),round=int(raw.round,0,99999);
  const s={mode:raw.mode==='aventura'?'aventura':'radio',cursor,round,draft:cleanDraft(raw.draft),
   due:STATIONS.map((_,i)=>int(raw.due?.[i],0,9)),drill:null};
  if(Number.isInteger(raw.drill?.station)&&raw.drill.station>=0&&raw.drill.station<Math.floor(cursor/3)){
   s.drill={station:raw.drill.station,draft:cleanDraft(raw.drill.draft)};
  }
  return s;
 }
 function lesson(state){
  const practice=!!state.drill,idx=practice?state.drill.station*3+2:state.cursor;
  if(idx>=TOTAL)return null;
  const station=Math.floor(idx/3),step=idx%3,seed=practice?state.round:0;
  const delta=seed?2+seed%4:3,limit=seed?3+seed%4:4,tiles=seed?2+seed%5:4;
  const charge=step===1?3:2,reverse=practice&&seed%2===1;
  const s={station,step,idx,seed,practice,delta,limit,tiles,charge,reverse,
   phase:practice?'Repaso':station===4?['Completar','Reparar','Construir'][step]:QUICK[step]};
  const cards=[
   [
    ['touch','Enciende la baliza para que el barco encuentre el muelle.','La palanca cambia el estado de la luz.'],
    ['predict','NIX ejecutará estas dos órdenes. ¿Cómo quedará la baliza?','Lee las órdenes de izquierda a derecha. La última decide cómo queda la luz.'],
    ['blocks',reverse?'La baliza ya está encendida. Envía la señal y déjala apagada.':'El barco espera una señal. Programa la baliza para que pueda emitir.','Emitir solo funciona con la luz encendida. El orden de las órdenes importa.']
   ],[
    ['touch','Esta batería guarda 2 unidades en la variable carga. Añádele 2.','Una variable guarda un valor que puede cambiar.'],
    ['predict','La batería tiene 3 unidades. ¿Cuántas guardará después de sumar 2?','Empieza en la carga que ves y cuenta dos unidades más.'],
    ['number','Programa el cargador para añadir '+delta+' unidades a cualquier batería.','Conserva lo que trae cada batería. El número del bloque indica cuánto se añade.']
   ],[
    ['touch','La barrera abre desde 4 unidades. NIX trae 3. Activa el sensor.','El sensor compara la batería con el mínimo para cruzar.'],
    ['predict','NIX llega justo con 4 unidades. ¿Qué hará la barrera?','«Al menos 4» incluye al robot que llega con exactamente 4.'],
    ['compare','Abre el paso a los robots con al menos '+limit+' unidades. Elige la condición.','Comprueba tres baterías: una por debajo del mínimo, otra igual y otra por encima.']
   ],[
    ['touch','Cada pulso coloca un riel. Activa el repetidor para colocar dos.','Repetir dos veces ejecuta la misma orden dos veces.'],
    ['predict','Hay un riel colocado. El repetidor dará tres pulsos. ¿Cuántos rieles habrá?','Cuenta el riel que ya está colocado antes de repetir.'],
    ['number','Faltan '+tiles+' rieles para cruzar. Programa cuántas veces trabaja el repetidor.','Cada vuelta coloca exactamente un riel. Cuenta los huecos del puente.']
   ],[
    ['fill','La batería debe ganar 3 unidades. ¿Qué cálculo falta en el diagrama?','El rectángulo cambia el valor leído. Comprueba si la carga debe subir o bajar.'],
    ['wire','Las salidas del rombo están cruzadas. Abre la barrera solo desde 4 unidades.','«Sí» lleva al caso con suficiente carga. Sigue también la flecha de «No».'],
    ['diagram','Construye un diagrama que lea la carga, le sume '+delta+' y muestre el resultado.','El paralelogramo lee o muestra un valor. El rectángulo calcula. Conecta las instrucciones en el orden en que deben ocurrir.']
   ]
  ];
  [s.kind,s.goal,s.hint]=cards[station][step];
  return s;
 }
 function starting(s){
  return {light:s.station===0&&s.reverse,sent:false,charge:s.station===2?(s.step===0?3:s.limit):s.charge,
   gate:null,turns:0,rails:s.station===3&&s.step===1?1:0,goal:s.station===3?(s.step===0?2:s.tiles):0,token:'',line:''};
 }
 const node=(id,op,next='',value='')=>({id,op,next,value:String(value)});
 const beaconOrders=(s,d)=>s.kind==='blocks'?d.blocks:s.kind==='predict'?['on','off']:['on'];
 const repeatCount=(s,d)=>s.kind==='number'?d.value:s.kind==='predict'?'3':'2';
 function graphFor(s,d){
  if(s.station===0){
   const ops=beaconOrders(s,d),steps=ops.map((op,i)=>({id:'a'+i,op:'display',shape:'process',label:WORD[op],next:i+1<ops.length?'a'+(i+1):'end'}));
   return [node('start','start',steps[0]?.id||'end'),...steps,node('end','end')];
  }
  if(s.station===3){
   const times=repeatCount(s,d)||'?';
   return [node('start','start','init'),{id:'init',op:'display',shape:'process',label:'vueltas ← 0',next:'test'},
    {id:'test',op:'display',shape:'decision',label:'¿vueltas < '+times+'?',yes:'rail',no:'end'},
    {id:'rail',op:'display',shape:'process',label:'Colocar un riel',next:'inc'},
    {id:'inc',op:'display',shape:'process',label:'vueltas ← vueltas + 1',next:'test'},node('end','end')];
  }
  if(s.station===2||s.kind==='wire'){
   const op=s.kind==='compare'?d.choice:'>=';
   const y=s.kind==='wire'?d.yes:'pass',n=s.kind==='wire'?d.no:'wait';
   return [node('start','start','read'),node('read','readCharge','test'),{...node('test','decideLevel','',op+' '+s.limit),yes:y,no:n},
    node('pass','open','end'),node('wait','close','end'),node('end','end')];
  }
  let ops=['read','add','out'];
  if(s.kind==='fill')ops=['read',d.choice||'missing','out'];
  if(s.kind==='diagram')ops=d.blocks;
  const commands={read:'readCharge',add:'addCharge',sub:'subCharge',out:'showCharge'};
  const amount=s.kind==='number'?d.value:s.station===1?2:s.delta;
  const nodes=ops.map((op,i)=>node('op'+i,commands[op]||'missing',i+1<ops.length?'op'+(i+1):'end',op==='add'||op==='sub'?amount:''));
  return [node('start','start',nodes[0]?.id||'end'),...nodes,node('end','end')];
 }
 function options(s){
  if(s.kind==='blocks')return [['send','Emitir'],['off','Apagar'],['on','Encender']];
  if(s.kind==='diagram')return [['out','Mostrar carga'],['add','Sumar '+s.delta],['read','Leer carga'],['sub','Restar '+s.delta]];
  if(s.kind==='fill')return [['sub','Restar '+s.delta],['add','Sumar '+s.delta]];
  if(s.kind==='compare')return [['>','Mayor que '+s.limit],['>=','Mayor o igual a '+s.limit],['<','Menor que '+s.limit]];
  if(s.kind==='predict'){
   if(s.station===0)return [['on','Encendida'],['off','Apagada']];
   if(s.station===2)return [['wait','Seguir cerrada'],['pass','Abrir el paso']];
   return (s.station===1?[3,5,6]:[3,2,4]).map(n=>[String(n),String(n)]);
  }
  return [];
 }
 function lessonSource(s,d,lang){
  const pseudo=lang==='pseudo'||!['java','cpp','python','javascript'].includes(lang),py=lang==='python',end=pseudo||py?'':';';
  const readCharge=pseudo?'LEER carga':py?'carga = leer()':(lang==='javascript'?'let':'int')+' carga = leer();';
  if(s.station===0){
   const ops=beaconOrders(s,d);
   return ops.map(op=>pseudo?WORD[op].toUpperCase():WORD[op].toLowerCase()+'()'+end).join('\n');
  }
  if(s.station===2||s.kind==='wire'){
   const op=s.kind==='compare'?d.choice:'>=',cond='carga '+op+' '+s.limit;
   const yes=s.kind==='wire'&&d.yes==='wait'?'esperar':'abrir',no=s.kind==='wire'&&d.no==='pass'?'abrir':'esperar';
   if(pseudo)return readCharge+'\nSI '+cond+' ENTONCES\n  '+yes.toUpperCase()+'\nSINO\n  '+no.toUpperCase()+'\nFIN SI';
   if(py)return readCharge+'\nif '+cond+':\n    '+yes+'()\nelse:\n    '+no+'()';
   return readCharge+'\nif ('+cond+') {\n  '+yes+'();\n} else {\n  '+no+'();\n}';
  }
  if(s.station===3){
   const times=repeatCount(s,d);
   if(pseudo)return 'REPETIR '+times+' VECES\n  COLOCAR RIEL\nFIN REPETIR';
   if(py)return 'for vuelta in range('+times+'):\n    colocar_riel()';
   return 'for ('+(lang==='javascript'?'let':'int')+' vuelta = 0; vuelta < '+times+'; vuelta++) {\n  colocar_riel();\n}';
  }
  const g=graphFor(s,d);
  const cmds={readCharge,
   showCharge:pseudo?'MOSTRAR carga':py?'print(carga)':lang==='cpp'?'std::cout << carga;':lang==='java'?'System.out.println(carga);':'console.log(carga);'};
  let declared=false;
  return g.slice(1,-1).map(n=>{
   if(n.op==='readCharge'){
    const line=declared&&!pseudo?'carga = leer()'+end:cmds.readCharge;declared=true;return line;
   }
   if(cmds[n.op])return cmds[n.op];
   const operator=n.op==='subCharge'?(pseudo?'−':'-'):'+';
   return 'carga '+(pseudo?'←':'=')+' carga '+operator+' '+n.value+end;
  }).join('\n');
 }
 function evaluate(s,d){
  const first=starting(s),frames=[],cases=[];
  let world={...first},passed=false,message='',error='';
  function frame(patch,line,token=''){world={...world,...patch,line,token};frames.push(world);}
  if(s.station===0){
   const ops=beaconOrders(s,d);
   for(const [i,op] of ops.entries()){
    if(op==='on')frame({light:true},'La luz se encendió.','a'+i);
    else if(op==='off')frame({light:false},'La luz se apagó.','a'+i);
    else if(op==='send')frame({sent:world.sent||world.light},world.light?'El barco recibió tu señal.':'La lámpara estaba apagada al emitir.','a'+i);
   }
   if(s.kind==='touch'){passed=true;message='Encender cambia la baliza de apagada a encendida.';}
   else if(s.kind==='predict'){passed=d.choice===(world.light?'on':'off');message='La última orden fue Apagar. La baliza terminó apagada.';}
   else{
    passed=world.sent&&(!s.reverse||!world.light);
    message=passed?(s.reverse?'El barco recibió la señal y la baliza quedó apagada.':'El barco recibió tu señal porque la baliza ya tenía luz.'):
     world.sent?'El barco ya recibió la señal. Aún queda luz en la baliza.':ops.includes('send')?'Cuando intentaste emitir, la baliza estaba apagada.':'El barco aún espera la orden Emitir.';
   }
  }else if(s.station===3){
   const times=Number(repeatCount(s,d));
   if(s.kind==='number'&&(!/^\d{1,2}$/.test(d.value)||times>8))error='Escribe un número entero de 0 a 8.';
   if(!error){
    frame({turns:0},'El contador de vueltas empieza en 0.','init');
    for(let i=0;i<times;i++){
     frame({},i+' es menor que '+times+'. Se repite la orden.','test');
     frame({rails:world.rails+1},'Colocar un riel. Ahora hay '+(world.rails+1)+'.','rail');
     frame({turns:i+1},'El contador avanza a '+(i+1)+'.','inc');
    }
    frame({},times+' vueltas completas. El repetidor se detiene.','test');
    passed=s.kind==='touch'||(s.kind==='predict'?Number(d.choice)===world.rails&&d.choice!=='':world.rails===s.tiles);
    message=s.kind==='predict'?'Había 1 riel y colocaste 3 más. Ahora hay 4.':s.kind==='touch'?'Dos vueltas colocaron dos rieles.':passed?'Todos los huecos del puente tienen un riel.':'Colocaste '+world.rails+' de los '+s.tiles+' rieles necesarios.';
   }
  }else{
   const gate=s.station===2||s.kind==='wire',g=graphFor(s,d);
   const sample=gate?[first.charge,s.limit-1,s.limit,s.limit+2]:[first.charge,0,5];
   const charges=[...new Set(sample)];
   if(s.kind==='number'&&(!/^\d{1,2}$/.test(d.value)||Number(d.value)>12))error='Escribe un número entero de 0 a 12.';
   if(!error)for(const charge of charges){
    const result=root.FlowModel.run(g,{charge});
    const expected=gate?charge>=s.limit:charge+(s.station===1&&s.step<2?2:s.delta);
    const value=gate?result.gate:result.output;
    cases.push({input:charge,value,expected,ok:result.valid&&value===expected,trace:result.trace});
    if(!result.valid){error=result.error;break;}
   }
   const c=cases.find(x=>!x.ok)||cases[0];
   if(c){
    first.charge=c.input;world={...first};
    for(const f of c.trace){
     if(f.id==='start'||f.id==='end')continue;
     const n=g.find(x=>x.id===f.id);
     const patch={charge:f.memory.carga??world.charge};
     if(n.op==='open'||n.op==='close')patch.gate=n.op==='open';
     let line=root.FlowModel.label(n);
     if(f.error)line=f.error;
     else if(n.op==='decideLevel')line='La condición es '+(f.branch==='yes'?'verdadera.':'falsa.');
     else if(n.op==='addCharge'||n.op==='subCharge')line='Carga: '+f.before.carga+' → '+f.memory.carga+'.';
     else if(n.op==='showCharge')line='Mostrar la carga: '+f.output+'.';
     frame(patch,line,n.id);
    }
   }
   if(!error){
    const value=cases[0].value;
    passed=s.kind==='predict'?d.choice===(gate?(value?'pass':'wait'):String(value)):cases.every(x=>x.ok);
    if(s.kind==='touch')passed=true;
    if(gate)message=s.kind==='touch'?'3 es menor que 4. El sensor mantuvo cerrada la barrera.':s.kind==='predict'?'4 cumple «al menos 4». La barrera se abrió.':passed?'La barrera eligió el camino correcto con las tres cargas.':'Con carga '+c.input+', la barrera '+(c.value?'abrió':'quedó cerrada')+'. Debía '+(c.expected?'abrir.':'seguir cerrada.');
    else if(s.step<2&&s.station===1)message='La variable carga pasó de '+first.charge+' a '+world.charge+'.';
    else if(passed)message='La misma regla funcionó con las '+cases.length+' baterías.';
    else if(c.value===null)message='La máquina llegó a Fin sin mostrar la carga. ¿Qué instrucción entrega el resultado?';
    else message='Con entrada '+c.input+' mostraste '+c.value+'. La meta era '+c.expected+'.';
   }
  }
  const output=error||message;
  return {first,frames,passed:!error&&passed,message:output,cases};
 }
 function next(state){
  const d=state.drill?state.drill.draft:state.draft,s=lesson(state);
  if(!s||d.mark!=='ok'||!evaluate(s,d).passed)return false;
  if(state.drill){state.due[s.station]=Math.max(0,state.due[s.station]-2);state.drill=null;}
  else{state.cursor++;state.draft=empty();}
  return true;
 }
 function practice(state,station){
  if(!Number.isInteger(station)||station<0||station>=Math.floor(state.cursor/3))return false;
  state.round=1+state.round%99999;state.drill={station,draft:empty()};return true;
 }
 function reviewStation(state){
  const count=Math.floor(state.cursor/3);if(!count)return -1;
  const due=state.due.slice(0,count),highest=Math.max(...due);
  return highest?due.indexOf(highest):state.round%count;
 }
 root.RadioModel={STATIONS,WORD,TOTAL,empty,clean,lesson,starting,options,graphFor,evaluate,lessonSource,next,practice,reviewStation};
})(typeof window!=='undefined'?(window.Lumina=window.Lumina||{}):(globalThis.Lumina=globalThis.Lumina||{}));
