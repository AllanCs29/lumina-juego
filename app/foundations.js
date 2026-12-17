// Actividades compartidas por todos los lenguajes. Las de pseudocódigo pasan por el intérprete.
export const intro={
  id:'base',title:'Antes del código',summary:'Piensa en pasos y prueba tus ideas con palabras.',units:[
    ['pasos','Piensa en pasos','Ordena los pasos de Milo y ejecuta tu primer mensaje.'],
    ['mensajes','Tu primer pseudocódigo','Dale instrucciones a Milo con palabras en español.'],
    ['entradas','Del dato al resultado','Recibe un dato, guárdalo en una caja y cámbialo.'],
    ['decidir','Elige un camino','Usa una condición para decidir qué debería pasar.']
  ]
};

export const orders=['← Izquierda','Derecha →','Recoger'];
export function trailResult(q,picks){
  let at=q.start,grabbed=false,problem='';
  const positions=[at];
  for(const order of picks){
    if(order===orders[2]){
      if(at!==q.goal){problem='Milo intentó recoger el cristal desde otra casilla. Acércalo primero.';break;}
      grabbed=true;
    }else{
      const next=at+(order===orders[0]?-1:1);
      if(next<0||next>2){problem='El camino termina ahí. Prueba la otra dirección.';break;}
      at=next;positions.push(at);
    }
  }
  return {positions,at,grabbed,problem};
}

export function foundations(id,seed=0){
  const v=seed%3,reverse=seed%2!==0,offset=reverse?-1:1;
  const n=2+v,k=1+v,place=['A','B','C'];
  const direction=orders[reverse?0:1],opposite=orders[reverse?1:0],side=reverse?'izquierda':'derecha';
  const start=reverse?2:0,goal=2-start;
  const word=['Luna','Sol','Mar'][v],second=['Luz','Río','Sur'][v],name=['Ana','Leo','Eva'][v];
  const kind=(kind,prompt,tip,hint,extra)=>({kind,prompt,tip,hint,lang:'pseudo',...extra});
  const output=(...values)=>[[{},values]];
  const build=(prompt,tip,words,hint,extra)=>kind('build',prompt,tip,hint,{words,sep:'\n',answer:words.join('\n'),...extra});
  const select=(kindName,prompt,tip,code,choices,hint,extra={})=>kind(kindName,prompt,tip,hint,{
    [kindName==='piece'?'base':'code']:code,choices,answer:choices[0],...extra
  });
  const write=(prompt,tip,answer,cases,hint,extra)=>kind('write',prompt,tip,hint,{answer,cases,initial:'',...extra});
  const fee=k+1;
  const items=[{key:'llaves',action:'Abrir',otherwise:'Esperar'},{key:'pilas',action:'Encender',otherwise:'Cargar'},{key:'monedas',action:'Comprar',otherwise:'Ahorrar'}][v];
  const {key,action,otherwise}=items;
  const branch=(condition,yes=action,no=otherwise)=>'SI '+condition+' ENTONCES\n  MOSTRAR "'+yes+'"\nSINO\n  MOSTRAR "'+no+'"\nFIN SI';
  const readings=values=>values.map(value=>[{[key]:value},[value>=fee?action:otherwise]]);
  const math=values=>values.map(value=>[{puntos:value},[value+k]]);
  switch(id){
    case 'pasos':return [
      select('trail','Lleva a Milo al cristal','Una instrucción es una orden concreta. Toca una dirección y Milo se moverá una casilla.','',[direction,opposite],'Mira en qué lado está el cristal y elige la flecha que apunta hacia él.',{
        mode:'walk',start:1,goal:1+offset,explain:'Diste una instrucción y viste el resultado. Cada flecha mueve a Milo una casilla.'
      }),
      select('trail','¿En qué casilla termina?','Milo empieza en '+place[start]+'. Sigue las dos flechas en orden. Elige la letra de la última casilla.',direction+'   ·   '+direction,[place[goal],place[1],place[start]],'Sigue las dos flechas con el dedo, una por una.',{
        mode:'guess',start,goal,plan:[direction,direction],explain:'Salió de '+place[start]+', pasó por B y llegó a '+place[goal]+'. Seguiste las órdenes en el mismo orden en que se ejecutan.'
      }),
      build('Primero llega, luego recoge','Toca primero la acción que acerca a Milo al cristal. Después toca la acción para recogerlo.',[direction,'Recoger'],'Primero mueve a Milo hacia la '+side+'. Después ya podrá recoger el cristal.',{
        trail:true,start:1,goal:1+offset,explain:'Cambiar el orden cambia lo que ocurre. Un algoritmo es una serie de pasos para resolver un problema.'
      }),
      kind('trailPlan','Arma un plan de tres pasos','Toca tres botones para llegar al cristal y recogerlo. Puedes pulsar el mismo botón varias veces.','Avanza dos veces hacia la '+side+' y recoge el cristal al final.',{
        start,goal,steps:3,plan:[direction,direction,'Recoger'],explain:'Tu plan de tres pasos funciona. Ahora dale una orden con palabras.'
      }),
      kind('message','Tu primer mensaje','Escribe solo lo que quieres que diga Milo. La app añade MOSTRAR y las comillas. Toca «Ejecutar mi mensaje» para verlo.','Escribe solo lo que quieras que diga Milo. El juego añade la orden MOSTRAR y las comillas.',{
        sample:['Hola, Milo','Listo','Llegué'][v]
      })
    ];
    case 'mensajes':return [
      select('piece','Haz que Milo diga «'+word+'»','Elige la pieza que va después de MOSTRAR. Como estás escribiendo la orden, el mensaje lleva comillas.','MOSTRAR §',['"'+word+'"','"'+second+'"','"Hola"'],'Busca el mensaje del reto dentro de las comillas.',{
        cases:output(word),explain:'MOSTRAR es la acción. Las comillas marcan dónde empieza y termina el texto. Milo dice lo que hay dentro.'
      }),
      select('predict','¿Qué aparecerá en pantalla?','Lee la orden de abajo. Elige exactamente lo que se verá en el globo de Milo cuando la ejecute.','MOSTRAR "'+second+'"',[second,'"'+second+'"','MOSTRAR'],'Lee las letras que están entre las comillas.',{
        examplePair:['MOSTRAR "Eco"','Eco'],quoteDemo:true
      }),
      build('Muestra dos mensajes','Toca las dos instrucciones en el orden en que deben ejecutarse. Milo debe decir primero «'+second+'» y después «'+word+'».',['MOSTRAR "'+second+'"','MOSTRAR "'+word+'"'],'Pon arriba la orden que debe ejecutarse primero.',{
        cases:output(second,word),explain:'Las dos órdenes son válidas. Su posición determina qué mensaje aparece primero.'
      }),
      write('Escribe la orden completa','Escribe una línea de pseudocódigo para que Milo diga «'+name+'». Toca MOSTRAR y luego «Añadir comillas». Escribe el nombre dentro.','MOSTRAR "'+name+'"',output(name),'Empieza con MOSTRAR, deja un espacio y escribe el nombre entre comillas dobles.',{
        lines:2,example:'MOSTRAR "Milo"',explain:'Tu instrucción funcionó. El texto de la orden y lo que se ve en pantalla son dos cosas distintas.'
      })
    ];
    case 'entradas':return [
      select('predict','¿Qué nombre se verá en pantalla?','LEER guarda la respuesta en la caja llamada nombre. ¿Qué mostrará la segunda línea?','LEER nombre\nMOSTRAR nombre',[name,'nombre','LEER'],'El dato está en la tarjeta de entrada. nombre es la etiqueta de la caja.',{
        input:{nombre:name},box:'nombre',explain:'La caja se llama nombre y contiene '+name+'. Sin comillas se usa el contenido de la caja.'
      }),
      select('piece','Muestra el nombre de cada visitante','Hoy alguien escribe '+name+'. Mañana será otra persona. Elige la pieza que muestra lo que escribió cada una.','LEER nombre\nMOSTRAR §',['nombre','"nombre"','"'+name+'"'],'Sin comillas buscas el contenido de la caja. Con comillas repites siempre las mismas letras.',{
        cases:[name,'Milo','Lía'].map(nombre=>[{nombre},[nombre]]),box:'nombre',explain:'Usaste la caja. Por eso la misma orden funciona con tres nombres diferentes.'
      }),
      select('predict','¿Cuántos puntos quedan?','La caja empieza con '+n+' puntos. Sigue las tres líneas. ¿Qué número mostrará la última?','LEER puntos\nGUARDAR puntos + '+k+' EN puntos\nMOSTRAR puntos',[String(n+k),String(n),String(k)],'Empieza con '+n+' y añade '+k+'. La caja conserva el resultado.',{
        input:{puntos:n},box:'puntos',explain:'La caja empezó con '+n+'. Al añadir '+k+' quedó con '+(n+k)+'. MOSTRAR enseña el valor actualizado.'
      }),
      build('Ordena el diagrama de puntos','Ordena el diagrama para recibir los puntos, sumar '+k+' y mostrar el nuevo total. Coloca las tres instrucciones entre Inicio y Fin.',['LEER puntos','GUARDAR puntos + '+k+' EN puntos','MOSTRAR puntos'],'Necesitas tener los puntos antes de modificarlos. Muestra el total al final.',{
        flow:true,cases:math([n,0,8]),explain:'Tu diagrama funciona con distintas entradas. Sigue «Paso a paso» para ver cómo cambia la caja.'
      })
    ];
    case 'decidir':return [
      select('choose','¿Se cumple la regla?','Milo necesita al menos '+fee+' '+key+'. «Al menos» significa que tener justo esa cantidad también sirve. ¿Alcanza?','Milo tiene '+fee+' '+key+'.',['Sí','No'],'Prueba la cantidad exacta que pide la regla.',{
        explain:'Sí. Al menos '+fee+' significa '+fee+' o más. Aquí escribimos «mayor o igual que» con >=.'
      }),
      select('predict','Sigue el camino de Milo','El programa recibe la cantidad que ves en Entrada. Comprueba si llega al mínimo. ¿Qué mensaje aparece?','LEER '+key+'\n'+branch(key+' >= '+fee),[otherwise,action,'Ambos'],'Compara '+(fee-1)+' con '+fee+'. Solo se ejecuta uno de los dos caminos.',{
        input:{[key]:fee-1},explain:'Falta una unidad para llegar a '+fee+'. Se ejecutó la orden que está debajo de SINO.'
      }),
      select('piece','Elige el signo de la condición','Completa la pregunta. Con '+fee+' '+key+' o más, Milo debe mostrar «'+action+'». Con menos, debe mostrar «'+otherwise+'».','LEER '+key+'\n'+branch(key+' § '+fee),['>=','>','<'],'El signo > solo acepta cantidades mayores. Agrega la igualdad para incluir el límite.',{
        cases:readings([fee,fee-1,fee+1]),explain:'La decisión funcionó por debajo del límite, justo en él y por encima.'
      }),
      write('Corrige los mensajes de Milo','El plan muestra los mensajes al revés. Corrige las dos líneas MOSTRAR. Con '+fee+' '+key+' o más debe decir «'+action+'». Con menos, «'+otherwise+'».','LEER '+key+'\n'+branch(key+' >= '+fee),readings([fee-1,fee,fee+2,0]),'La primera orden MOSTRAR se ejecuta si hay suficientes '+key+'. La segunda corresponde a SINO.',{
        initial:'LEER '+key+'\n'+branch(key+' >= '+fee,otherwise,action),lines:7,explain:'Reparaste las dos ramas. Ahora te toca elegir con qué datos probar una regla.'
      }),
      kind('probe','Tú pones la prueba','La puerta debe abrir con '+(10+v)+' fichas o más. La máquina exige más de '+(10+v)+'. Busca el caso donde se equivoca.','El signo > solo acepta una cantidad mayor. Prueba el mínimo exacto y compáralo con otra cantidad.',{
        limit:10+v
      })
    ];
    default:throw Error('Actividad de lógica desconocida');
  }
}
