# Lúmina · Escuela de lógica

Un curso jugable de programación en español, pensado para el teléfono en vertical. NIX acompaña una expedición por diez estaciones del archipiélago.

[Jugar a Lúmina](https://allancs29.github.io/lumina-juego/curso.html)

## La expedición

Los 43 retos empiezan por tocar Inicio y seguir una flecha. Después se completan piezas, se conectan ramas, se predicen resultados y se construyen algoritmos desde un tablero vacío. Cada estación cierra con un diagrama. El recorrido enseña entrada y salida, tipos, variables, comparaciones, operadores lógicos, ciclos, acumuladores, listas, funciones y depuración.

El tablero acepta toques, arrastre y botones para mover las piezas. **Paso a paso** muestra la memoria y la salida después de cada instrucción. **Ver código** traduce el mismo diagrama a pseudocódigo o al lenguaje elegido. Los retos escritos interpretan un conjunto didáctico de Python, Java o C++. En la última estación se escribe un programa con índice, condición y ciclo para una lista entregada por el juego.

Cada intento, pieza y línea se guarda en el navegador del dispositivo. Dos intentos fallidos ofrecen una pista opcional. El repaso da prioridad a los retos que costaron más. El cuaderno incluye los símbolos y permite cambiar de lenguaje. El primer acceso con conexión instala los recursos para jugar después sin red en navegadores compatibles.

## Desarrollo

El sitio estático se sirve desde la raíz del repositorio. Los dos documentos de entrada abren el mismo curso, incluida la actualización de partidas instaladas. La preferencia de lenguaje compatible y las estaciones conocidas de la edición anterior se recuperan de su guardado. El curso registra las nuevas competencias por separado.

Las pruebas del motor y del currículo se ejecutan con `node tests/curso-modelo.mjs`. Las pruebas de interacción se ejecutan con `node tests/curso-movil.mjs chromium` y `node tests/curso-movil.mjs webkit` después de instalar Playwright y los navegadores correspondientes.
