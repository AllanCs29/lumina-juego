/* Small, bounded flowchart interpreter. Learner text is data, never JavaScript. */
(function (root) {
 'use strict';
 const MAX_NODES = 16, MAX_STEPS = 120;
 const OPS = Object.freeze({
  start: ['Inicio', 'terminal'], end: ['Fin', 'terminal'],
  readCharge: ['Leer carga de la batería', 'io'], fixedCharge: ['Declarar carga: Integer', 'process'],
  addCharge: ['carga ← carga +', 'process'], subCharge: ['carga ← carga −', 'process'],
  mulCharge: ['carga ← carga ×', 'process'], showCharge: ['Mostrar carga', 'io'],
  decideCharge: ['¿carga es igual a', 'decision'], decideLevel: ['Comparar carga', 'decision'],
  readLogic: ['Leer energía, red y alarma', 'io'], decideSafe: ['¿Es seguro activar?', 'decision'],
  open: ['Activar mecanismo', 'process'], close: ['Mantener desactivado', 'process'],
  readSensors: ['Leer sensores: Integer[]', 'io'], initTotal: ['Declarar total: Integer', 'process'],
  addSensor: ['total ← total + sensores[', 'process'], showTotal: ['Mostrar total', 'io']
 });
 const TASKS = Object.freeze({
  variables: {
   title: 'La batería de repuesto', stage: '1 · Completar',
   goal: 'Cada batería necesita 4 unidades más de las que trae. Completa el cálculo para que la misma receta sirva con cualquier carga inicial.',
   lesson: 'El óvalo empieza o termina. El paralelogramo lee o muestra datos. El rectángulo cambia una variable. Sigue las flechas de arriba hacia abajo.',
   palette: [], result: 'charge',
   cases: [{charge:2, target:6}, {charge:4, target:8}, {charge:0, target:4}, {charge:7, target:11}],
   hints: ['La entrada cambia en cada prueba. No necesitas cambiar LEER.', 'La caja de cálculo suma la cantidad que escribas al valor recibido.', 'Prueba con la batería de 2: tiene que terminar en 6. ¿Cuánto necesitas añadir?']
  },
  metro: {
   title: 'El desvío de emergencia', stage: '2 · Corregir',
   goal: 'El desvío solo se activa con energía Y red Y ausencia de alarma. Repara la condición y sus salidas Sí/No; algunos cables están cruzados.',
   lesson: 'El rombo pregunta. Sale por Sí cuando la condición es verdadera y por No cuando es falsa. Las dos rutas deben llegar a Fin.',
   palette: [], result: 'gate',
   cases: Array.from({length:8}, (_,i) => ({energy:!!(i&4),network:!!(i&2),alarm:!!(i&1),target:!!(i&4)&&!!(i&2)&&!(i&1)})),
   hints: ['Comprueba primero dónde terminan las flechas Sí y No.', 'Si hay alarma, la máquina debe permanecer desactivada aunque haya energía y red.', 'Y exige todas las condiciones. O permite que una sola sea suficiente. Prueba ambas rutas.']
  },
  archive: {
   title: 'Una coordenada nueva', stage: '3 · Construir',
   goal: 'Construye un diagrama que lea sensores y muestre la suma de las posiciones 0 y 1. La posición 2 contiene otro dato y no debe formar parte de la suma.',
   lesson: 'Añade los bloques desde Inicio hasta Fin. Primero lee los datos, crea una variable total y después acumula las lecturas. Al reordenar los bloques, las flechas se vuelven a conectar.',
   palette: ['readSensors','initTotal','addSensor','showTotal'], result: 'total',
   cases: [{sensors:[4,6,18],target:10},{sensors:[8,1,7],target:9},{sensors:[0,3,99],target:3},{sensors:[-2,5,11],target:3}],
   hints: ['Un índice identifica una posición. La primera posición es 0, la segunda es 1.', 'Antes de sumar, crea total con el valor que no cambie el resultado de una suma.', 'Lee los sensores, inicia el acumulador, añade cada lectura necesaria y muestra total. Puedes cambiar el orden de las dos sumas.']
  }
 });
 const node = (id,op,next='',value='') => ({id,op,next,value,yes:'',no:''});
 function initial(id) {
  if (id==='variables') return [node('start','start','read'),node('read','readCharge','calc'),node('calc','addCharge','out'),node('out','showCharge','end'),node('end','end')];
  if (id==='metro') return [node('start','start','read'),node('read','readLogic','test'),{...node('test','decideSafe'),value:'OR',yes:'off',no:'on'},node('on','open','end'),node('off','close','end'),node('end','end')];
  return [node('start','start','end'),node('end','end')];
 }
 function sanitize(value) {
  if(!Array.isArray(value)||value.length>MAX_NODES) return null;
  const used=new Set(), out=[];
  const link=x=>typeof x==='string'&&/^[a-z][a-z0-9_-]{0,23}$/.test(x)?x:'';
  for(const item of value){
   if(!item||typeof item!=='object'||Array.isArray(item)||!Object.hasOwn(OPS,item.op)||!link(item.id)||used.has(item.id)) return null;
   used.add(item.id);
   out.push({id:item.id,op:item.op,next:link(item.next),yes:link(item.yes),no:link(item.no),value:typeof item.value==='string'?item.value.slice(0,32):typeof item.value==='number'&&Number.isFinite(item.value)?String(item.value):''});
  }
  return out;
 }
 function sanitizeDrafts(value){
  const out={};
  for(const id of Object.keys(TASKS)){
   const graph=sanitize(value?.[id]);
   if(!graph||graph.length<2)continue;
   const template=initial(id);
   if(id==='archive'){
    if(graph[0].id!=='start'||graph[0].op!=='start'||graph.at(-1).id!=='end'||graph.at(-1).op!=='end'||
       graph.slice(1,-1).some(n=>!TASKS.archive.palette.includes(n.op)))continue;
    for(let i=0;i<graph.length;i++)graph[i].next=graph[i+1]?.id||'';
    out[id]=graph;
   }else{
    if(graph.length!==template.length||template.some((n,i)=>n.id!==graph[i].id||n.op!==graph[i].op))continue;
    const editable=template.find(n=>n.id===(id==='variables'?'calc':'test'));
    const stored=graph.find(n=>n.id===editable.id);
    editable.value=stored.value;
    if(id==='metro'){
     editable.yes=stored.yes;editable.no=stored.no;
    }
    out[id]=template;
   }
  }
  return out;
 }
 function number(text){
  if(typeof text!=='string'||!/^[-+]?\d+$/.test(text.trim()))throw Error('Escribe un número entero en el bloque resaltado.');
  const value=Number(text);if(!Number.isSafeInteger(value)||Math.abs(value)>9999)throw Error('Usa un entero entre −9999 y 9999.');
  return value;
 }
 function run(graph,environment={}){
  const nodes=sanitize(graph),trace=[],memory={};let output=null,gate=null,current='start',error='',ended=false;
  if(!nodes||nodes.filter(n=>n.op==='start').length!==1||!nodes.some(n=>n.id==='start'&&n.op==='start')||nodes.filter(n=>n.op==='end').length!==1)
   return {valid:false,error:'El diagrama necesita un Inicio y un Fin.',trace,output,gate,memory};
  const byId=new Map(nodes.map(n=>[n.id,n]));
  const requireNumber=key=>{if(!Number.isFinite(memory[key]))throw Error('Primero lee o declara la variable '+key+'.');return memory[key];};
  for(let step=0;step<MAX_STEPS;step++){
   const n=byId.get(current);
   if(!n){error='Falta conectar una flecha a un bloque existente.';break;}
   const before={...memory};let next=n.next,branch='';
   try{
    switch(n.op){
     case 'start':break;
     case 'end':ended=true;break;
     case 'readCharge':if(!Number.isSafeInteger(environment.charge))throw Error('La batería necesita una carga entera.');memory.carga=environment.charge;break;
     case 'fixedCharge':memory.carga=number(n.value);break;
     case 'addCharge':memory.carga=requireNumber('carga')+number(n.value);break;
     case 'subCharge':memory.carga=requireNumber('carga')-number(n.value);break;
     case 'mulCharge':memory.carga=requireNumber('carga')*number(n.value);break;
     case 'showCharge':output=requireNumber('carga');break;
     case 'readLogic':
      for(const key of ['energy','network','alarm'])if(typeof environment[key]!=='boolean')throw Error('Los sensores deben ser booleanos.');
      memory.energia=environment.energy;memory.red=environment.network;memory.alarma=environment.alarm;break;
     case 'decideSafe':{
      if(!['energia','red','alarma'].every(k=>typeof memory[k]==='boolean'))throw Error('Primero lee los tres sensores.');
      if(!['AND','OR'].includes(n.value))throw Error('Elige Y u O para combinar los sensores.');
      const safe=n.value==='AND'?memory.energia&&memory.red&&!memory.alarma:memory.energia||memory.red||!memory.alarma;
      branch=safe?'yes':'no';next=n[branch];break;
     }
     case 'decideLevel':{
      const match=/^(>=|>|<) (\d{1,2})$/.exec(n.value);
      if(!match)throw Error('Elige cómo se compara la carga con el mínimo.');
      const charge=requireNumber('carga'),level=Number(match[2]);
      const yes=match[1]==='>='?charge>=level:match[1]==='>'?charge>level:charge<level;
      branch=yes?'yes':'no';next=n[branch];break;
     }
     case 'decideCharge':branch=requireNumber('carga')===number(n.value)?'yes':'no';next=n[branch];break;
     case 'open':gate=true;break;
     case 'close':gate=false;break;
     case 'readSensors':
      if(!Array.isArray(environment.sensors)||environment.sensors.length!==3||!environment.sensors.every(Number.isSafeInteger))throw Error('Se necesitan tres lecturas enteras.');
      memory.sensores=environment.sensors.slice();break;
     case 'initTotal':memory.total=number(n.value);break;
     case 'addSensor':{
      const total=requireNumber('total'),index=number(n.value);
      if(!memory.sensores)throw Error('Primero lee el arreglo sensores.');
      if(index<0||index>=memory.sensores.length)throw Error('El índice no existe: usa 0, 1 o 2.');
      memory.total=total+memory.sensores[index];break;
     }
     case 'showTotal':output=requireNumber('total');break;
    }
    for(const key of ['carga','total'])if(memory[key]!==undefined&&(!Number.isSafeInteger(memory[key])||Math.abs(memory[key])>1000000))throw Error('El valor creció demasiado. Revisa las conexiones.');
    if(Number.isFinite(memory.carga)&&((Number.isFinite(environment.chargeMin)&&memory.carga<environment.chargeMin)||(Number.isFinite(environment.chargeMax)&&memory.carga>environment.chargeMax)))throw Error('La carga salió del rango seguro del circuito (0–9).');
    trace.push({id:n.id,op:n.op,before,memory:{...memory},output,gate,next,branch});
    if(ended)break;
    current=next;
   }catch(err){error=err.message;trace.push({id:n.id,op:n.op,before,memory:{...memory},error});break;}
  }
  if(!ended&&!error)error='El recorrido no termina. Revisa la flecha que vuelve a un bloque anterior.';
  return {valid:ended&&!error,error,trace,output,gate,memory};
 }
 function verify(id,graph){
  const task=TASKS[id];if(!task)return {passed:false,cases:[],error:'Reto desconocido.'};
  const allowed=new Set(['start','end',...initial(id).map(n=>n.op),...task.palette]);
  if(!Array.isArray(graph)||graph.some(n=>!allowed.has(n?.op)))return {passed:false,cases:[],error:'Usa los bloques de este reto.'};
  // Early scaffolds retain their structure; only the intended fields are editable.
  if(id!=='archive'){
   const expected=initial(id);
   if(graph.length!==expected.length||expected.some(n=>!graph.some(v=>v.id===n.id&&v.op===n.op)))return {passed:false,cases:[],error:'Conserva los bloques del diagrama y repara sus datos o conexiones.'};
  }
  const cases=task.cases.map(env=>{const result=run(graph,env),value=task.result==='gate'?result.gate:result.output;return {...result,value,correct:result.valid&&value===env.target};});
  return {passed:cases.every(x=>x.correct),cases,error:cases.find(x=>!x.valid)?.error||''};
 }
 function label(n){
  if(!n)return 'Paso';
  const value=String(n.value??'').trim()||'…';
  if(n.op==='decideLevel')return '¿carga '+value.replace('>=','≥')+'?';
  if(n.op==='decideSafe')return '¿energía '+(n.value==='AND'?'Y':'O')+' red '+(n.value==='AND'?'Y':'O')+' NO alarma?';
  if(['fixedCharge','initTotal'].includes(n.op))return (n.op==='fixedCharge'?'carga':'total')+': Integer ← '+value;
  if(n.op==='addSensor')return 'total ← total + sensores['+value+']';
  if(n.op==='decideCharge')return '¿carga = '+value+'?';
  if(['addCharge','subCharge','mulCharge'].includes(n.op))return OPS[n.op][0]+' '+value;
  return OPS[n.op]?.[0]||n.label||'Instrucción';
 }
 function fromVariables(program){
  const graph=[node('start','start','initial'),node('initial','fixedCharge','test','1')];
  for(const [i,raw] of program.entries()){
   const old={ADD1:['addCharge','1'],ADD2:['addCharge','2'],SUB1:['subCharge','1'],DOUBLE:['mulCharge','2']}[raw];
   const op=old?.[0]||({ADD:'addCharge',SUB:'subCharge',MUL:'mulCharge'}[raw?.type]);
   if(!op)continue;
   graph[graph.length-1].next='op'+i;
   graph.push(node('op'+i,op,'test',old?.[1]??String(raw.value??'')));
  }
  graph.push({...node('test','decideCharge','','5'),yes:'on',no:'off'},node('on','open','end'),node('off','close','end'),node('end','end'));
  return graph;
 }
 function fromOperations(ops,labels){
  const graph=[node('start','start',ops.length?'op0':'end')];
  for(const [i,op] of ops.entries()){
   const id='op'+i,next=i+1<ops.length?'op'+(i+1):'end';
   const block=(suffix,shape,label,link)=>({id:id+suffix,op:'display',shape,label,next:link});
   if(op==='REPEAT3_ADD2'){
    graph.push(block('','process','vueltas ← 0',id+'test'),
     {...block('test','decision','¿vueltas < 3?',''),yes:id+'body',no:next},
     block('body','process','carga ← carga + 2',id+'inc'),
     block('inc','process','vueltas ← vueltas + 1',id+'test'));
   }else graph.push(block('',/^(READ|ENERGY|NETWORK|NOT_ALARM|OUTPUT)/.test(op)?'io':'process',labels[op]||op,next));
  }
  graph.push(node('end','end'));return graph;
 }
 function fromRobot(commands){
  const graph=[node('start','start',commands.length?'r0':'end')];
  function sequence(items,prefix,exit){
   for(const [i,c] of items.entries()){
    const id=prefix+i,next=i+1<items.length?prefix+(i+1):exit;
    if(c.type==='REPEAT'){
     graph.push({id,op:'display',shape:'process',label:'vueltas ← 0',next:id+'test'},
      {id:id+'test',op:'display',shape:'decision',label:'¿vueltas < '+c.count+'?',yes:c.body.length?id+'_0':id+'inc',no:next});
     sequence(c.body,id+'_',id+'inc');
     graph.push({id:id+'inc',op:'display',shape:'process',label:'vueltas ← vueltas + 1',next:id+'test'});
    }else graph.push({id,op:'display',shape:'process',label:root.Program.format([c]),next});
   }
  }
  sequence(commands,'r','end');graph.push(node('end','end'));return graph;
 }
 root.FlowModel=Object.freeze({OPS,TASKS,MAX_NODES,MAX_STEPS,initial,sanitize,sanitizeDrafts,run,verify,label,fromVariables,fromOperations,fromRobot});
})(typeof window!=='undefined'?(window.Lumina=window.Lumina||{}):(globalThis.Lumina=globalThis.Lumina||{}));
