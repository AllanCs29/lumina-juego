// Cada ejemplo cambia una sola cosa. La pregunta siguiente usa un caso nuevo.
export const guias = {
  pasos: {
    title:'¿Para qué sirve la lógica?',
    goal:'La lógica te ayuda a pensar qué pasará y por qué. Prueba dos formas de recoger el mismo cristal.',
    rule:'Milo tiene que estar junto al cristal, en su misma casilla.',
    cases:[
      ['Recoger y acercarse','Recoger → acercarse','Milo se detuvo en el primer paso. El cristal está en otra casilla.'],
      ['Acercarse y recoger','Acercarse → recoger','Tiene el cristal. La primera orden hizo posible la segunda.']
    ],
    question:'¿Cómo guardas una moneda en una caja cerrada?',
    options:['Guardar la moneda y luego abrir','Abrir y luego guardar la moneda'],
    answer:1, hint:'Piensa en el momento exacto en que tu mano intenta meter la moneda.',
    why:'Abrir hace posible guardar. Un algoritmo es un plan de pasos ordenados para lograr una meta.'
  },
  mensajes: {
    title:'¿Cuándo usas MOSTRAR?',
    goal:'En pseudocódigo escribimos los pasos de un programa con palabras sencillas. Cada orden es una instrucción.',
    rule:'Usa MOSTRAR para que alguien vea un mensaje en pantalla. Prueba el saludo y la despedida.',
    cases:[['Saludar','MOSTRAR "Hola"','En pantalla aparece Hola.'],['Despedirse','MOSTRAR "Adiós"','En pantalla aparece Adiós.']],
    question:'¿Para cuál de estas tareas usarías MOSTRAR?',
    options:['Avisar en pantalla que el puente está listo','Mover a Milo una casilla','Recoger el cristal'],answer:0,
    hint:'¿En cuál de las tres tareas quieres que la persona lea algo?',why:'MOSTRAR "Puente listo" escribe el aviso en pantalla. Para mover a Milo necesitas una orden de movimiento.'
  },
  entradas: {
    title:'¿Dónde se guarda un dato?',
    goal:'Un dato puede ser un nombre o un número. Una variable es como una caja con etiqueta que guarda un dato.',
    rule:'La caja se llama nombre. LEER guarda lo que alguien escribe. MOSTRAR enseña lo que hay dentro.',
    cases:[['Probar con Ana','Entrada «Ana» → caja nombre','La caja nombre contiene Ana. En pantalla aparece Ana.'],['Probar con Luis','Entrada «Luis» → caja nombre','La caja sigue llamándose nombre. Ahora contiene Luis.']],
    question:'¿Qué orden recibe lo que escribe un visitante y lo guarda en la caja nombre?',
    options:['MOSTRAR nombre','MOSTRAR "nombre"','LEER nombre'],answer:2,hint:'Piensa si quieres recibir una respuesta o enseñar un mensaje.',why:'LEER nombre recibe el dato y lo guarda. Después puedes usar MOSTRAR nombre para verlo.'
  },
  decidir: {
    title:'¿Cómo se toma una decisión?',
    goal:'Una condición es una pregunta de sí o no. La respuesta decide qué acción ejecutar.',
    rule:'La puerta se abre con dos llaves o más. Prueba las dos cantidades.',
    cases:[['Una llave','¿1 llega a 2?','No. Una llave es insuficiente y la puerta sigue cerrada.'],['Dos llaves','¿2 llega a 2?','Sí. Dos llaves alcanzan el mínimo y la puerta se abre.']],
    question:'Otra puerta pide más de dos llaves. Tienes dos. ¿Por qué sigue cerrada?',
    options:['Porque basta con dos llaves','Porque dos iguala el límite y hace falta superarlo'],answer:1,
    hint:'Compara «al menos dos» con «más de dos». Solo una de esas reglas acepta justo dos.',why:'Dos es igual a dos. Con la regla «más de dos», tres es la primera cantidad que abre.'
  },
  voz: {
    title:'De una orden a un programa',
    goal:'Un programa es un conjunto de instrucciones que una máquina puede ejecutar.',
    rule:'Las órdenes de salida muestran información en pantalla, de arriba abajo.',
    cases:[['Un mensaje','Mostrar «Hola»','La pantalla dice Hola.'],['Dos mensajes','Mostrar «Hola» → mostrar «Milo»','Hay dos líneas. Primero aparece Hola y luego Milo.']],
    question:'Quieres que Milo se presente y luego se despida. ¿Qué mostrarías primero?',
    options:['Adiós','Hola, soy Milo'],answer:1,hint:'Imagina lo que leerá una persona de arriba abajo.',why:'La primera instrucción produce la primera línea que ve la persona.'
  },
  calculos: {
    title:'¿Texto o cuenta?',
    goal:'¿Las comillas cambian el resultado de 2 + 3?',
    rule:'Las comillas conservan el texto. Fuera de ellas, el signo + entre dos números indica una suma.',
    cases:[['Como texto','MOSTRAR "2 + 3"','En pantalla aparece 2 + 3.'],['Como cuenta','MOSTRAR 2 + 3','En pantalla aparece 5.']],
    question:'¿Qué debería mostrar la cuenta 6 + 2, escrita sin comillas?',
    options:['6 + 2','62','8'],answer:2,hint:'Los dos valores son números. Súmalos.',why:'La máquina primero calcula seis más dos y después muestra ocho.'
  },
  cajas: {
    title:'¿Cómo cambia una variable?',
    goal:'La etiqueta de una variable se mantiene aunque cambie su valor.',
    rule:'La caja puntos empieza en 4 en cada prueba. Lee su contenido antes de guardar un nuevo número.',
    cases:[['Sumar uno','puntos ← puntos + 1','Lees 4 y guardas 5.'],['Cambiar por uno','puntos ← 1','Guardas 1. El 4 anterior se reemplaza.']],
    question:'puntos empieza en 7. Guardas puntos + 2 en la misma caja. ¿Qué contiene ahora?',
    options:['9','7','2'],answer:0,hint:'Primero lee el siete que ya estaba guardado.',why:'La cuenta usa el valor anterior. El resultado, nueve, queda guardado en puntos.'
  },
  tipos: {
    title:'¿Qué clase de dato tienes?',
    goal:'El tipo de un dato indica qué puedes hacer con él.',
    rule:'Un entero cuenta unidades. Un decimal expresa fracciones. El texto guarda caracteres y un valor lógico guarda verdadero o falso.',
    cases:[['Contar piezas','12 piezas','12 es un entero. Sirve para calcular cuántas piezas quedan.'],['Guardar una clave','"012"','Es texto. Conserva el cero inicial de la clave.']],
    question:'Solo quieres recordar si una puerta está abierta. ¿Qué dato basta?',
    options:['Un decimal','Un valor lógico'],answer:1,hint:'¿Cuántas respuestas tiene la pregunta «está abierta»?',why:'Verdadero y falso representan los dos estados de la puerta.'
  },
  rutas: {
    title:'¿Qué camino se ejecuta?',
    goal:'Basta un signo para cambiar una decisión.',
    rule:'> significa «mayor que» y >= significa «mayor o igual que». Si se cumple, sigue SI. En otro caso, sigue SINO.',
    cases:[['Probar >','Con 5 fichas: ¿5 > 5?','Falso. Cinco iguala a cinco. Se ejecutaría SINO.'],['Probar >=','Con 5 fichas: ¿5 >= 5?','Verdadero. La igualdad está incluida. Se ejecutaría SI.']],
    question:'Una entrada es gratis desde los 8 años, incluidos. ¿Qué pregunta expresa esa regla?',
    options:['edad > 8','edad < 8','edad >= 8'],answer:2,hint:'Prueba ambas reglas con alguien que acaba de cumplir ocho.',why:'Al probar con ocho, la igualdad permite entrar. Una edad superior también cumple la regla.'
  },
  funciones: {
    title:'¿Para qué sirve una función?',
    goal:'Usa una función cuando quieras repetir un cálculo con distintos datos. Le das un nombre y la llamas cuando la necesitas.',
    rule:'En doble(n), n representa el número que eliges. Se llama parámetro. La función te devuelve n + n.',
    cases:[['Llamar con 2','doble(2) → 2 + 2','Devuelve 4. Durante esta llamada n vale 2.'],['Llamar con 5','doble(5) → 5 + 5','Devuelve 10. La función es la misma, esta vez n vale 5.']],
    question:'Guardas en una caja el resultado de doble(3). ¿Qué recibe la caja?',
    options:['6','3','La palabra doble'],answer:0,hint:'Sustituye n por tres en las dos posiciones de n + n.',why:'La función devuelve seis. El programa puede guardar ese resultado y usarlo en otra operación.'
  },
  mapa: {
    title:'¿Cómo se lee un diagrama?',
    goal:'Un diagrama dibuja los pasos de un algoritmo.',
    rule:'El rombo pregunta. Sigue la flecha de la respuesta hasta el rectángulo que indica qué hacer.',
    cases:[['Hay llave','¿Hay llave? → Sí → Abrir','El recorrido pasa por Abrir y termina.'],['Falta la llave','¿Hay llave? → No → Esperar','El recorrido pasa por Esperar y termina.']],
    question:'El rombo pregunta «¿hay luz?». Se fue la luz. ¿Qué flecha sigues?',
    options:['Las dos','La que dice No'],answer:1,hint:'Responde la pregunta para este caso concreto.',why:'Un dato concreto determina una respuesta. En ese paso se recorre una sola rama.'
  },
  bucle: {
    title:'¿Cuándo acaba una repetición?',
    goal:'Un ciclo repite pasos mientras se cumpla una condición.',
    rule:'Mientras queden fichas, retira una. Antes de cada vuelta vuelve a comprobar cuántas quedan.',
    cases:[['Empezar con 2','2 → 1 → 0','Hay dos vueltas. Con cero fichas termina.'],['Empezar con 0','¿Quedan fichas? → No','Hay cero vueltas. Se comprueba la condición antes de retirar una ficha.']],
    question:'Empiezas con tres fichas. Si nunca retiras ninguna, ¿qué ocurre?',
    options:['El ciclo se detiene tras tres vueltas','La condición sigue siendo verdadera'],answer:1,
    hint:'Cuenta cuántas fichas tendrás al volver a hacer la pregunta.',why:'Seguirá habiendo tres. Un ciclo necesita que algo pueda cambiar para alcanzar su salida.'
  },
  lista: {
    title:'¿Cómo se encuentra un elemento?',
    goal:'Una lista guarda valores en orden. Cada uno tiene una posición.',
    rule:'La lista contiene Sol, Mar y Río. En los tres lenguajes del curso, el primer índice es 0.',
    cases:[['Índice 0','[Sol, Mar, Río] → posición 0','Obtienes Sol, el primer elemento.'],['Índice 2','[Sol, Mar, Río] → posición 2','Obtienes Río, el tercer elemento.']],
    question:'En la lista [Sol, Mar, Río], ¿qué elemento está en el índice 1?',
    options:['Mar','Sol','Río'],answer:0,hint:'Cuenta las posiciones desde cero.',why:'Sol ocupa el índice 0. Mar ocupa el siguiente, que es el 1.'
  },
  suma: {
    title:'¿Qué conserva el total?',
    goal:'Un acumulador guarda un total que actualizas con cada dato.',
    rule:'Suma solo importes positivos. Antes de cada ejemplo el total parcial es 5.',
    cases:[['Llega un 3','3 > 0 → sumar','El nuevo total es 8.'],['Llega un −2','−2 > 0 → falso','El total sigue en 5. Este importe no se suma.']],
    question:'Ahora el total es 8 y llega un 4. ¿Qué debes guardar?',
    options:['4','8','12'],answer:2,hint:'Se conserva lo que ya llevabas y se añade el nuevo valor.',why:'Cuatro cumple la regla. El acumulador pasa de ocho a doce.'
  },
  busca: {
    title:'¿Qué mitad puedes descartar?',
    goal:'En una lista ordenada, compara con el centro para descartar media lista.',
    rule:'Aquí los números van de menor a mayor. El del centro es 6.',
    cases:[['Buscar 4','4 < 6','La respuesta debe estar a la izquierda del centro.'],['Buscar 8','8 > 6','La respuesta debe estar a la derecha del centro.']],
    question:'Buscas 10 en [2, 4, 6, 8, 10]. ¿Dónde sigues después de mirar el 6?',
    options:['A la izquierda','A la derecha'],answer:1,hint:'Todos los valores a la izquierda del seis son menores que seis.',why:'Diez es mayor que seis. El orden permite descartar el centro y toda la mitad izquierda.'
  },
  pruebas: {
    title:'¿Qué caso revela el fallo?',
    goal:'Una prueba compara lo esperado con lo que pasó.',
    rule:'Un pase debería valer desde 5 puntos. El programa usa puntos > 5 por error.',
    cases:[['Probar con 6','¿6 > 5? → Sí','El pase funciona. Este dato por sí solo no revela el fallo.'],['Probar con 5','¿5 > 5? → No','El pase falla justo donde debería empezar a valer.']],
    question:'Otro pase vale desde 9 puntos. ¿Qué dato distingue > 9 de >= 9?',
    options:['10','8','9'],answer:2,hint:'Busca el único número que iguala el límite.',why:'Con nueve cambia la respuesta. A cada lado del límite las dos reglas coinciden.'
  },
  html: {
    title:'¿Qué representa una etiqueta?',
    goal:'HTML da estructura a una página. Prueba dos etiquetas.',
    rule:'Una etiqueta envuelve el contenido. h1 señala el título principal. button crea un botón.',
    cases:[['Crear título','<h1>Mi registro</h1>','Mi registro aparece como título principal.'],['Crear botón','<button>Registrar</button>','Registrar aparece como control que se puede pulsar.']],
    question:'Quieres una acción para guardar un registro. ¿Qué elemento eliges?',
    options:['h1','button'],answer:1,hint:'Piensa en qué elemento puedes pulsar con el dedo.',why:'button expresa que el contenido es un control interactivo.'
  },
  css: {
    title:'¿A qué se aplica un estilo?',
    goal:'CSS controla el aspecto de una página. Observa qué texto cambia de color.',
    rule:'El selector encuentra elementos. Una declaración indica qué propiedad cambiar y qué valor darle.',
    cases:[['Elegir botones','button { color: navy; }','Cambia el color del texto de los botones.'],['Elegir títulos','h1 { color: navy; }','Ahora cambia el color del texto de los títulos principales.']],
    question:'¿Qué selector elegirías para cambiar todos los botones de la página?',
    options:['button','h1'],answer:0,hint:'Lee la parte de la regla que va antes de las llaves.',why:'El selector button elige los botones, independientemente del texto que contengan.'
  },
  eventos: {
    title:'¿Qué pasa al tocar?',
    goal:'Un evento avisa de algo que pasó, como tocar un botón.',
    rule:'El contador empieza en 2. Al tocar «Sumar» se ejecuta la instrucción de añadir 1.',
    cases:[['Un toque','2 → 3','El controlador del evento se ejecuta una vez.'],['Dos toques','2 → 3 → 4','Cada toque vuelve a ejecutar la instrucción.']],
    question:'El contador marca 4. Das un toque más en Sumar. ¿Qué debe verse?',
    options:['1','4','5'],answer:2,hint:'La instrucción usa el valor que ya tiene el contador.',why:'El evento suma uno a cuatro y la pantalla debe actualizarse a cinco.'
  },
  csv: {
    title:'¿Cómo se lee una tabla?',
    goal:'Un CSV guarda datos en filas de texto.',
    rule:'La primera fila, dia,importe, nombra las columnas. Una coma separa los datos de cada fila.',
    cases:[['Leer lunes','Lunes,12','El día es Lunes. El importe es 12.'],['Leer martes','Martes,7','El día es Martes. El importe es 7.']],
    question:'En la fila Jueves,40, ¿qué campo convertirías a número para sumar importes?',
    options:['Jueves','40'],answer:1,hint:'Localiza la columna que la cabecera llama importe.',why:'El segundo campo contiene el importe. Convertirlo a número permite calcular con él.'
  },
  limpia: {
    title:'¿Qué fila se puede procesar?',
    goal:'Validar es comprobar si un dato sirve para tu tarea.',
    rule:'El informe necesita un número en la columna importe. Un campo vacío requiere atención.',
    cases:[['Fila completa','Lunes,15','El importe 15 se puede convertir a número.'],['Falta el importe','Martes,','Falta un dato. Registra esa fila para revisión.']],
    question:'Llega Viernes,abc. ¿Qué conviene hacer con esa fila?',
    options:['Marcarla para revisión','Sumar abc al total'],answer:0,hint:'Comprueba si las letras representan un número válido.',why:'El importe no se puede convertir a número. Puedes revisar esa fila y seguir con las válidas.'
  },
  informe: {
    title:'¿Qué significa ese total?',
    goal:'Un informe resume datos. Compara el total de dinero y la cantidad de filas.',
    rule:'Suma importes válidos y cuenta sus filas por separado. Una devolución puede tener importe negativo.',
    cases:[['Dos ventas','10 + 5 → 15','El total es 15 y se procesaron dos filas.'],['Venta y devolución','10 + (−5) → 5','El total es 5 y también se procesaron dos filas.']],
    question:'Procesas 7, 2 y −1. ¿Qué total monetario debe mostrar el informe?',
    options:['3','10','8'],answer:2,hint:'Suma los dos primeros importes y después resta uno.',why:'El total monetario es ocho. El número de registros procesados es tres.'
  }
};
