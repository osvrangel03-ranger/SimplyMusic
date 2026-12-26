# SimplyMusic: siguientes versiones

Notas del 2026-12-26 para quien continúe, sea una persona u otro agente de IA. **Nada de esto está empezado.**
Lee antes [AGENTS.md](AGENTS.md) (reglas) y [PROGRESO.md](PROGRESO.md) (estado y decisiones).
Lo marcado como **por comprobar** no se ha probado: haz primero una prueba pequeña.

## Resumen

| Orden | Idea | Trabajo | Recomendación |
| --- | --- | --- | --- |
| 1 | Colores principales, en claro y oscuro | Poco | Sí. La base ya existe |
| 2 | Letra sincronizada, línea por línea | Poco a medio | Sí. Es menos trabajo de lo que se pensaba |
| 3 | Widget de reproducción en Android | Medio | Sí. No carga la app |
| 4 | Temas glassy con degradados | Poco, después del 1 | Sí, sin desenfoque en vivo |
| 5 | Chromecast | Mucho | Con límites: primero solo música descargada |
| 6 | Skill para Alexa | Mucho, y mantenimiento | No la haría. Bluetooth ya lo resuelve |

**¿Se está sobrecargando la app?** Con los puntos 1 a 4, no: son visuales o viven fuera de la página. Con Chromecast empieza el riesgo, porque agrega red,
otro aparato y otra cola. Alexa ya es otro proyecto: necesita un servidor encendido y una cuenta de desarrollador.
Una función por versión, y no empezar la siguiente hasta que el autor confirme la anterior en su PC y en su S23.

## La 1.5 es la versión estable

- Etiqueta de Git: `v1.5-estable`. Copia del programa de Windows y del APK en `estable/1.5` (solo en la PC del autor, no se sube).
- De la 1.6 en adelante todo es **experimental**. Trabaja en una rama `experimental` y pásala a `main` cuando el autor la apruebe.
- **Antes de la primera versión experimental, separa las dos apps** para que una falla no toque la estable:
  - **Android:** otro `applicationId` (por ejemplo `app.simplymusic.beta`) y otro nombre visible en la compilación experimental. `namespace` no cambia.
    Así conviven en el teléfono. Android no deja instalar una versión anterior encima de una nueva: habría que desinstalar, y eso borra la biblioteca del Modo Simply.
  - **Windows:** `pc\compilar.ps1 -out <otra carpeta>` crea otro programa con sus propios `datos`.
  - **En los dos**, usa otra carpeta de música: si comparten `Música/SimplyMusic`, comparten también el registro `.simplymusic`.
- Si cambia el formato de `biblioteca.json`, la 1.5 debe poder leerlo todavía. Agrega campos; no cambies los que existen.
- Exportar la biblioteca antes de probar cualquier versión experimental.

---

## 1. Colores principales

**Qué pidió el autor:** conservar Automático, Blanco y Negro, y agregar los colores principales, cada uno con variante clara y oscura, buen contraste y estética Android puro.

**Cómo lo haría**

- Dos ajustes separados: la **base** (`sistema`, `claro`, `oscuro`: el `tema` de hoy, sin cambios) y el **color** (`neutro`, `azul`, …). `neutro` es la app actual.
- En `interfaz.js` los colores ya son variables CSS en `.app` y `.app.oscuro`: `--fondo`, `--panel`, `--tono`, `--texto`, `--suave`, `--acento` y `--sobre` (texto sobre el acento).
  Cada color solo redefine esas variables. `--texto` se queda en `#111` y `#f2f2f2`.
- `ponerTema` es el único lugar que aplica el tema. Ahí se agrega el color, y el menú muestra una fila de círculos de color debajo de la base.
- Guardar igual que el tema: `localStorage`, el mensaje nativo `tema` y el valor inyectado al abrir (`window.__tema` en Windows, `smtema` en `Motor.inicio` y `tema=` en `local.html` en Android).
  Si falta alguno, el color parpadea al abrir o se pierde sin internet o al cambiar de modo.
- La barra de título de Windows (`Tema` en `SimplyMusic.cs`) y las barras de Android (`colores` en `Pantalla.java`) hoy solo reciben `oscuro`. Hay que mandarles también `--fondo` y `--panel`.
- La portada de arranque está en `pagina.js` y debe quedarse en blanco o negro.

**Paleta propuesta.** El contraste está calculado: la combinación más baja da 5.2 en claro y 6.4 en oscuro; el mínimo recomendado para texto es 4.5. Falta verla en pantalla.

| Claro | `--fondo` | `--panel` | `--tono` | `--suave` | `--acento` | `--sobre` |
| --- | --- | --- | --- | --- | --- | --- |
| Azul | `#f5f8fd` | `#e9f0fb` | `#d3e1f7` | `#505b6d` | `#0b57d0` | `#ffffff` |
| Verde | `#f6f9f7` | `#eaf2ec` | `#d5e5d9` | `#515e55` | `#146c2e` | `#ffffff` |
| Naranja | `#fbf8f5` | `#f6eee8` | `#edded1` | `#65594e` | `#9a4600` | `#ffffff` |
| Rojo | `#fcf6f6` | `#f8ebeb` | `#f1d8d7` | `#695453` | `#b3261e` | `#ffffff` |
| Morado | `#f9f8fb` | `#f1eff7` | `#e4e0ef` | `#5e5a67` | `#6750a4` | `#ffffff` |
| Rosa | `#fbf7f9` | `#f6ecf1` | `#eddae3` | `#66555d` | `#9c2f63` | `#ffffff` |
| Turquesa | `#f5f9f9` | `#e8f2f2` | `#d1e4e4` | `#4e5e5e` | `#006a6a` | `#ffffff` |
| Amarillo | `#f9f8f5` | `#f2f0e8` | `#e6e2d1` | `#5f5c4e` | `#725c00` | `#ffffff` |

| Oscuro | `--fondo` | `--panel` | `--tono` | `--suave` | `--acento` | `--sobre` |
| --- | --- | --- | --- | --- | --- | --- |
| Azul | `#080a0c` | `#12161c` | `#222832` | `#a6abb3` | `#a8c7fa` | `#191e26` |
| Verde | `#050b07` | `#0c170f` | `#162b1c` | `#9dada2` | `#6dd58c` | `#102015` |
| Naranja | `#0d0907` | `#1c140f` | `#33251b` | `#b3a9a1` | `#ffb787` | `#261b14` |
| Rojo | `#0d0909` | `#1c1413` | `#332422` | `#b3a8a7` | `#ffb4ab` | `#261b1a` |
| Morado | `#0a090d` | `#17151c` | `#2a2633` | `#aca9b3` | `#d0bcff` | `#1f1c26` |
| Rosa | `#0d090a` | `#1c1317` | `#332329` | `#b3a8ac` | `#ffb0cd` | `#261a1f` |
| Turquesa | `#040b0b` | `#091818` | `#102b2b` | `#99aeae` | `#4fd8d8` | `#0c2020` |
| Amarillo | `#0c0a00` | `#1a1600` | `#2f2700` | `#b0aa8d` | `#e9c400` | `#231d00` |

El naranja y el amarillo claros se ven ocres a propósito: un amarillo vivo con letra blanca no se lee.

**Listo cuando:** cada color se ve bien en claro y oscuro, en PC y celular, en menú, burbujas, barra, avisos, carátula, bienvenida y Local; y se conserva al reiniciar, sin internet y al cambiar de modo.

## 2. Letra sincronizada

**Qué pidió el autor:** le gustaría estilo karaoke, pero supuso que era demasiado trabajo.

**Lo que encontré:** [LRCLIB](https://lrclib.net/docs) es una base abierta, sin cuenta ni clave, que entrega la letra con el segundo de cada línea.
El 2026-12-26 busqué 12 canciones populares, casi todas en español (regional, cumbia, rock, urbano): las 12 tuvieron resultados con tiempo por línea y 11 también por palabra. Es una muestra pequeña y de éxitos;
no revisé que cada letra fuera la correcta. Su servidor acepta peticiones desde la página de YouTube Music.

**Cómo lo haría**

- En `pintarLetra` (`interfaz.js`): pedir `https://lrclib.net/api/search?track_name=…&artist_name=…`, y si no hay resultado, mostrar la letra de YouTube Music como hoy.
- **Elegir bien es lo difícil.** Hay versiones en vivo y remixes con el mismo nombre. Aceptar solo si coinciden título y artista (sin acentos, ni "feat.", ni "Video oficial")
  y la duración difiere 2 segundos o menos. Si hay duda, letra normal: una letra desfasada es peor que una fija.
- `syncedLyrics` trae líneas `[mm:ss.cc] texto`. Resaltar la actual, desplazarla suavemente y saltar al tocar una línea. Si la persona desplaza la letra, pausar el seguimiento unos segundos.
- `nuestro-estado` llega cada 500 ms: sirve para líneas si se calcula el tiempo entre avisos. En Local, usar `audio.currentTime`. Solo trabajar con la pestaña Letra visible.
- Guardarla junto a las canciones descargadas para que funcione sin internet.
- **Palabra por palabra** queda para después: viene en el campo `lyricsfile`, con otro formato.
- **Privacidad:** LRCLIB recibe el título y el artista. Pedir la letra solo al abrir esa pestaña y decirlo en el README. Dar crédito en `CREDITOS.md`.
- **Por comprobar:** límites de uso y condiciones de las letras. Una petición por canción, con memoria, y respetar `Retry-After`.

**Listo cuando:** diez canciones del autor van a tiempo, incluso al adelantar, y ninguna muestra la letra de otra versión.

## 3. Widget de reproducción en Android

**Qué pidió el autor:** uno sencillo, mínimo 2×2, que se pueda redimensionar sin verse raro ni cortado.

**Cómo lo haría**

- Una clase `Widget extends AppWidgetProvider` con `RemoteViews`, sin bibliotecas nuevas. Los datos ya están en `Motor`: `titulo`, `artista`, `caratula`, `sonando` y `cambio()`.
- `resizeMode="horizontal|vertical"`, tamaño inicial 4×2, `minResizeWidth` y `minResizeHeight` cerca de 110 dp, y `targetCellWidth`/`targetCellHeight` para Android 12 o más nuevo.
- **Máximo 5×4.** Más grande solo agrega aire. Si el teléfono permite más, el contenido se queda centrado con un ancho máximo.
- Un solo diseño estirado siempre se corta. Mejor varios, elegidos por tamaño:

| Tamaño aproximado | Contenido |
| --- | --- |
| 2×2 (desde 110 × 110 dp) | Carátula de fondo, título en una línea y Reproducir |
| 3×2 (desde 180 × 110 dp) | Carátula de fondo, título, Reproducir y Siguiente |
| 4×2 o 5×2 (desde 250 × 110 dp) | Carátula cuadrada a la izquierda; título, artista y los tres controles a la derecha |
| 2×3 o 3×3 (desde 110 × 200 dp) | Carátula arriba; título y controles abajo |
| 4×3 o mayor (desde 250 × 200 dp) | Carátula grande, título, artista y los tres controles |

- Android 12 o más nuevo: `new RemoteViews(Map<SizeF, RemoteViews>)`, y el sistema elige ([guía oficial](https://developer.android.com/develop/ui/views/appwidgets/layouts)).
  Android 8 a 11: elegir en `onAppWidgetOptionsChanged` con las medidas de `getAppWidgetOptions`.
- Texto con `maxLines` y puntos suspensivos; botones de 48 dp; carátula con `centerCrop`; esquinas del sistema en Android 12 o más nuevo.
- Botones: `PendingIntent` al servicio `Fondo`, con las mismas órdenes que la notificación. **Reproducir y pausar van separados** (regla 6 de AGENTS.md).
- Con la app cerrada no hay página que reproduzca: el widget muestra la última canción (guardada en preferencias) y al tocar Reproducir abre la app. No prometer más en la primera versión.
- Actualizar solo cuando cambien la canción, la carátula o el estado, no con cada avance. Reducir la carátula a unos 300 px: `RemoteViews` tiene un límite de memoria.
- Sin barra de avance: obligaría a actualizar cada segundo y gasta batería.
- Que use el color elegido en el punto 1; por eso va después.

**Listo cuando:** en el S23 se ve completo en cada tamaño, con títulos largos, sin carátula, en claro y oscuro, después de reiniciar el teléfono y con la app cerrada.

## 4. Temas glassy

**Qué pidió el autor:** degradados más estilizados en los colores principales, con una sola versión de cada uno.

**Cómo lo haría**

- Son valores nuevos de `color` (`glassy-azul`, …), siempre oscuros. Al elegir uno, la base claro/oscuro se desactiva.
- **Fondo:** un degradado fijo en `.app`, hecho con dos o tres `radial-gradient` del color sobre casi negro.
- **Vidrio sin desenfocar:** paneles con blanco al 6 u 8 %, borde de 1 px con blanco al 12 % y un brillo tenue arriba. `backdrop-filter` se recalcula al desplazarse y contradice la regla 5;
  como mucho, en la barra inferior y solo si se mide que no baja la fluidez en el S23.
- Hojas, avisos y barra necesitan un fondo casi opaco, o se encima el texto. Revisar los elementos fijos (`sticky`), como las burbujas: hoy se tapan con `--fondo`, que sería un degradado.
- Medir el contraste en el punto **más claro** del degradado. Empezar con tres: azul, morado y verde.
- No copiar código ni recursos de Glassy Music u otra app sin su licencia y su crédito.

**Listo cuando:** todo se lee, la lista de 800 canciones se desplaza igual que con el tema negro y la memoria no sube de forma notable.

## 5. Chromecast

**Qué pidió el autor:** compartir la música por Chromecast, y que la opción salga solo si hay un aparato disponible.

**El problema:** la música en línea suena dentro de la página oficial y no tenemos un archivo que enviar. GeckoView no incluye la función de enviar de Chrome.
En WebView2 no encontré confirmación de que exista. Por eso no es agregar un botón.

**Sin programar nada,** en muchos teléfonos ya se puede enviar el audio o la pantalla completa desde Google Home. **Por comprobar** en el S23; si basta, esta función puede esperar.

**Cómo lo haría, por etapas**

1. **Buscar aparatos** en la red local (`_googlecast._tcp`; en Android, con `NsdManager`), solo al abrir el menú o la carátula. Sin aparatos, no hay botón.
2. **Enviar canciones descargadas.** El Chromecast recibe una dirección y él descarga el archivo; [acepta M4A con AAC](https://developers.google.com/cast/docs/media), nuestro formato.
   Necesita alcanzarnos por la red: `ServidorLocal` hoy solo responde en 127.0.0.1 y **así debe quedarse**. Crear otro servidor que exista solo mientras se envía, en la dirección de la red Wi-Fi,
   con clave nueva cada vez, y que entregue únicamente las canciones de esa fila y sus carátulas. Nunca `local.html`, `biblioteca.json` ni la carpeta.
3. **Canción no descargada:** ofrecer "Descargar y enviar", que reutiliza el descargador. Es mejor que extraer direcciones temporales de YouTube.
4. **Control remoto:** pausa, siguiente, avance y volumen pasan por `mando`, que hoy elige entre la página y Local. Sería un tercer destino, `cast`.
   Solo uno suena a la vez, y al desconectar la música queda en pausa en el teléfono: no debe empezar a sonar sola.

**Con qué comunicarse:** el [SDK oficial](https://developers.google.com/cast/docs/android_sender/integrate) depende de Google Play Services, que no es libre: revisar si es compatible con GPL-3.0 antes de distribuirlo.
La alternativa es una biblioteca libre del protocolo de Cast, que además podría servir en Windows. Revisar su licencia y si sigue activa.

**Lo que no haría:** pedirle al aparato que abra YouTube con el protocolo que usan proyectos como [ytcast](https://github.com/MarcoLucidi01/ytcast). No es oficial, puede cambiar sin aviso
y reproduce la app de Google, donde no podemos quitar anuncios.

**Necesita** un Chromecast o bocina compatible para probar. Sin aparato, no empezar. Hacer Android primero; Windows después, si se usa.

**Listo cuando:** una playlist descargada suena completa con la pantalla apagada, los controles responden, y al apagar el Wi-Fi o el aparato la app avisa y sigue funcionando.

## 6. Skill para Alexa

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
2. Parte de `v1.5-estable` o de la última versión aprobada, en la rama `experimental`.
3. La interfaz se edita solo en `pc/interfaz.js`; prueba en modo PC y celular, y en Modo YT y Modo Simply.
4. No toques `cambiarCuenta` ni las listas de bloqueo para nada de lo anterior: ninguna de estas ideas necesita modificar la cuenta.
5. Al terminar, sube `numero` en `movil/app/build.gradle`, anota en PROGRESO.md qué se probó y qué no, y quita el punto de este archivo.
6. No publiques ni subas nada a GitHub sin que el autor lo pida.
