# Lúmina · Aprende programando

[Abre la primera lección](https://allancs29.github.io/lumina-juego/logica.html?v=1.2.0) en el navegador del teléfono. La pantalla inicial ya permite ejecutar una instrucción. Antes de elegir un lenguaje puedes guiar a Milo sobre el hielo y escribir un plan con palabras en español. Al terminar esta etapa, compara MOSTRAR con su equivalente en Python, Java o C++.

En el [Cuaderno de guardia](https://allancs29.github.io/lumina-juego/cuaderno/) puedes predecir si bajará un puente, reparar su condición, completar el diagrama y escribir tu propia regla para el faro del Muelle de Bruma. También puedes abrirlo desde **Mi ruta → Abrir cuaderno**. El cuaderno guarda tu avance al responder cada hoja.

## Recorrido

Las 26 lecciones reúnen 104 ejercicios base contando ambas especialidades. Cada lección tiene entre dos y cinco retos, con ejemplos adicionales según los intentos. La base común comprende 75 ejercicios.

1. **Antes del código.** En 16 actividades puedes dar instrucciones a Milo, anticipar resultados, escribir pseudocódigo, construir un diagrama y corregir decisiones. Se usan LEER, GUARDAR … EN, MOSTRAR y SI … ENTONCES … SINO … FIN SI. Son convenciones educativas del curso. Las palabras clave admiten minúsculas y mayúsculas.
2. **Lógica de programación.** Haz hablar a Milo, arma instrucciones con piezas y escribe tus primeros programas. Trabaja con texto, cálculos, variables, tipos, condiciones y funciones. La prueba de dominio consiste en construir un cotizador de envíos y verificar los límites de la tarifa.
3. **Diseño de algoritmos.** Planea movimientos, arma diagramas y sigue ciclos. Recorre listas, acumula, filtra, compara búsquedas y depura errores. La prueba final pide diseñar un plan y escribir una función que analice ventas. Debe funcionar con datos distintos, incluso si la lista está vacía.
4. **Especialidades.** Cuando superes ambas pruebas podrás hacer una ruta o las dos. Desarrollo web utiliza HTML, CSS y JavaScript para construir un contador de hábitos. Automatización utiliza Python para procesar ventas en CSV. Cada ruta termina en un proyecto y propone una ampliación de portafolio para trabajar por tu cuenta. La lista de tareas de esa ampliación es una autoevaluación.

El encabezado de cada acertijo indica si debes armar la instrucción o predecir el resultado. En los ejercicios de comillas tienes un ejemplo antes de responder y una explicación según la opción que elijas. Por ejemplo, la orden MOSTRAR "Eco" deja en pantalla la palabra Eco.

En un ejercicio puedes tocar o arrastrar piezas, escribir código o manipular una escena. Usa **Paso a paso** para ver el recorrido, la memoria y el pseudocódigo de una ejecución. En los ejercicios de programación con varios casos puedes cambiar la entrada y comparar los resultados.

Después de dos intentos fallidos aparece una pista opcional. Una corrección añade una variante al cierre de la lección. En las pruebas de dominio tienes que resolver la variante sin abrir la pista ni el ejemplo. Los repasos y las repeticiones no duplican los puntos.

## Proyectos

En **Mi ruta → Proyectos** puedes editar tu saludo sin perder el original, probar los cálculos con otros datos, abrir el contador de hábitos y procesar una tabla de ventas. Los cinco proyectos entregan código fuente. El informe también genera un resumen CSV. Se incluye un editor de práctica libre.

El contador se descarga como un HTML independiente. Conserva el conteo cuando el navegador admite almacenamiento local. La vista previa aislada sirve para probarlo durante la sesión. El informe descargado funciona con Python 3. Guarda un archivo ventas.csv junto a informe.py y ejecuta `python3 informe.py ventas.csv`. El archivo debe tener las columnas dia e importe, un registro por línea e importes enteros de hasta un millón en valor absoluto. La vista interactiva admite 5 000 filas y archivos de hasta 500 kB. La automatización crea un archivo nuevo si el nombre de salida ya existe.

## Alcance y privacidad

El editor incorpora un intérprete didáctico con límites de tamaño y de pasos. Admite el subconjunto de sintaxis que necesitan las lecciones, entre otros mensajes, asignaciones, cálculos, decisiones, ciclos, acceso a listas de entrada y cuerpos de funciones. Las actividades de la especialidad web usan controles de vista previa específicos. Para proyectos con bibliotecas externas, sintaxis avanzada o una aplicación completa en Java o C++ hace falta el entorno del lenguaje.

El avance y los borradores se guardan en el navegador y el dispositivo que uses. Borrar los datos del sitio elimina ese avance. No hay una cuenta ni sincronización entre dispositivos. Los archivos CSV se procesan localmente. La primera visita con conexión instala los recursos para volver sin red en navegadores compatibles. La actualización conserva borradores, idioma, puntos y proyectos de la versión 1.0.0 en el mismo navegador. Al abrir logica.html por primera vez desde esa versión, entra en las lecciones nuevas. En Mi ruta puedes retomar la ruta anterior. Si vuelves por el enlace habitual, puedes entrar al nuevo tramo desde Mi ruta.

## Ejecutar el proyecto

El sitio se sirve desde la raíz del repositorio y no necesita compilación. Ejecuta `python3 -m http.server 8080` y abre [la aplicación local](http://localhost:8080/aprender.html). El registro para uso sin conexión necesita HTTPS o localhost. Los documentos index.html, curso.html, logica.html y aprender.html abren el mismo curso.

Para verificar el currículo y las variantes ejecuta `node tests/curso-modelo.mjs` con Node 22 o posterior. En Linux con Python 3, Java 21 y g++, `LUMINA_NATIVE=1 node tests/curso-modelo.mjs` también comprueba los programas descargables en entornos nativos.

Para las pruebas de interacción instala Playwright con `npm install --no-save --no-package-lock playwright@1.55.0` y ejecuta `npx playwright install chromium webkit`. Después usa `node tests/curso-movil.mjs chromium` y `node tests/curso-movil.mjs webkit`. Las pruebas recorren ambas rutas, comprueban recuperación del borrador, pistas, descargas, cambios de idioma, proyectos y recarga con el servidor apagado. Guardan capturas en artifacts.

Las tipografías Nunito e IBM Plex Mono se sirven desde assets junto con sus licencias. Milo y sus escenarios son dibujos originales generados con Canvas.
