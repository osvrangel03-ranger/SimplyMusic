# SimplyMusic: siguientes versiones

Notas del 2026-12-26 para quien continúe, sea una persona u otro agente de IA. Los colores, la letra, el widget, los temas glassy y Chromecast se hicieron en la 1.6.
Lee antes [AGENTS.md](AGENTS.md) (reglas) y [PROGRESO.md](PROGRESO.md) (estado y decisiones).
Lo marcado como **por comprobar** no se ha probado: haz primero una prueba pequeña.

## Resumen

| Orden | Idea | Trabajo | Recomendación |
| --- | --- | --- | --- |
| 1 | Skill para Alexa | Mucho, y mantenimiento | No la haría. Bluetooth ya lo resuelve |

**¿Se está sobrecargando la app?** La 1.6 ya agregó Chromecast y televisión, que son las partes con más cosas que pueden fallar. Antes de sumar algo, conviene usarla unos días.
Una función por versión, y no empezar la siguiente hasta que el autor confirme la anterior en su PC y en su S23.

## La 1.7.1 es la versión estable (1.7.0 en Windows)

- Etiqueta de Git: `v1.7.1`. La anterior es `v1.7.0-estable`.
- Lo que siga es **experimental** hasta que el autor lo apruebe. Trabaja en una rama `experimental` y pásala a `main` después.
- Mantén separada la versión de prueba, como explica [AGENTS.md](AGENTS.md#versión-experimental): otra app en el teléfono, `pc/beta` en Windows y la carpeta `Música/SimplyMusic Beta`.
- Android no deja instalar una versión anterior encima de una nueva: habría que desinstalar, y eso borra la biblioteca del Modo Simply.
- Si cambia el formato de `biblioteca.json`, la versión estable debe poder leerlo todavía. Agrega campos; no cambies los que existen.
- Exportar la biblioteca antes de probar cualquier versión experimental.

---

## 1. Skill para Alexa

**Qué pidió el autor:** una posible versión para bocinas inteligentes.

**Mi opinión: no hacerla.** Una skill no puede abrir la página de YouTube Music. Solo reproduce [direcciones HTTPS en el puerto 443](https://developer.amazon.com/docs/alexa/custom-skills/audioplayer-interface-reference.html),
así que habría que tener un servidor propio, encendido y accesible desde internet, con la música descargada. Publicarla con música de YouTube difícilmente pasaría la revisión de Amazon, y es
justo lo contrario de una app que no dependa de nadie.

**Lo que ya funciona:** emparejar el teléfono o la PC con el Echo por Bluetooth ("Alexa, conecta mi teléfono"). Suena todo, en los dos modos. Quizá basta una línea en el README.

**Si aun así se quiere, sería otro repositorio y de uso personal:** skill privada en modo de desarrollo con la interfaz `AudioPlayer`, un servidor pequeño que lea `Música\SimplyMusic`,
HTTPS mediante un túnel, direcciones firmadas que caduquen y solo música descargada. **Por comprobar:** disponibilidad en español de México y cuánto dura una skill sin publicar.

---

## Para el agente que lo tome

1. Pregunta al autor qué punto quiere y confirma que la versión anterior ya le funcionó. No hagas dos juntos.
2. Parte de `main`, que tiene la última versión aprobada, en la rama `experimental`.
3. La interfaz se edita solo en `pc/interfaz.js`; prueba en modo PC y celular, y en Modo YT y Modo Simply.
4. No toques `cambiarCuenta` ni las listas de bloqueo para nada de lo anterior: ninguna de estas ideas necesita modificar la cuenta.
5. Al terminar, sube `numero` en `movil/app/build.gradle`, anota en PROGRESO.md qué se probó y qué no, y quita el punto de este archivo.
6. No publiques ni subas nada a GitHub sin que el autor lo pida.
