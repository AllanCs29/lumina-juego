import {languages,run,translate,signature,printLine} from './engine.js?v=1.7.0';

// A worked example precedes a new operation. It uses different data from the exercise.
export function exampleFor(id,index,lang){
  const example=(title,goal,note,steps,cta='Ir al reto')=>({title,goal,note,steps,cta});
  const step=(button,source,why,input={},box='')=>({button,source,input,why,box});
  const tr=src=>translate(src,lang);
  switch(id+'.'+index){
    case 'pasos.4':
      return example('¿Para qué sirve MOSTRAR?',
        'Usa MOSTRAR cuando quieras que alguien vea un mensaje o un resultado en pantalla.',
        'El pseudocódigo es una forma de escribir los pasos de un programa con palabras sencillas. Aquí la orden es MOSTRAR.',
        [step('Ejecutar el ejemplo','MOSTRAR "Listo"','Milo dice Listo. Las comillas marcan dónde empieza y termina el mensaje. Se quedan en la instrucción.')],
        'Escribir mi mensaje');
    case 'entradas.0':
      return example('¿Cuándo usas LEER?',
        'Si cada persona puede dar una respuesta distinta, usa LEER para recibirla. La guardas en una variable, como una caja con nombre.',
        'Imagina que alguien escribe Luz. La caja se llama nombre. Prueba primero qué hace LEER.',
        [step('1 · Leer el nombre','LEER nombre','LEER guardó Luz. La pantalla sigue vacía. Ahora usa MOSTRAR para que se vea el contenido de la caja.',{nombre:'Luz'},'nombre'),
         step('2 · Mostrar el nombre','LEER nombre\nMOSTRAR nombre','Sin comillas, nombre busca lo que hay en la caja. Con comillas, "nombre" mostraría esas seis letras.',{nombre:'Luz'},'nombre')]);
    case 'entradas.2':
      return example('¿Para qué sirve GUARDAR?',
        'Usa GUARDAR para cambiar el valor de una variable. Milo tiene 5 puntos y gana 2 más.',
        'LEER recibe los 5 puntos. GUARDAR calcula lo que está antes de EN y reemplaza el valor de la caja puntos.',
        [step('1 · Sumar y guardar','LEER puntos\nGUARDAR puntos + 2 EN puntos','La caja pasó de 5 a 7. El resultado ya está guardado. Todavía falta enseñarlo en pantalla.',{puntos:5},'puntos'),
         step('2 · Mostrar los puntos','LEER puntos\nGUARDAR puntos + 2 EN puntos\nMOSTRAR puntos','MOSTRAR toma el 7 de la caja. El valor sigue allí por si necesitas volver a usarlo.',{puntos:5},'puntos')]);
    case 'decidir.1':{
      const src='LEER edad\nSI edad >= 8 ENTONCES\n  MOSTRAR "Pasa"\nSINO\n  MOSTRAR "Espera"\nFIN SI';
      return example('¿Qué hacen SI y SINO?',
        'Úsalos para elegir entre dos acciones. El signo >= significa «mayor o igual que». Aquí puedes pasar desde los 8 años.',
        'SI hace la pregunta. Si se cumple, sigue ENTONCES. Si no se cumple, sigue SINO. FIN SI cierra la decisión.',
        [step('Probar con 7 años',src,'7 es menor que 8. Se ejecuta SINO y aparece Espera. ¿Qué cambiará al cumplir 8?',{edad:7}),
         step('Probar con 8 años',src,'8 es igual a 8. La regla incluye esa edad y aparece Pasa. Solo se ejecuta una rama.',{edad:8})]);
    }
    case 'voz.0':{
      const syntax={
        py:'print es la función que muestra algo en pantalla. Escribe el texto entre comillas dentro de los paréntesis.',
        java:'System.out.println muestra lo que está entre paréntesis y pasa a otra línea. Termina la instrucción con punto y coma.',
        cpp:'cout representa la salida de pantalla. << le envía el mensaje y endl pasa a otra línea. Termina con punto y coma.'
      };
      return example('De MOSTRAR a '+languages[lang],
        'Para que la pantalla diga Listo, antes escribías MOSTRAR "Listo". Así se escribe en '+languages[lang]+'.',
        syntax[lang],[step('Ejecutar en '+languages[lang],printLine('"Listo"',lang),'La orden cambia de forma. El mensaje que ve la persona sigue siendo Listo.')]);
    }
    case 'cajas.0':
      return example('¿Qué hace el signo =?',
        'Usa = para guardar un valor. A la derecha va el dato o cálculo. A la izquierda va la variable que lo recibe.',
        lang==='py'?'Aquí creamos la variable vidas y guardamos 7.':'int indica que la caja vidas guarda números enteros.',
        [step('Guardar 7 vidas',tr('vidas = 7'),'El 7 quedó guardado en vidas. La pantalla está vacía hasta que pidas mostrarlo.',{},'vidas'),
         step('Mostrar el valor',tr('vidas = 7\nprint(vidas)'),'El programa busca la variable vidas y muestra su valor.',{},'vidas')]);
    case 'rutas.1':
      return example('¿Cuándo usas if?',
        'Usa if para hacer algo solo cuando se cumpla una condición. Equivale a SI. Usa else para el otro camino, como SINO.',
        lang==='py'?'Los dos puntos abren cada bloque. Los espacios al principio de la línea indican qué instrucciones pertenecen a él.':'Las llaves agrupan las instrucciones de cada camino.',
        [step('Probar con 2 vidas',tr('vidas = 2\nif vidas > 0:\n  print("Juega")\nelse:\n  print("Fin")'),'2 es mayor que 0. Se ejecuta la primera rama y se omite el bloque de else.')]);
    case 'funciones.0':{
      const body=tr('return x + 1');
      const source=signature('siguiente',{x:4},lang)+'\n  '+body+(lang==='py'?'':'\n}');
      const call=x=>({...step('Probar siguiente('+x+')',source,'La función recibe '+x+' en x y devuelve '+(x+1)+'. Ese valor puede usarse en otro cálculo. Para verlo en pantalla hace falta una orden de salida.',{x}),fn:body});
      return example('¿Para qué sirve return?',
        'Una función reúne pasos bajo un nombre para poder repetirlos con otros datos. Usa return para entregar el resultado al programa.',
        'Al llamar a siguiente(4), x toma el valor 4. La función suma uno y devuelve el resultado.',[call(4),call(9)]);
    }
    case 'bucle.0':
      return example('¿Para qué sirve while?',
        'Usa while para repetir un bloque mientras su condición sea verdadera. Aquí se repite mientras queden fichas.',
        'En cada vuelta se muestra la cantidad y se quita una ficha. Piensa en qué pasará al llegar a cero.',
        [step('Ejecutar la cuenta',tr('fichas = 2\nwhile fichas > 0:\n  print(fichas)\n  fichas = fichas - 1'),'La pantalla muestra 2 y después 1. Al llegar a 0, la condición deja de cumplirse y el ciclo termina.',{},'fichas')]);
    case 'lista.0':
      return example('¿Para qué sirven los corchetes?',
        'Usa [ ] para buscar un dato por su posición. En la lista de precios hay tres valores en orden, 15, 20 y 30.',
        'Las posiciones se cuentan desde 0. Observa cómo cambia el precio al cambiar la posición.',
        [step('Mirar la posición 0',tr('print(precios[0])'),'El primer precio es 15. ¿Qué precio habrá en la posición 1?',{precios:[15,20,30]}),
         step('Mirar la posición 1',tr('print(precios[1])'),'En la posición 1 está el segundo precio, 20. El último precio está en la posición 2.',{precios:[15,20,30]})]);
    default:return null;
  }
}

export function runExample(step,lang){
  return run(step.fn||step.source,lang,step.input,!!step.fn);
}
