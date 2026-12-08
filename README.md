# Lúmina · Aprende programando

[Abre la primera lección](https://allancs29.github.io/lumina-juego/aprender.html?v=1.0.0) en el navegador del teléfono. La pantalla inicial ya permite ejecutar una instrucción. El selector de arriba cambia entre Python, Java y C++. Si es tu primera vez, puedes dejar Python.

## Recorrido

Las 22 lecciones reúnen 88 ejercicios base contando ambas especialidades. Cada lección tiene entre dos y cinco retos, con ejemplos adicionales según los intentos. La base común comprende 59 ejercicios.

1. **Lógica de programación.** Haz hablar a Milo, arma instrucciones con piezas y escribe tus primeros programas. Trabaja con texto, cálculos, variables, tipos, condiciones y funciones. La prueba de dominio consiste en construir un cotizador de envíos y verificar los límites de la tarifa.
2. **Diseño de algoritmos.** Planea movimientos, arma diagramas y sigue ciclos. Recorre listas, acumula, filtra, compara búsquedas y depura errores. La prueba final pide diseñar un plan y escribir una función que analice ventas. Debe funcionar con datos distintos, incluso si la lista está vacía.
3. **Especialidades.** Cuando superes ambas pruebas podrás hacer una ruta o las dos. Desarrollo web utiliza HTML, CSS y JavaScript para construir un contador de hábitos. Automatización utiliza Python para procesar ventas en CSV. Cada ruta termina en un proyecto y propone una ampliación de portafolio para trabajar por tu cuenta. La lista de tareas de esa ampliación es una autoevaluación.

En un ejercicio puedes tocar o arrastrar piezas, escribir código o manipular una escena. Usa **Paso a paso** para ver el recorrido, la memoria y el pseudocódigo de una ejecución. En los ejercicios de programación con varios casos puedes cambiar la entrada y comparar los resultados.

Después de dos intentos fallidos aparece una pista opcional. Una corrección añade una variante al cierre de la lección. En las pruebas de dominio tienes que resolver la variante sin abrir la pista ni el ejemplo. Los repasos y las repeticiones no duplican los puntos.

## Proyectos

En **Mi ruta → Proyectos** puedes editar tu saludo sin perder el original, probar los cálculos con otros datos, abrir el contador de hábitos y procesar una tabla de ventas. Los cinco proyectos entregan código fuente. El informe también genera un resumen CSV. Se incluye un editor de práctica libre.

El contador se descarga como un HTML independiente. Conserva el conteo cuando el navegador admite almacenamiento local. La vista previa aislada sirve para probarlo durante la sesión. El informe descargado funciona con Python 3. Guarda un archivo ventas.csv junto a informe.py y ejecuta `python3 informe.py ventas.csv`. El archivo debe tener las columnas dia e importe, un registro por línea e importes enteros de hasta un millón en valor absoluto. La vista interactiva admite 5 000 filas y archivos de hasta 500 kB. La automatización crea un archivo nuevo si el nombre de salida ya existe.

## Alcance y privacidad

El editor incorpora un intérprete didáctico con límites de tamaño y de pasos. Admite el subconjunto de sintaxis que necesitan las lecciones, entre otros mensajes, asignaciones, cálculos, decisiones, ciclos, acceso a listas de entrada y cuerpos de funciones. Las actividades de la especialidad web usan controles de vista previa específicos. Para proyectos con bibliotecas externas, sintaxis avanzada o una aplicación completa en Java o C++ hace falta el entorno del lenguaje.

El avance y los borradores se guardan en el navegador y el dispositivo que uses. Borrar los datos del sitio elimina ese avance. No hay una cuenta ni sincronización entre dispositivos. Los archivos CSV se procesan localmente. La primera visita con conexión instala los recursos para volver sin red en navegadores compatibles. La versión 1.0.0 mantiene por separado la partida del curso anterior y recupera su idioma compatible.

## Ejecutar el proyecto

El sitio se sirve desde la raíz del repositorio y no necesita compilación. Ejecuta `python3 -m http.server 8080` y abre [la aplicación local](http://localhost:8080/aprender.html). El registro para uso sin conexión necesita HTTPS o localhost. Los documentos index.html, curso.html y aprender.html abren el mismo curso.

Para verificar el currículo y las variantes ejecuta `node tests/curso-modelo.mjs` con Node 22 o posterior. En Linux con Python 3, Java 21 y g++, `LUMINA_NATIVE=1 node tests/curso-modelo.mjs` también comprueba los programas descargables en entornos nativos.

Para las pruebas de interacción instala Playwright con `npm install --no-save --no-package-lock playwright@1.55.0` y ejecuta `npx playwright install chromium webkit`. Después usa `node tests/curso-movil.mjs chromium` y `node tests/curso-movil.mjs webkit`. Las pruebas recorren ambas rutas, comprueban recuperación del borrador, pistas, descargas, cambios de idioma, proyectos y recarga con el servidor apagado. Guardan capturas en artifacts.

Las tipografías Nunito e IBM Plex Mono se sirven desde assets junto con sus licencias. Milo y sus escenarios son dibujos originales generados con Canvas.
