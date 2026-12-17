import {intro,foundations} from './foundations.js?v=1.7.0';
import {languages,printLine,translate,convertExpr,show} from './engine.js?v=1.7.0';

export const sections=[intro,
 {id:'logic',title:'Lógica de programación',summary:'Expresa una idea con instrucciones y decisiones.',units:[
  ['voz','Tu primer programa','Mostrar texto y construir una instrucción.','mensaje'],
  ['calculos','Texto o cálculo','Números, comillas, decimales y operaciones.'],
  ['cajas','Guarda un dato','Variables, tipos y cambios de estado.'],
  ['tipos','Elige el tipo de dato','Distingue texto, enteros, decimales y valores lógicos.'],
  ['rutas','Toma decisiones','Comparaciones, valores lógicos, si y si no.'],
  ['funciones','Una regla reutilizable','Parámetros, retornos y condiciones combinadas.'],
  ['caja','Prueba de lógica','Calcula el costo de envío de pedidos nuevos.','envio',true]
 ]},
 {id:'algo',title:'Diseño de algoritmos',summary:'Divide un problema, programa la solución y ponla a prueba.',units:[
  ['mapa','Planifica el recorrido','Orden, descomposición y diagramas de flujo.'],
  ['bucle','Una tarea que se repite','Ciclos, contadores y condición de salida.'],
  ['lista','Trabaja con varios datos','Listas, índices y recorridos seguros.'],
  ['suma','Acumula y filtra','Sumas, búsqueda y decisiones dentro de ciclos.'],
  ['busca','Busca con menos pasos','Búsqueda lineal, búsqueda binaria y costo de un algoritmo.'],
  ['pruebas','Pon a prueba tu código','Detecta fallos, prueba límites y revisa cambios.'],
  ['balance','Prueba de algoritmos','Diseña y escribe un algoritmo con datos nuevos.','filtro',true]
 ]},
 {id:'web',title:'Desarrollo web',summary:'Crea una aplicación que funciona en el navegador.',units:[
  ['html','Construye una pantalla','HTML, contenido semántico y controles accesibles.'],
  ['css','Diseña sus estados','Estilos, selectores, contraste y diseño adaptable.'],
  ['eventos','Dale vida al botón','JavaScript, eventos, memoria y actualización del DOM.'],
  ['habito','Proyecto · Mi hábito','Monta, prueba y descarga un contador funcional.','habito',true]
 ]},
 {id:'data',title:'Automatización de datos',summary:'Convierte una tabla en un informe repetible con Python.',units:[
  ['csv','Lee un archivo','Columnas, filas y conversión de texto a números.'],
  ['limpia','Valida cada registro','Campos vacíos, registros inválidos y límites.'],
  ['informe','Calcula un resumen','Filtra movimientos y acumula resultados.'],
  ['reporte','Proyecto · Mi informe','Procesa un CSV real y exporta el resultado.','reporte',true]
 ]}
];
export const projects={
 mensaje:{name:'Mi primer programa',file:'saludo',about:'Un programa que imprime dos mensajes en el orden que decidiste.'},
 envio:{name:'Cotizador de envíos',file:'envio',about:'Prueba cuánto paga cada cliente según el pedido y su membresía.'},
 filtro:{name:'Analizador de ventas',file:'ventas',about:'Suma los importes que cumplen la regla de tu función.'},
 habito:{name:'Mi hábito',file:'mi-habito',about:'Una aplicación web con meta, contador y guardado local.'},
 reporte:{name:'Resumen de ventas',file:'informe',about:'Convierte una tabla de movimientos en un informe descargable.'}
};
export const units=sections.flatMap((s,section)=>s.units.map(([id,title,summary,award,exam],index)=>({
  id,title,summary,award,exam:!!exam,section,track:s.id,index,intro:s.id==='base',
  specialty:['web','data'].includes(s.id),theme:Math.max(0,section-1),
  previous:s.units[index-1]?.[0]||({logic:'decidir',algo:'caja',web:'balance',data:'balance'})[s.id]
})));
export const byId=id=>units.find(u=>u.id===id);
export function unlocked(u,done,returning=false){
  return !!u&&(!u.previous||!!done[u.id]||!!done[u.previous]||(returning&&u.id==='voz'));
}
export function nextUnit(done,track,skipIntro=false){
  return units.find(u=>!done[u.id]&&!(skipIntro&&u.intro)&&(!u.specialty||u.track===track)&&unlocked(u,done,skipIntro));
}
export function currentLang(u,selected){return u.intro?'pseudo':u.track==='web'?'web':u.track==='data'?'py':selected;}
export function languageLabel(u,lang){
  if(u.intro)return u.id==='pasos'?'Lógica':'Pseudocódigo';
  return u.track==='web'?({html:'HTML',css:'CSS',eventos:'JavaScript',habito:'Web'})[u.id]:languages[currentLang(u,lang)];
}
const stdout=(...results)=>[[{},results]];
const single=(arr,key,fn)=>arr.map(n=>[{[key]:n},fn(n)]);
const placeholder='§';
export function lesson(id,selected='py',seed=0){
  if(byId(id)?.intro)return foundations(id,seed);
  const unit=byId(id),l=currentLang(unit,selected),variant=seed%3,other=seed%2;
  const a=2+variant,b=3+variant,limit=5+variant,names=['Nube','Río','Sol'],word=names[variant];
  const print=expr=>printLine(expr,l),tr=(s,i={})=>translate(s,l,i),ex=x=>convertExpr(x,l);
  const output=l==='py'?'print':l==='java'?'System.out.println':'cout';
  const logicAnd=l==='py'?'and':'&&',logicOr=l==='py'?'or':'||';
  const count=ex('len(datos)');
  const step=(kind,prompt,tip,hint,more)=>({kind,prompt,tip,hint,lang:l,...more});
  function piece(prompt,tip,base,items,cases,hint,extra={}){
    const code=tr(base,cases[0][0]),choices=items.map(ex);
    return step('piece',prompt,tip,hint,{base:code,choices,answer:choices[0],cases,...extra});
  }
  function predict(prompt,tip,py,answers,hint,input={}){
    return step('predict',prompt,tip,hint,{code:tr(py,input),choices:answers.map(String),answer:String(answers[0]),input});
  }
  function build(prompt,tip,words,sep,cases,hint,extra={}){
    return step('build',prompt,tip,hint,{words,sep,answer:words.join(sep),cases,...extra});
  }
  function write(prompt,tip,source,cases,hint,extra={}){
    const input=cases[0][0];
    return step('write',prompt,tip,hint,{answer:tr(source,input),cases,initial:'',...extra});
  }
  function choose(prompt,tip,code,choices,hint,extra={}){
    return step('choose',prompt,tip,hint,{code,choices,answer:choices[0],...extra});
  }
  function scene(prompt,tip,code,choices,hint,preview,extra={}){
    return step('visual',prompt,tip,hint,{base:code,choices,answer:choices[0],preview,...extra});
  }
  const greet=['Hola','Buen día','Hey'][variant];
  const text='"'+greet+'"',msg='"'+word+'"',start=print(placeholder).split(placeholder);
  const fee=50+variant*10,threshold=400+variant*100;
  const trackCases=[[threshold,0],[threshold-1,0],[threshold-1,1],[threshold+35,0],[0,0],[0,1]].map(([total,socio])=>[{total,socio},total>=threshold||socio===1?0:fee]);
  const sumCases=[[a,1,5],[],[0],[-2,4],[-5,-1,8,9]].map(datos=>[{datos},datos.reduce((s,n)=>s+n,0)]);
  const cut=10+variant*5;
  const saleCases=[[cut-1,cut,cut+2],[],[cut-1],[cut],[cut,cut],[30,-4,1,cut+1],[0,0,0]].map(datos=>[{datos},datos.reduce((s,n)=>n>=cut?s+n:s,0)]);
  const countBody='i = 0\ntotal = 0\nwhile i < len(datos):\n  total = total + datos[i]\n  i = i + 1\nreturn total';
  const filterBody='i = 0\ntotal = 0\nwhile i < len(datos):\n  if datos[i] >= '+cut+':\n    total = total + datos[i]\n  i = i + 1\nreturn total';
  const first=variant===0?'Hola, mundo':variant===1?'Hola, norte':'Hola, equipo';
  const twoLines='print("'+first+'")\nprint("'+word+'")';
  const statementTip=l==='py'?'Usa paréntesis y comillas dobles.':l==='java'?'Respeta las mayúsculas y termina cada orden con ;':'Usa << para enviar texto a cout. endl termina la línea.';
  const loop='i = 0\nwhile i < '+b+':\n  print(i)\n  i = i + 1';
  const loopTip=l==='py'?'Las líneas con sangría pertenecen al ciclo.':'Las llaves { } rodean las órdenes que se repiten.';
  const title=['Agua','Lectura','Caminata'][variant],goal=3+variant;
  const day=['lunes','sábado','jueves'][variant],missingDay=['martes','miércoles','domingo'][variant];
  const change=['informe.txt','precio.txt','ventas.txt'][variant];
  const controlText=['Sumar','Registrar','Añadir'][variant];
  const csv='dia,importe\nlunes,'+a+'0\nmartes,-5\nmiércoles,30';
  const checkData=[[20,-5,30],[],[5,0,-1],[25,26],[-2,-3],[8,10,7,50],[cut-1,cut,cut+1],[cut,cut,-cut]].map(datos=>[{datos},datos.reduce((s,n)=>n>=cut?s+n:s,0)]);
  switch(id){
    case 'voz':return [
      piece('Haz que Milo diga «'+greet+'»','En pseudocódigo usaste MOSTRAR. En '+languages[l]+' usamos '+output+'. Elige la pieza que completa la instrucción.','print(§)',[text,'"Adiós"','"Gracias"'],stdout(greet),'Elige el texto que coincide con el saludo. Las comillas señalan dónde empieza y termina el mensaje.',{explain:'Las comillas indican que hay texto. Milo muestra lo que está dentro.'}),
      {...predict('¿Qué dirá Milo?','Elige lo que verás en el globo de Milo al ejecutar la instrucción de abajo.','print('+msg+')',[word,msg,output],'Busca las letras entre comillas. Solo esas letras llegan al globo.'),quoteDemo:true,examplePair:[print('"Luz"'),'Luz']},

      build('Arma el saludo «'+first+'»','Toca las piezas en orden. Toca una pieza colocada para quitarla o arrástrala para moverla.',[start[0],'"'+first+'"',start[1]],'',stdout(first),'Primero la orden de salida, después el mensaje entre comillas y al final el cierre.'),
      write('Cambia el mensaje a «'+word+'»','Prueba a cambiar solo lo que está entre comillas. Verás el resultado mientras escribes.','print('+msg+')',stdout(word),'Reemplaza el saludo que está dentro de las comillas por '+word+'.',{initial:print(text),example:print('"Sol"')}),
      write('Escribe tu primer programa','Muestra «'+first+'» y debajo «'+word+'». Una instrucción por línea. '+statementTip,twoLines,stdout(first,word),'Escribe dos órdenes de salida. La primera imprime el saludo y la segunda el nombre.',{example:print('"Aprendo"')+'\n'+print('"a programar"'),lines:3,project:'mensaje'})
    ];
    case 'calculos':return [
      piece('Consigue '+(a+b)+' puntos','Elige la expresión que calcula la suma y muestra el total en pantalla. Las comillas convierten la cuenta en texto.','print(§)',[a+' + '+b,'"'+a+' + '+b+'"',a+' * '+b],stdout(a+b),'Usa el signo + y deja los números fuera de las comillas.'),
      {...predict('¿Texto o resultado?','El símbolo * sirve para multiplicar. Fíjate en las comillas. ¿Verás la cuenta escrita o su resultado?','print("'+b+' * 2")',[b+' * 2',b*2,b+2],'Entre comillas todo es texto. El signo * representa una multiplicación fuera de ellas.'),examplePair:[print('"8 + 1"'),'8 + 1']},
      piece('Calcula el precio de '+a+' boletos','Cada boleto cuesta 8 pesos. Usa * para multiplicar y obtener lo que pagarás en total.','print(§)',[a+' * 8','8 + '+a,'"8"'],stdout(a*8),'Cada boleto vale 8. Repite ese valor '+a+' veces.'),
      piece('Suma medio litro a '+a+' litros','Para cantidades con fracción usa un número decimal. En el código se escribe con punto.','print(§)',[a+' + 0.5',a+' + 5','"'+a+'.5"'],stdout(a+0.5),'Necesitas una cantidad numérica. Medio litro se escribe 0.5.'),
      write('Calcula el precio del pedido','Cada caja vale '+b+' y hay '+a+' cajas. Suma 4 de envío. Escribe una operación dentro de la instrucción de salida.','print('+a+' * '+b+' + 4)',stdout(a*b+4),'Primero multiplica el precio por la cantidad. Fuera del producto, suma el envío.',{initial:print(a+' + '+b),example:print('2 * 3 + 1')})
    ];
    case 'cajas':return [
      piece('Guarda '+b+' en monedas','Una variable es como una caja con nombre. El signo = guarda el valor de la derecha en la caja de la izquierda.'+(l==='py'?'':' int declara una caja para enteros.'),'monedas = §\nprint(monedas)',[String(b),String(a),'0'],stdout(b),'Mira el nombre monedas. Primero guarda el número que vas a mostrar.'),
      predict('Mira dentro de la caja','Al cambiar un valor, el anterior se sustituye. Lee las líneas de arriba abajo.','vidas = '+b+'\nvidas = vidas - 1\nprint(vidas)',[b-1,b,b+1],'Se resta una vida al número que había en la caja.'),
      build('Duplica la energía y muéstrala','Ordena las tres líneas. Primero guarda la energía inicial, luego multiplícala por dos y al final muestra el total.',tr('energia = '+a+'\nenergia = energia * 2\nprint(energia)').split('\n'),'\n',stdout(a*2),'Primero crea la variable, luego actualiza su valor y al final muestra el resultado.'),
      piece('Muestra el valor de la caja','Ahora elige qué escribir en el código. Sin comillas se usa el contenido de una variable. Entre comillas se muestra su nombre como texto.','puntos = '+b+'\nprint(§)',['puntos','"puntos"','0'],stdout(b),'Elige puntos sin comillas.',{box:'puntos',explain:'Se mostró el número guardado en puntos. Si escribes "puntos", aparece la palabra.'}),
      write('Repara el contador','A Milo le quedan '+b+' llaves y encuentra 2 más. Actualiza llaves para que muestre el total.','llaves = '+b+'\nllaves = llaves + 2\nprint(llaves)',stdout(b+2),'El número inicial ya está guardado. En la segunda línea suma lo que encontró.',{initial:tr('llaves = '+b+'\nllaves = llaves - 2\nprint(llaves)'),lines:4})
    ];
    case 'tipos':{
      const truth=show(true,l),no=show(false,l);
      const names=l==='py'?['str','int','float','bool']:l==='java'?['String','int','double','boolean']:['string','int','double','bool'];
      const info=l==='py'?'Python reconoce el tipo por el valor que guardas.':'El tipo se escribe antes del nombre de la variable.';
      return [
        choose('Identifica un código postal','Un dato puede parecer un número y ser texto. Para conservar el cero inicial, ¿qué guardarías?', 'Código postal · 0'+b+'12'+a,['"0'+b+'12'+a+'"',b+'12'+a,truth],'Las comillas conservan todos los caracteres, incluido el primer cero.',{explain:'El código se guarda como texto ('+names[0]+'). Así puedes conservar los ceros iniciales.'}),
        predict('¿Cuánto pesa el paquete?',info+' '+names[1]+' indica un entero y '+names[2]+' un número con decimales.','peso = '+a+'.5\nprint(peso + 1)',[b+'.5',String(b),a+'.5'],'Añade una unidad y conserva la parte decimal.'),
        choose(['Guarda si hay conexión','Guarda si la puerta está abierta','Guarda si la mochila está llena'][variant],'Un dato lógico ('+names[3]+') solo admite dos valores. '+truth+' significa sí y '+no+' significa no. ¿Cómo guardas un sí?',(l==='py'?'':names[3]+' ')+['enLinea','abierta','llena'][variant]+' = …'+(l==='py'?'':';'),[truth,'"'+truth+'"',no],'Las comillas convierten el valor en texto.',{explain:'Después podrás tomar decisiones con este valor lógico.'}),
        write('Recupera el precio correcto','El precio se guardó como texto por error. Cámbialo a un número decimal y suma 2 de empaque.'+(l==='py'?'':' Cambia también el tipo a double.'),'precio = '+a+'.5\nprint(precio + 2)',stdout(a+2.5),'Quita las comillas del precio. El punto separa los decimales.',{initial:tr('precio = "'+a+'.5"\nprint(precio + 2)'),example:tr('peso = 1.5\nprint(peso + 1)'),lines:3})
      ];
    }
    case 'rutas':return [
      predict('¿Es verdadera la comparación?','Una comparación da un valor lógico. Verdadero significa sí y falso significa no. El signo > se lee «mayor que».','print('+b+' > '+a+')',[show(true,l),show(false,l),b],'Compara los dos números. ¿El de la izquierda es más grande?'),
      piece('Deja pasar desde '+limit+' puntos','if toma una decisión. Cuando la pregunta se cumple, ejecuta su bloque. else indica qué ocurre en el otro caso.','puntos = '+limit+'\nif puntos § '+limit+':\n  print("Pasa")\nelse:\n  print("Espera")',['>=','>','<'],stdout('Pasa'),'Si aceptas el número exacto necesitas incluir la igualdad.'),
      predict('Sigue una sola rama','== pregunta si dos valores son iguales. Una sola = guarda un valor.','llaves = '+a+'\nif llaves == '+b+':\n  print("Abre")\nelse:\n  print("Pide llave")',['Pide llave','Abre','Ambos'],'Las cantidades son distintas. Sigue el camino de else.'),
      piece('Entra con pase o con invitación','Con '+logicOr+' basta que se cumpla una de las dos preguntas. Con '+logicAnd+' se tienen que cumplir ambas.','pase = '+other+'\nentrada = '+(1-other)+'\nif pase == 1 § entrada == 1:\n  print("Adelante")\nelse:\n  print("Espera")',['or','and'],stdout('Adelante'),'Solo una de las dos opciones vale 1. Eso basta para entrar.'),
      write('Decide si la batería alcanza','Muestra Pasa si carga es al menos '+limit+'. Con menos energía muestra Espera. Corrige el límite de la pregunta.','if carga >= '+limit+':\n  print("Pasa")\nelse:\n  print("Espera")',[limit,limit-1,limit+1].map(carga=>[{carga},[carga>=limit?'Pasa':'Espera']]),'La batería con el valor exacto también alcanza. Prueba >=.',{initial:tr('if carga > '+limit+':\n  print("Pasa")\nelse:\n  print("Espera")'),lines:5})
    ];
    case 'funciones':return [
      piece('Devuelve el doble','Elige la expresión que devuelve el doble de x para cualquier número. El signo * multiplica.','return §',['x * 2','x + 2','x'],single([b,0,9],'x',n=>n*2),'Multiplica el parámetro x por 2. Debe servir con cualquier entrada.',{fn:'doble'}),
      predict('¿Cuánto cobra la función?','Ahora busca lo que return entrega a quien llamó a la función. Ese valor puede usarse en otra operación sin aparecer en pantalla. Sustituye kilos por la entrada.','return kilos * 3 + 1',[b*3+1,b*3,b+1],'Multiplica kilos por 3 y suma 1 de empaque.',{kilos:b}),
      piece('Pide los dos permisos','Con '+logicAnd+' las dos condiciones tienen que cumplirse. El número 1 indica un permiso activo.','if luz == 1 § radio == 1:\n  return 1\nreturn 0',['and','or'],[[{luz:1-other,radio:other},0],[{luz:1,radio:1},1],[{luz:other,radio:1-other},0]],'Si falta uno de los dos permisos, el otro por sí solo es insuficiente.',{fn:'permiso'}),
      write('Calcula un precio variable','Tu función recibe unidades. Cobra '+b+' por cada una y añade 2 de empaque. Devuelve el precio final.','return unidades * '+b+' + 2',single([a,1,0,9],'unidades',n=>n*b+2),'Multiplica unidades por el precio y añade 2. Usa return para entregar el total.',{fn:'precio',example:tr('return unidades + 1')})
    ];
    case 'caja':return [
      choose('Elige la prueba que revela el fallo','La tienda promete envío gratis desde '+threshold+'. El programa exige más de '+threshold+'. ¿Qué importe deja ver el error?',tr('if total > '+threshold+':\n  return 0\nreturn '+fee),[String(threshold),String(threshold-1),String(threshold+1)],'Prueba exactamente el primer valor que debería entrar.'),
      piece('Prepara una regla para socios','Un socio siempre recibe envío gratis. Para los demás, la compra debe llegar a '+threshold+'.','if total >= '+threshold+' § socio == 1:\n  return 0\nreturn '+fee,['or','and'],trackCases,'Una de las dos condiciones basta.',{fn:'envio'}),
      write('Construye el cotizador','Ahora cambia la tarifa. Cobra '+(fee+10)+' si el total es menor que '+(threshold+100)+' y socio vale 0. En cualquier otro caso devuelve 0.','if total < '+(threshold+100)+' and socio == 0:\n  return '+(fee+10)+'\nreturn 0',[[threshold,0],[threshold+99,0],[threshold+100,0],[0,1],[threshold+115,1],[threshold+120,0]].map(([total,socio])=>[{total,socio},total<threshold+100&&socio===0?fee+10:0]),'Combina las dos condiciones con '+logicAnd+'. Devuelve la tarifa dentro de la condición y 0 fuera.',{fn:'envio',lines:5,project:'envio',example:tr('if total == 0:\n  return 1\nreturn 2')})
    ];
    case 'mapa':return [
      step('grid','Lleva a Milo al cristal','Cada flecha ejecuta una orden. Elige un recorrido que evite las rocas y observa el programa que vas formando.',['Ve primero a la derecha. Busca una columna libre para bajar.','Avanza dos veces hacia arriba y busca la fila sin rocas.','Busca la columna de la derecha antes de bajar.'][variant],{level:variant,steps:7}),
      build('Dibuja el plan del viaje','Ordena el diagrama. El paralelogramo recibe o muestra datos. El rectángulo hace un cálculo.',['Leer distancia','Calcular doble','Mostrar resultado'],'\n',null,'Necesitas el dato antes de hacer el cálculo. Al final muestra lo que obtuviste.',{flow:true,flowValue:a}),
      choose('Conecta la salida Sí','El rombo hace una pregunta. La flecha Sí lleva a la acción que corresponde cuando la pregunta se cumple.','¿carga ≥ '+limit+'?',['Abrir el paso','Esperar carga'],'Si se cumple la condición ya hay suficiente energía.',{diamond:true}),
      step('grid','Ahora busca la ruta más corta','Llega al cristal en cuatro pasos. Si te desvías puedes deshacer la última orden.','Busca dos movimientos horizontales y dos verticales. Las rocas marcan qué orden sirve.',{level:(variant+1)%3,steps:4})
    ];
    case 'bucle':return [
      piece('Detén el ciclo al llegar a '+b,'while significa «mientras». Antes de cada vuelta se comprueba la condición. '+loopTip,'i = 0\nwhile i § '+b+':\n  i = i + 1\nprint(i)',['<','<=','>'],stdout(b),'El ciclo debe parar cuando i ya valga '+b+'.'),
      predict('¿Qué números salen?','Puedes mostrar un número en cada vuelta. El contador i empieza en cero.',loop,[Array.from({length:b},(_,k)=>k).join(', '),String(b),'0, '+b],'Se muestra i y luego se le suma 1. Se detiene antes de mostrar '+b+'.'),
      piece('Evita el ciclo infinito','La pregunta del ciclo debe acercarse a una salida. Si el contador no cambia, se repite para siempre.','i = 0\nwhile i < '+b+':\n  i = i + §\nprint(i)',['1','0','-1'],stdout(b),'Necesitas sumar un paso positivo por vuelta.'),
      write('Cuenta hacia atrás','Muestra todos los números desde n hasta 1, uno por línea. Cuando n vale cero, la pantalla queda vacía.','while n > 0:\n  print(n)\n  n = n - 1',single([b,0,1,6],'n',n=>Array.from({length:n},(_,i)=>n-i)),'Muestra n antes de restar 1. La condición termina al llegar a cero.',{initial:tr('while n >= 0:\n  print(n)\n  n = n - 1',{n:b}),lines:5})
    ];
    case 'lista':return [
      predict('Encuentra la primera casilla','Los corchetes indican una posición. La primera es 0. Aquí elige el dato guardado en esa posición.','print(datos[0])',[a,b,9],'La casilla 0 es la primera de la izquierda.',{datos:[a,b,9]}),
      piece('Lee la última medición',count+' cuenta las casillas. Si hay tres, sus posiciones son 0, 1 y 2.','return datos[§]',['len(datos) - 1','len(datos)','0'],[[{datos:[2,8,b]},b],[{datos:[9]},9],[{datos:[5,1]},1]],'Resta uno al tamaño antes de elegir la casilla.',{fn:'ultimo'}),
      piece('Recorre sin salirte','Usa el contador como índice. Una lista vacía debe saltarse todas las vueltas.','i = 0\nwhile i § len(datos):\n  print(datos[i])\n  i = i + 1',['<','<=','>'],[[{datos:[b,a,8]},[b,a,8]],[{datos:[]},[]]],'El índice válido más alto siempre es menor que el tamaño.'),
      write('Muestra cada dato duplicado','Repara la línea que envía cada elemento a la pantalla. Con una lista vacía, guarda silencio.','i = 0\nwhile i < len(datos):\n  print(datos[i] * 2)\n  i = i + 1',[[b,1],[2,-4,0],[]].map(datos=>[{datos},datos.map(n=>n*2)]),'Usa el índice para obtener el dato antes de multiplicar.',{initial:tr('i = 0\nwhile i < len(datos):\n  print(i * 2)\n  i = i + 1'),lines:6})
    ];
    case 'suma':return [
      piece('Recuerda lo que llevas','Un acumulador conserva el total anterior y añade el dato de la vuelta actual.',countBody.replace('total + datos[i]','§'),['total + datos[i]','datos[i]','total + i'],sumCases,'Suma el valor de la casilla, no su posición.',{fn:'suma'}),
      predict('¿Qué regresa la búsqueda?','Ahora busca la posición del dato. La función devuelve i en cuanto encuentra una coincidencia. Si llega al final, devuelve −1.','i = 0\nwhile i < len(datos):\n  if datos[i] == '+b+':\n    return i\n  i = i + 1\nreturn -1',[1,0,-1],'El dato buscado está en la segunda posición. Los índices empiezan en 0.',{datos:[a,b,b,9]}),
      piece('Cuenta solo los positivos','Una condición dentro del ciclo decide cuándo aumentar el contador. El índice avanza en todas las vueltas.','i = 0\ntotal = 0\nwhile i < len(datos):\n  if datos[i] > 0:\n    total = total + §\n  i = i + 1\nreturn total',['1','datos[i]','i'],[[{datos:[0,b,-3,7]},2],[{datos:[]},0],[{datos:[5]},1]],'Cuenta una coincidencia por cada valor positivo.',{fn:'positivos'}),
      write('Suma solo los negativos','Corrige el filtro para sumar únicamente los números menores que cero.','i = 0\ntotal = 0\nwhile i < len(datos):\n  if datos[i] < 0:\n    total = total + datos[i]\n  i = i + 1\nreturn total',[[0,-b,7],[],[-2,-4],[1]].map(datos=>[{datos},datos.filter(n=>n<0).reduce((s,n)=>s+n,0)]),'Pregunta por datos[i] dentro del ciclo. Mantén el avance de i fuera de la condición.',{initial:tr('i = 0\ntotal = 0\nwhile i < len(datos):\n  if datos[i] > 0:\n    total = total + datos[i]\n  i = i + 1\nreturn total'),fn:'gastos',lines:9})
    ];
    case 'busca':{
      const values=Array.from({length:7},(_,i)=>a+i*b),goalIndex=[6,0,4][variant],target=values[goalIndex];
      const scan='i = 0\nwhile i < len(datos):\n  if datos[i] == objetivo:\n    return i\n  i = i + 1\nreturn -1';
      const trials=[[[a,b,a],a],[[a,b,a],b],[[],b],[[a],b],[[b,a,7],7]].map(([datos,objetivo])=>[{datos,objetivo},datos.indexOf(objetivo)]);
      return [
        choose('Cuenta las comparaciones','Una búsqueda lineal mira cada dato de izquierda a derecha y para al encontrar el objetivo. ¿Cuántos datos miras para hallar '+values[5]+'?',values.join('   ·   '),['6','5','7'],'El primer dato cuenta como una comparación, aunque su índice sea 0.',{explain:'En el peor caso recorres los n elementos. Este costo se escribe O(n).'}),
        step('search','Encuentra el '+target+' en tres toques','En una lista ordenada puedes descartar la mitad en cada paso. Toca el centro de las casillas activas y compara su valor con '+target+'.','Cuenta las casillas activas. Toca la que deja el mismo número a cada lado.',{values,target}),
        choose('¿Cuándo sirve partir por la mitad?','La búsqueda binaria descarta una mitad después de cada comparación. ¿Qué lista está ordenada de menor a mayor?','Busca '+b+' sin revisar todos los datos.',[[a,b,b+3,b+7].join(', '),[b+3,a,b,b+7].join(', '),[a,b+7,b,b+3].join(', ')],'La lista debe ir de menor a mayor. Así sabes de qué lado podrían estar los valores menores.',{explain:'En una lista ordenada, duplicar su tamaño agrega como máximo una comparación al peor caso. Este costo es O(log n).'}),
        piece('Encuentra la primera coincidencia','Una lista sin ordenar necesita una búsqueda que no descarte datos. Devuelve la posición de la primera coincidencia, o −1 si no existe.',scan.replace('return i','return §'),['i','datos[i]','i + 1'],trials,'Devuelve el índice que usaste para entrar en la lista.',{fn:'buscar'}),
        write('Corrige la búsqueda','Se pierde el último dato y la respuesta para la lista vacía es incorrecta. Recorre todos los índices válidos y devuelve −1 si falta el objetivo.',scan,trials,'El primer índice es 0 y la condición compara i con la cantidad de elementos. Al salir sin éxito, devuelve −1.',{fn:'buscar',lines:9,initial:tr(scan.replace('i < len(datos)','i + 1 < len(datos)').replace('return -1','return 0'),trials[0][0])})
      ];
    }
    case 'pruebas':return [
      choose('¿Qué prueba falta?','Esta función promete devolver el primer dato o cero si no hay datos. Ya se probó con listas que tienen datos. ¿Qué falta probar?',tr('return datos[0]'),['[]','['+b+']','[0]'],'Una lista sin elementos no tiene posición cero.'),
      write('Reproduce y corrige el error','Esta función debe devolver cero para una lista vacía y el primer dato en los demás casos.','if len(datos) == 0:\n  return 0\nreturn datos[0]',[[{datos:[]},0],[{datos:[b,3]},b],[{datos:[-3]},-3]],'Comprueba el tamaño antes de intentar leer datos[0].',{initial:tr('return datos[0]'),fn:'primero',example:tr('if len(datos) > 5:\n  return 1\nreturn 0'),lines:5}),
      choose('Revisa un cambio antes de aceptarlo','En una revisión, − marca lo que salió y + lo que se propone. El requisito es incluir el número '+limit+'.','−  valor > '+limit+'\n+  valor >= '+limit,['Aceptar el cambio','Pedir que usen >','Cambiar a !='],'Compara las dos expresiones con el valor exacto.'),
      build('Registra una corrección en Git','Git guarda versiones de tu trabajo. Ordena los comandos para revisar cambios (diff), prepararlos (add) y guardar la versión (commit).',['git diff','git add '+change,'git commit -m "'+['Corrige el límite','Incluye el envío','Valida las ventas'][variant]+'"'],'\n',null,'diff muestra el cambio. add lo prepara y commit registra la versión.',{git:true})
    ];
    case 'balance':return [
      choose('¿Qué tiene que hacer tu algoritmo?','Una tienda quiere sumar las ventas que llegan al mínimo de '+cut+'. ¿Cuánto suman las ventas que cumplen la regla en esta lista?','['+(cut-1)+', '+cut+', '+(cut+2)+']',[String(2*cut+2),'2',String(3*cut+1)],'Solo el segundo y el tercer importe cumplen. Suma sus valores.'),
      build('Traza tu estrategia','Construye el diagrama desde el inicio. El rombo pregunta si quedan datos. Cuando la respuesta es «No», devuelve el resultado.',['Inicializar índice y total','¿Quedan ventas?','Si la venta llega a '+cut+', sumarla','Avanzar al siguiente dato','Devolver total'],'\n',null,'Necesitas preparar la memoria antes del ciclo. Avanza incluso si una venta se descarta.',{flow:true,loopFlow:true}),
      write('Programa el analizador','Devuelve la suma de las ventas mayores o iguales a '+cut+'. Recibes la lista datos. Escribe el cuerpo completo de la función. Una lista vacía da cero.',filterBody,saleCases,'Empieza con total e i en 0. Recorre datos, suma cada valor que cumpla el límite y avanza i después de la decisión. Al salir devuelve total.',{fn:'ventas',project:'filtro',lines:10,example:tr('i = 0\nwhile i < len(datos):\n  print(datos[i])\n  i = i + 1'),skill:'loop'})
    ];
    case 'html':return [
      scene('Dale nombre a tu página','Elige la etiqueta de HTML para el título principal. La vista previa cambia al tocar cada opción.','<§>'+title+'</§>',['h1','p','small'],'Usa h1 para el título más importante.','title',{title}),
      scene('Elige un control que se pueda pulsar','Un botón permite interactuar con el ratón, el teclado o el dedo.','<§>Sumar</§>',['button','span','p'],'El nombre inglés del control es button.','button',{title}),
      build('Construye un botón','Una etiqueta de apertura, un texto visible y un cierre forman un elemento HTML.',['<button>',controlText,'</button>'],'',null,'Coloca el texto entre las dos etiquetas.',{markup:true,title,controlText}),
      choose('Ponle un nombre claro','Una etiqueta visible explica qué hace el control incluso si la persona usa un lector de pantalla.','<button>…</button>',[['Registrar un vaso de agua','Registrar una página leída','Registrar una caminata'][variant],'Aquí','+'],'Elige el texto que explica qué se registra.')
    ];
    case 'css':return [
      scene('Aplica el color al botón','CSS utiliza un selector para elegir qué elemento recibe un estilo.','§ { background: #5945dd; }',['button','h1','p'],'Que el botón cambie de color. El título conserva su estilo.','selector',{title}),
      scene('Redondea las esquinas','Elige el valor que más redondee las esquinas. La propiedad border-radius se mide aquí en píxeles (px).','button { border-radius: §; }',['20px','0px','1px'],'Elige la curva más visible.','radius',{title}),
      scene('Haz legible la etiqueta','El botón es violeta oscuro. Elige el color de texto que se distingue con más claridad.','button { color: §; }',['white','#5544cc','#4334ae'],'Busca el mayor contraste con el fondo violeta.','color',{title}),
      choose('Haz que quepa en el teléfono','Un ancho relativo se adapta al espacio disponible. El botón debe ocupar todo el contenedor en pantallas grandes y pequeñas.','button { width: …; }',['100%',(900+100*variant)+'px',(48+variant)+'px'],'El porcentaje se calcula a partir del espacio de su contenedor.')
    ];
    case 'eventos':return [
      scene('Conecta el toque','Al pulsar un botón ocurre un evento. Elige el evento que debe iniciar la suma y luego toca «Sumar».','boton.addEventListener("§", sumar);',['click','blur','input'],'Usa el evento que indica una pulsación.','event',{title}),
      scene('Suma uno por cada toque','La variable veces recuerda el estado de la aplicación. Prueba el botón después de elegir la operación.','veces = §;',['veces + 1','veces - 1','0'],'Conserva la cantidad anterior y añade uno.','increment',{title}),
      scene('Actualiza lo que se ve','El DOM representa los elementos de la página. textContent modifica el texto visible de un elemento.','marcador.§ = veces;',['textContent','title','id'],'Escribe el número en el contenido del marcador.','content',{title}),
      choose('Guarda el avance','localStorage guarda datos en el navegador. setItem escribe una clave y getItem permite recuperarla.','¿Qué instrucción guarda el contador con la clave «'+title+'»?',['localStorage.setItem("'+title+'", veces)','localStorage.getItem("'+title+'")','localStorage.removeItem("'+title+'")'],'Selecciona la instrucción que escribe un valor.')
    ];
    case 'habito':return [
      scene('Marca la meta con precisión','La tarjeta debe indicar «Meta cumplida» al llegar a '+goal+' registros y seguir mostrándolo si agregas más.','if (veces § '+goal+') celebrar();',['>=','>','<'],'Incluye la igualdad.','target',{title,goal}),
      step('webcode','Programa el botón','Escribe en JavaScript una asignación que aumente veces en 1. Tu código controlará la vista previa.','La variable se llama veces. Suma 1 a su contenido y guarda el resultado en la misma variable.',{answer:'veces = veces + 1;',initial:'veces = 0;',title,goal,lines:2}),
      step('webtest','Prueba tu aplicación','Usa la tarjeta real. Suma hasta la meta, reinicia y registra una vez más. Así compruebas los tres estados.','Cuando alcances la meta usa Reiniciar y vuelve a pulsar Sumar.',{goal,title,project:'habito'})
    ];
    case 'csv':return [
      choose('Identifica la columna numérica','CSV organiza una fila por línea y separa las columnas con comas. La primera fila da nombre a cada columna.',csv,['importe','dia','lunes'],'Mira la cabecera de la segunda columna.',{table:csv}),
      choose('Lee la segunda columna','Al dividir una línea con split, Python entrega una lista de textos. Las posiciones empiezan en 0.','fila = "'+day+','+a+'0".split(",")',['fila[1]','fila[0]','fila[2]'],'El día ocupa la posición cero.'),
      choose('Convierte antes de sumar','int convierte texto de dígitos en un entero. Si unes dos textos con +, se pegan uno detrás de otro.','importe = "'+a+'0"\nextra = "'+limit+'"',['int(importe) + int(extra)','importe + extra','"importe" + "extra"'],'Convierte cada texto antes de sumarlos.'),
      predict('Lee un movimiento','La columna importe ya se convirtió a un número. ¿Qué saldo deja al sumarla a la caja?','print(100 + importe)',[100+a*10,100,a*10],'Suma el importe de la entrada al saldo inicial.',{importe:a*10})
    ];
    case 'limpia':return [
      choose('Encuentra la fila incompleta','Un valor vacío requiere atención antes de convertirlo a número. ¿Qué fila necesita revisión?','dia,importe\n'+day+','+a+'0\n'+missingDay+',\nviernes,0',[missingDay,'viernes',day],'Cero es un valor. Un campo vacío carece de dato.'),
      choose('Registra una fila inválida','El archivo trae «pendiente» en un campo numérico. Necesitas un informe confiable.',day+',pendiente',['Apartar la fila y mostrar el error','Cambiarla por 0','Borrar el archivo'],'Una corrección verificable deja constancia de la fila original.'),
      piece('Conserva las ventas','Después de validar los datos, clasifica como venta cada importe estrictamente positivo. Devuelve 1 si es venta y 0 en los demás casos.','if importe § 0:\n  return 1\nreturn 0',['>','>=','<'],single([0,b,-1],'importe',n=>Number(n>0)),'Cero queda fuera. Compara con >.',{fn:'venta'}),
      write('Filtra los reembolsos','Devuelve 1 si el importe es negativo y 0 en cualquier otro caso.','if importe < 0:\n  return 1\nreturn 0',single([-b,0,4],'importe',n=>Number(n<0)),'Un reembolso queda por debajo de cero.',{fn:'reembolso',initial:'if importe <= 0:\n  return 1\nreturn 0',lines:4})
    ];
    case 'informe':return [
      predict('Revisa el total de la caja','Un informe neto incluye los importes negativos. ¿Qué saldo final se obtiene?',countBody,[a*10+25,a*10+30,3],'Suma las ventas y descuenta los cinco de devolución.',{datos:[a*10,-5,30]}),
      piece('Prepara un informe de ventas','El informe de ventas incluye importes positivos. Los reembolsos se procesan por separado.',filterBody.replace('>= '+cut,'§ 0'),['>','<','=='],[[{datos:[5,-1,b]},5+b],[{datos:[]},0]],'Suma solo las filas con importes mayores que cero.',{fn:'ventas'}),
      choose('Elige un formato reutilizable','Otra persona quiere abrir el resultado como tabla en una hoja de cálculo. ¿Qué archivo le sirve directamente?','concepto,importe\nventas,'+limit+'0',['resumen.csv','foto.png','programa.py'],'Elige el archivo que conserva filas y columnas.'),
      choose('Comprueba un caso vacío','Un archivo trae la cabecera correcta y ninguna venta. El proceso debe poder ejecutarse cada día.','Archivo del '+day+' · '+day+'.csv\ndia,importe',['Registrar 0 ventas y total 0','Copiar el total de ayer','Registrar una venta inventada'],'Un reporte vacío sigue siendo un resultado válido.')
    ];
    case 'reporte':return [
      choose('Comprueba el requisito','El cliente pide sumar únicamente las ventas desde '+cut+' unidades, incluyendo ese importe. ¿Qué fila debes incluir?','dia,importe\nLunes,'+(cut-1)+'\nMartes,'+cut+'\nMiércoles,-5',['Martes','Lunes','Miércoles'],'Una de las ventas alcanza exactamente el mínimo.'),
      write('Automatiza la suma','Implementa la función que suma los valores de datos mayores o iguales a '+cut+'. La app leerá las filas del CSV y entregará los importes como una lista.',filterBody,checkData,'Usa un ciclo con un índice. Si el valor actual llega al límite, añádelo al total. Devuelve la suma al terminar.',{fn:'resumen',lines:10,example:countBody,skill:'loop',project:'reporte',cut})
    ];
    default:throw new Error('Lección desconocida');
  }
}
export function exerciseCount(){return units.reduce((n,u)=>n+lesson(u.id).length,0);}
export function matrix(level){
  return [
   {start:[0,0],goal:[2,2],walls:[[0,1],[2,1]]},
   {start:[0,2],goal:[2,0],walls:[[1,2],[1,1]]},
   {start:[0,0],goal:[2,2],walls:[[1,1],[0,2]]}
  ][level];
}
