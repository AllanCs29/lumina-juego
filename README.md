# Lúmina · Aprende programando

[**Jugar Lúmina**](https://allancs29.github.io/lumina-juego/jugar.html?v=1.7.0)

En **Inicio** toca **Empezar lección**, prueba qué sucede al recoger el cristal antes o después de acercarte y aplica esa idea a una caja cerrada. Cada una de las 22 lecciones de conceptos abre con dos casos y una pregunta. Luego resuelves los ejercicios en orden. En la primera lección escribes y ejecutas tu propio mensaje. En **Elige un camino** decides qué dos entradas probar, predices las ramas de un diagrama y reparas la condición frente a cinco casos. En **Paso a paso** puedes recorrer las instrucciones y sus diagramas. Puedes elegir Python, Java o C++ arriba. Las primeras lecciones de lógica y pseudocódigo son iguales en los tres lenguajes.

Diez ejemplos interactivos introducen las instrucciones con datos distintos a los del reto. Antes de escribir tu primer mensaje, ejecuta `MOSTRAR "Listo"` y compara el código con lo que aparece en pantalla. En **Del dato al resultado** prueba qué sucede en la variable y en la pantalla al leer, guardar y mostrar un valor. **Ejemplo** permite volver a probar la instrucción sin perder tu respuesta. Al elegir entre opciones, puedes cambiar de opinión antes de tocar **Comprobar**.

El menú está abajo, también durante las lecciones. **Inicio** te permite retomar la partida. En **Mapa** puedes recorrer los niveles y ver qué sigue. **Practicar** reúne los retos que te costaron, las lecciones completadas y el Faro Norte. Si ya habías completado las primeras lecciones, aquí puedes probar **Tu primer mensaje** y **Tú pones la prueba**.

Cada día puedes conseguir cinco cristales resolviendo retos. A partir del día siguiente a la práctica, **Inicio** y **Practicar** te ofrecen un repaso de una lección terminada. Se priorizan las dificultades y los repasos se espacian a 1, 3, 7 y 14 días según el resultado. Puedes regresar al borrador que dejaste sin perder tu lugar. En **Proyectos** puedes probar tus programas y descargar el código.

Las cuatro etapas del cuaderno forman la misión **El puente y el faro**. Se abre desde Inicio o Mapa después de completar **Elige un camino**. Las misiones que ya habías comenzado se pueden retomar. Predice si bajará el puente, repara la regla, completa el diagrama y escribe la condición que enciende el faro del Muelle de Bruma. En el muelle añades y retiras una batería, pruebas tu regla y explicas por qué cambia la luz. Puedes escribirlo o decirlo en voz alta y después comparar tu explicación. El botón **Repasar** en los ejercicios y **Pista** en la misión permiten repasar una lección relacionada y volver al mismo reto.

La app se juega en vertical. Solo el mapa requiere deslizar la página. En una pantalla pequeña, los botones al pie permiten ver el contenido largo por partes. En **Ajustes** puedes cambiar el lenguaje, la luz del paisaje, los sonidos y las animaciones. Se respeta la preferencia **Reducir movimiento** del teléfono.

## Recorrido

Las 26 lecciones reúnen 106 ejercicios base contando ambas especialidades. Cada lección tiene entre dos y cinco retos, con ejemplos adicionales según los intentos. La base común comprende 77 ejercicios.

1. **Antes del código.** En 16 actividades puedes dar instrucciones a Milo, anticipar resultados, escribir pseudocódigo, construir un diagrama y corregir decisiones. Se usan LEER, GUARDAR … EN, MOSTRAR y SI … ENTONCES … SINO … FIN SI. Son convenciones educativas del curso. Las palabras clave admiten minúsculas y mayúsculas.
2. **Lógica de programación.** Haz hablar a Milo, arma instrucciones con piezas y escribe tus primeros programas. Trabaja con texto, cálculos, variables, tipos, condiciones y funciones. La prueba de dominio consiste en construir un cotizador de envíos y verificar los límites de la tarifa.
3. **Diseño de algoritmos.** Planea movimientos, arma diagramas y sigue ciclos. Recorre listas, acumula, filtra, compara búsquedas y depura errores. La prueba final pide diseñar un plan y escribir una función que analice ventas. Debe funcionar con datos distintos, incluso si la lista está vacía.
4. **Especialidades.** Cuando superes ambas pruebas podrás hacer una ruta o las dos. Desarrollo web utiliza HTML, CSS y JavaScript para construir un contador de hábitos. Automatización utiliza Python para procesar ventas en CSV. Cada ruta termina en un proyecto y propone una ampliación de portafolio para trabajar por tu cuenta. La lista de tareas de esa ampliación es una autoevaluación.

El encabezado de cada acertijo indica si debes armar la instrucción o predecir el resultado. En los ejercicios de comillas tienes un ejemplo antes de responder y una explicación según la opción que elijas. Por ejemplo, la orden MOSTRAR "Eco" deja en pantalla la palabra Eco.

En un ejercicio puedes tocar o arrastrar piezas, escribir código o manipular una escena. Usa **Paso a paso** para ver el recorrido, la memoria y el pseudocódigo de una ejecución. Puedes avanzar una instrucción a la vez, reproducir la secuencia y pausarla. En los ejercicios de programación con varios casos puedes cambiar la entrada y comparar los resultados.

Después de dos intentos fallidos aparece una pista opcional. Una corrección añade una variante al cierre de la lección. En las pruebas de dominio tienes que resolver la variante sin abrir la pista ni el ejemplo. Los repasos y las repeticiones no duplican los puntos.

## Proyectos

En **Proyectos** puedes editar tu saludo sin perder el original, probar los cálculos con otros datos, abrir el contador de hábitos y procesar una tabla de ventas. Los cinco proyectos entregan código fuente. El informe también genera un resumen CSV. Se incluye un editor de práctica libre.

El contador se descarga como un HTML independiente. Conserva el conteo cuando el navegador admite almacenamiento local. La vista previa aislada sirve para probarlo durante la sesión. El informe descargado funciona con Python 3. Guarda un archivo ventas.csv junto a informe.py y ejecuta `python3 informe.py ventas.csv`. El archivo debe tener las columnas dia e importe, un registro por línea e importes enteros de hasta un millón en valor absoluto. La vista interactiva admite 5 000 filas y archivos de hasta 500 kB. La automatización crea un archivo nuevo si el nombre de salida ya existe.

## Alcance y privacidad

El editor incorpora un intérprete didáctico con límites de tamaño y de pasos. Admite el subconjunto de sintaxis que necesitan las lecciones, entre otros mensajes, asignaciones, cálculos, decisiones, ciclos, acceso a listas de entrada y cuerpos de funciones. Las actividades de la especialidad web usan controles de vista previa específicos. Para proyectos con bibliotecas externas, sintaxis avanzada o una aplicación completa en Java o C++ hace falta el entorno del lenguaje.

Las respuestas y los borradores se guardan en el navegador o la aplicación instalada que uses. No hay cuenta ni sincronización entre dispositivos. Los archivos CSV se procesan localmente. La primera visita con conexión descarga los recursos para volver sin red en navegadores compatibles.

Milo es un robot farolero. El altavoz de la cabecera activa o silencia los efectos de los pasos, las respuestas y las máquinas.

La versión 1.7.0 usa las partidas anteriores del curso y del cuaderno. Si el teléfono sigue mostrando la pantalla anterior, cierra la app desde el selector de aplicaciones y ábrela otra vez con conexión. La versión aparece al pie de **Ajustes**. Conserva los datos del sitio para mantener tu avance.

## Ejecutar el proyecto

El sitio se sirve desde la raíz del repositorio y no necesita compilación. Ejecuta `python3 -m http.server 8080` y abre [la aplicación local](http://localhost:8080/jugar.html). El registro para uso sin conexión necesita HTTPS o localhost. Las direcciones anteriores del curso, el cuaderno y el Faro Norte abren el mismo juego, con el mismo menú.

Para verificar el currículo y las variantes ejecuta `node tests/curso-modelo.mjs` con Node 22 o posterior. En Linux con Python 3, Java 21 y g++, `LUMINA_NATIVE=1 node tests/curso-modelo.mjs` también comprueba los programas descargables en entornos nativos.

Para las pruebas de interacción instala Playwright con `npm install --no-save --no-package-lock playwright@1.55.0` y ejecuta `npx playwright install chromium webkit`. Después usa `node tests/curso-movil.mjs chromium` y `node tests/curso-movil.mjs webkit`. Las pruebas recorren ambas rutas, comprueban recuperación del borrador, pistas, descargas, cambios de idioma, proyectos y recarga con el servidor apagado. Guardan capturas en artifacts.

Las fuentes vienen incluidas en el proyecto. El cuaderno usa las ilustraciones del ferrocarril y el muelle. Milo, la vagoneta y las escenas de las lecciones se dibujan con Canvas.
