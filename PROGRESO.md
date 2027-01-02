# SimplyMusic: estado y decisiones

- **Estado:** en uso en Windows y en Android (Samsung S23) desde el 2026-12-25. Código abierto bajo GPL-3.0
- **Versión estable:** 1.7.2 (etiqueta `v1.7.2`), publicada a petición del autor el 2027-01-01. La anterior es la 1.7.1 (`v1.7.1`, solo Android y TV)
- **Para retomarlo:** empieza por [AGENTS.md](AGENTS.md). Ideas y cómo hacerlas: [SIGUIENTES.md](SIGUIENTES.md)
- **Inicio:** 2026-12-25

## Qué es

Un reproductor personal que abre la web oficial de YouTube Music por dentro, con interfaz propia,
sin anuncios y recortada. La página resuelve la conexión y los tokens; nosotros no imitamos su API.
El 2026-12-25 el autor decidió publicarlo como código abierto. Bloquear anuncios y descargar puede ir contra los términos de YouTube.

## Archivos

| Archivo | Qué hace |
| --- | --- |
| `pc/SimplyMusic.cs` | Ventana, bloqueo de anuncios y de cambios a la cuenta, pruebas |
| `pc/Descargas.cs` | Carpeta de música, registro, fila de descargas y sincronización |
| `pc/herramientas/yt-dlp.exe` | Descargador libre, 2026.12.12, de su GitHub oficial (SHA-256 verificado). Necesita Node y FFmpeg. No se sube: lo baja `compilar.ps1` |
| `pc/local.html` | Página vacía propia donde vive la interfaz cuando no hay internet |
| `pc/pagina.js` | Limpia la página oficial y le manda órdenes al reproductor |
| `pc/interfaz.js` | Nuestra interfaz completa (playlists, listas, búsqueda, barra, carátula, temas) |
| `pc/compilar.ps1` | Compila con Visual Studio, sin descargar nada. Resultado: `pc/app/SimplyMusic.exe` |
| `pc/app/datos/` | Perfil del navegador. Al iniciar sesión guarda la cuenta: **no compartir ni subir** |

## Decisiones

- C# y no Rust: ya había compilador, y el peso está en WebView2, no en la ventana.
- Glassy Music abre la web oficial, como nosotros. Zuno usa por defecto su propio motor y deja el
  reproductor de YouTube como respaldo. No se copió código de ninguna.
- **Solo lectura hasta la 1.4.** Desde la 1.5, el Modo YT puede cambiar la cuenta y el Modo Simply la bloquea por completo. Suscripciones y subidas siguen bloqueadas siempre.
- **Diseño (25-dic):** estilo Android puro con estructura tipo Spotify. Las carátulas se quedan,
  pero la grande solo se abre al tocar la barra. Blanco o negro; colores favoritos después (`--acento`).
- La interfaz es web para poder reutilizarla en Android. "Explorar" ya es propio; la página oficial
  queda solo como respaldo y nunca se ve al arrancar.

- **Descargas (25-dic):** carpeta visible `Música\SimplyMusic` (se puede cambiar), M4A con carátula. El registro
  está en `.simplymusic` dentro de esa carpeta, pero mandan los archivos. yt-dlp nunca recibe la cuenta.
- **Carpetas en Windows:** una por playlist o álbum; lo suelto queda en la raíz. Una canción en dos playlists aparece en ambas con un enlace
  de NTFS (sin espacio extra; al copiar la carpeta va completa). Si la playlist cambia de nombre, la carpeta también. Android sigue con una sola carpeta.
- Al iniciar y cada 30 min compara las playlists sincronizadas y pregunta. Lo quitado va a la Papelera solo si no está
  en otra playlist ni se bajó suelto. Una lista vacía o leída a medias nunca borra.
- Sin internet todos los menús avisan y **Local** sigue funcionando.

- **Logo (25-dic):** corchea negra hundida en un cuadrado blanco, acabado 3 de `logo/corchea.png`. Se descartó
  la nota en forma de M (`logo/opciones.png`). La portada usa la misma nota, suavizada y hundida (trazo de `logo/portada.py`). Lo genera `pc/icono.py`.
- Minimizar baja a la barra de tareas y la música sigue. Se quitó el icono junto al reloj: parecía que la app se cerraba.

## Versión 1.4 (2026-12-26)

- **Menús:** Explorar, Me gusta, Biblioteca y Local. La app abre en Explorar. La hamburguesa tiene Perfil, Tema y Exportar o Importar.
- **Cuenta opcional:** ya no se pide al abrir. Cerrar sesión borra las galletas del navegador integrado; no toca descargas ni playlists de la app.
- **Biblioteca:** burbujas Todo, Playlists de YT, Playlists de la app y las que mande la web. Recuerda la última. Insignia de celular (app) o YT (cuenta).
- **Playlists y Me gusta de la app:** en `biblioteca.json` (PC: `pc/app/datos`; Android: archivos internos), con respaldo `.anterior`. Se identifican con `APP-`.
- Las opciones de cada canción salen al dejarla presionada, o con clic derecho en la PC. Se quitó el botón de descarga de la fila porque se tocaba por error.
- Explorar tiene burbujas de género y de estado de ánimo. La letra se ve al abrir la carátula.
- **Falla corregida:** en Windows, cambiar de página antes de que terminara de cargar se tomaba como falta de internet.

## Versión 1.5 (2026-12-26): dos modos

- El autor confirmó que la 1.4 funciona con su cuenta en la PC y pidió separar todo en **Modo YT** y **Modo Simply**, sin mezclar playlists de los dos.
- **Modo YT** ya modifica la cuenta: Me gusta, guardar, crear, cambiar nombre, eliminar, agregar y quitar canciones, fijar y "No me interesa". Las playlists de otras personas llevan candado.
- **Modo Simply** guarda lo mismo en `biblioteca.json` (además: `canciones`, `guardadas`, `fijados` y `ocultas`).
- Al activar Simply se elige entre guardar la sesión de Google o cerrarla. Lo de cada modo se oculta, no se borra.
- Las opciones de canción y playlist son las del menú de YouTube Music, sin "Ver créditos" ni "Denunciar". La lista lateral de la PC ya no lleva insignias.
- **Probado:** los dos modos en la PC, con cuenta simulada para los cambios, y la interfaz celular en Firefox. **No probado:** cambios sobre una cuenta real y el cambio de modo en un celular.

## Versión 1.6.1 (2026-12-26): estable

- El autor pidió juntos los cinco primeros puntos de las ideas y un APK para Android TV, solo para iniciar sesión y reproducir.
- Se probó como app aparte ("Beta"). El autor la aprobó el mismo día: ahora actualiza a la 1.5 en Windows (`pc/app`) y en Android (`app.simplymusic`).
- **Colores:** neutro y ocho más, con versión clara y oscura, y siete glassy, siempre oscuros. El degradado es fijo, sin desenfoque en vivo.
- **Letra:** LRCLIB solo si coinciden título, artista y duración (2 s de margen). La de canciones descargadas se guarda para verla sin internet.
- **Widget:** ocho diseños según la forma, desde una fila (4 × 1 al ponerlo). La 1.6 pedía dos filas y al autor no le cabía; se corrigió en la 1.6.1. Con la app cerrada, reproducir la abre con la última canción.
- **Chromecast (solo celular):** protocolo propio, sin bibliotecas de Google. Solo música descargada; el botón aparece si hay un aparato. No está en Windows.
- **TV:** se maneja con el control remoto; dejar presionado OK abre las opciones.
- **Probado:** en la PC, los dos modos (cuenta simulada), temas, letra con 6 canciones y sin internet; en Firefox, celular y TV con teclado; Chromecast contra un aparato simulado.
- **Confirmado por el autor en su S23:** colores, temas y widget. Aprobó la versión completa.
- **Sin confirmar por separado:** Chromecast real (que acepte los M4A tal como se descargan) y Android TV real (inicio de sesión de Google con el control).

## Versión 1.6.2 (2026-12-27): corrección de fallas

- **Espacio en el buscador** (lo encontró el autor): la página de YouTube Music usa el espacio y varias letras como atajos. Ahora `pagina.js` recibe las teclas primero y se las da a `tecla()` en `interfaz.js`. Pasaba en todas las versiones.
- En la PC, el espacio reproduce o pausa lo que suena, también con música descargada.
- **Carátula y letra:** ya no se cierran solas al terminar una descarga, al dar Me gusta o al cambiar de Wi-Fi a datos. Un corte de menos de 3 s ya no recarga la pantalla.
- **Volumen en la PC:** la música descargada respeta el volumen que ya estaba puesto. Antes empezaba al 100.
- Lo descargado y la página ya no pueden sonar a la vez. "Anterior" salta las canciones borradas, también en Chromecast.
- **Widget:** recordaba la canción anterior en vez de la última. **Chromecast:** elegir otro aparato mientras se conectaba el primero cortaba los dos.
- Menores: Atrás en la bienvenida, aviso si falla la exportación y arranque en la PC con `ajustes.json` vacío.
- **Probado:** PC (los dos modos, bienvenida, sin internet y volumen), celular y TV en Firefox con teclas reales, y Chromecast simulado. **No probado:** teclado del S23, widget y cambio de aparato en Chromecast reales.

## Versión 1.6.3 (2026-12-28): logo nuevo, estable

- **Logo:** corchea negra con un carrete de cassette como cabeza, sobre un cuadro de blanco a gris. Es el principal en Windows, celular y tele. El autor
  prefería el negro con plata, pero se parecía a Metrolist: quedó como opción. Todos están en `logo/iconos.png`. El anterior era la corchea hundida.
- **Icono a elegir, en la PC y el celular:** Menú, Icono de la app. Blanco (principal), glassy azul, verde, morado, naranja y rojo, y negro con plata.
- **En la PC** cambia al momento la ventana, Inicio, el escritorio y la barra de tareas. Inicio seguía con el logo viejo: Windows lo tenía guardado para el `.exe`, y ahora el acceso apunta a un `.ico` propio.
- **En el celular** se aplica al salir de la app, porque al cambiarlo Android puede cerrar la pantalla; en ese caso la música sigue. En Ajustes del teléfono sale siempre el principal.
- **Probado:** el menú en Firefox tamaño celular, que la tele no lo muestre, el cambio en la PC (ventana y accesos directos), la portada, los iconos y las firmas. **No probado:** el cambio de icono en un teléfono real ni con la app fijada en la barra de tareas.

## Versión 1.7.0 (2026-12-31): motor ligero en Android y control de TV, estable desde el 2027-01-01

**Causa.** El autor usó SimplyMusic y FreeTube seguidas en una tele y el sistema colapsó. Cada una llevaba un Firefox completo con la página oficial de YouTube detrás.
Juntas usaban cerca de 1.2 GB.

**Medido en el Redmi (PSS, memoria real de cada proceso):**

| Caso | 1.6.4 | 1.7.0 |
| --- | --- | --- |
| Sonando | 626 MB | 374 a 387 MB |
| En segundo plano, con FreeTube abierta | 532 MB | 288 MB |
| APK de celular / TV | 112 / 164 MB (1.6.3) | 19 / 1 MB |

**Opciones descartadas:**
- Ajustar Firefox: baja a 563 MB como mucho.
- WebView con la página oficial: 513 MB. Lo pesado es la página, no solo el motor.
- App nativa como Metrolist o SmartTube: sería lo más ligero, pero YouTube les corta la música a los 59 segundos o las rechaza cada cierto tiempo. Habría que fabricar los permisos de YouTube; no se hace.
- Navegador en Rust (Servo): todavía no hay uno listo para meter en una app de Android.
- El reproductor suelto de YouTube: 255 MB, pero se corta a los 59.8 s.

**Solución.** WebView del sistema con un documento propio casi vacío en la dirección de YouTube Music (`Motor.atender`). `ligera.js` pide solo los datos y el sonido lo pone el
reproductor oficial para insertar. En pausa 10 minutos, o si falta memoria, el reproductor se cierra y luego sigue en el mismo segundo.

**Control de TV:** OK sobre la canción que suena pausa o sigue; Derecha en una lista lleva a la pausa; Atrás en Explorar también; Arriba o Atrás regresan a donde estabas.
Tras 30 s sin tocar nada se abre la carátula con la pausa elegida. Los botones de la carátula ya no salen cortados.

**Probado en el Redmi:** controles, cola, playlists, descarga real, música descargada, botones del sistema, segundo plano, cambio de canción solo y recuperación si el motor se cae.
TV: con teclas reales en el Redmi a tamaño de tele, y 400 pasos automáticos sin perder el foco. Windows: controles y playlists.

**Prueba larga (12 min):** 160 cambios de canción, 0 lentos, 0 congelones; mediana 0.45 s, el peor 0.88 s. La memoria subió de 312 a 505 MB: son cachés, no una fuga
(la de la página no pasa de 30 MB), y bajan solas a unos 330 MB. Para acotarlo, el reproductor se renueva cada 40 canciones (una carga de unos 2 s).

**FreeTube:** el mismo método, medido con un prototipo desde `m.youtube.com`: 345 MB reproduciendo en 720p contra 633 MB en su inicio actual. Se le pasó a su sesión.

**En la tele del autor (Sony BRAVIA VU3, Android 14, 32 bits, 2 GB, WebView 159):** en reposo quedaban unos 420 MB disponibles y el intercambio estaba al 82 %.
La 1.6.4, abierta y en pausa, ocupaba unos 400 MB; la 1.7.0 sonando, 192 MB. El control pasó con teclas reales y 400 pasos automáticos; 29 cambios seguidos, el peor 2.2 s.
Causa probable de la pantalla negra: sin memoria, Android mató el proceso `gpu` de la 1.6.4 y dejó vivo el principal.
Con la 1.6.4 en pausa, la beta sonando y FreeTube 0.9 encima, Android mató procesos en cadena y también la beta. Reabrió sola en 3.9 s, sin pantalla negra, pero sin la canción.

**Con la 1.6.4 cerrada,** la beta sonando y FreeTube 0.9 en su inicio, dos vueltas: ningún proceso cerrado y la beta vuelve en 0.1 a 0.6 s. Falta con un video reproduciéndose.

**Corte a los 42 s, solo en la tele, corregido:** la app se presentaba como navegador de computadora; el servidor dejaba de mandar música hacia el segundo 30 y el reproductor daba error 5. Con la identidad real del navegador pasó de 60 s.
No volver a cambiarla. Además, si una canción que ya sonaba falla, `ligera.js` la retoma una vez en el mismo segundo (sin ver en acción todavía). Las pruebas deben incluir canciones completas: los cambios rápidos esconden este corte.
Memoria de la beta sola en la tele con esta corrección: 291 MB (192 MB en la primera medida, con la tele más llena).

**Cierre del 2027-01-01 (Redmi):**

- Controles, cola y playlists: 23 de 23 en celular; controles también en la versión de TV. Windows: 23 de 23 y la app de la PC ya está en 1.7.0.
- 15 minutos de canciones completas en segundo plano: 0 cortes, 0 anuncios, memoria de 329 a 266 MB.
- Canciones vetadas fuera de YouTube (error 150): son pocas (0 de 100 canciones populares de 20 artistas), pero antes se saltaban. Ahora `buscarOtra` en `ligera.js` toca otra copia con el mismo título y el mismo artista. Si no hay, la salta y avisa.
- Procesador: cerca de 41 % de un núcleo sonando. Esconder el reproductor o sus botones no lo baja (41.2 contra 42.0 %, misma canción): se descartó.
- La estable se instaló encima de la 1.6.3 del Redmi: abre, suena y conservó el modo. Ese celular no tenía playlists ni descargas; el código que las guarda no cambió.

**Pendiente:**

- [ ] Tele: la 1.7.0 estable (`app.simplymusic.tv`) no está instalada ahí; sigue la beta. Falta canciones completas unos 9 minutos, con FreeTube y un video a la mitad.
- [ ] Modo YT en Android: entrar con la cuenta. Google puede rechazar este tipo de navegador.
- [x] Commit, etiqueta y publicación en GitHub (2027-01-01)

**También falta:** iniciar sesión en Modo YT (la página de Google abre bien; falta entrar con una cuenta, porque Google puede rechazar este tipo de navegador), el S23, transmitir por Cast,
anuncios en uso largo y varias horas seguidas. Al cambiar de motor, el Modo YT pide iniciar sesión otra vez; las playlists de la app y las descargas no se tocan.
El `.beta` y el nombre "SimplyMusic Beta" ya se quitaron: la 1.7.0 actualiza encima de la 1.6.3, con la misma firma.

## Versión 1.6.4 (2026-12-30): controles y fluidez, en beta

En la rama `experimental`, **sin aprobar, sin commit y sin publicar**. Nació de un aviso real: tras un buen rato, la app se trababa, Anterior no hacía caso y no dejaba poner una canción encima de otra.

Causas, medidas con la 1.6.3 en un Redmi Note 7 Pro:

- Al tocar otra canción, la página conservaba la posición de la cola anterior, y el primer Anterior no hacía nada. Además, borraba la cola: no había a dónde volver.
- La respuesta de "lo que sigue" de la canción anterior caía sobre la nueva: tardaba unos 3 s en sonar y podía dejar la cola vacía.
- Cada toque congelaba el celular 1.2 a 1.4 s, mientras la página dibujaba 50 renglones de una cola que nunca se ve.

Cambios:

- `pagina.js`: cancela lo pendiente al tocar otra canción, y los renglones de la cola oficial existen pero vacíos. Tienen que **heredar de la clase original**: con un elemento cualquiera, la página dejaba de avanzar dentro de las playlists.
- `interfaz.js`: la barra cambia al instante; si la página ignora un toque, se repite a los 6 s y después avisa. Anterior vuelve a lo que sonaba antes; pasados 4 s, reinicia la canción. Siguiente, Anterior y la cola usan directamente el almacén de la página. La notificación y los audífonos hacen lo mismo que la barra.
- `Motor.java`: si Android cierra el motor con música, la app sigue con la misma canción, como máximo una vez por minuto.

Pruebas de esta versión:

- Redmi: controles, botones de la notificación, playlists, toques ignorados y recuperación tras una caída provocada del motor. Congelón máximo, unos 0.2 s.
- Windows: controles, cola, playlists, música descargada mezclada con la de línea, e internet lento.
- Prueba larga: en el Redmi, 12 minutos con la 1.6.4 y 4 con la 1.6.3, con el mismo guion. 1.6.4: 84 toques, 0 lentos; Anterior bien 28 de 28; 0 congelones de más de 0.4 s. 1.6.3: 24 toques, 8 lentos; Anterior mal 8 de 8; 48 congelones, 59 s en total. La memoria no creció sin parar en ninguna.
- Sin probar: TV (solo compila), Modo YT con cuenta, descargas reales en Android, horas seguidas de uso y el celular donde apareció la falla.

Al aprobar: quitar `applicationIdSuffix` y el nombre "SimplyMusic Beta", compilar todo y publicar.

## Pendiente

- [x] 1.6.3 y 1.6.2: el autor las aprobó en su S23 y en su PC (icono, espacio en el buscador)
- [ ] 1.6.2: escribir con espacios en una tele real

- [x] 1.6: colores y temas confirmados por el autor
- [x] 1.6.1: widget de una fila en el S23
- [ ] 1.6: Chromecast real, con la pantalla apagada y al cortar el Wi-Fi
- [ ] 1.6: Android TV real: inicio de sesión, teclado, control y memoria

- [ ] 1.5: probar cada cambio en la cuenta real con una playlist de prueba (crear, agregar, quitar, cambiar nombre, eliminar y Me gusta)
- [ ] 1.5: confirmar en el S23 el cambio de modo, dejar presionada una canción, compartir, exportar e importar
- [x] Iniciar sesión en PC
- [x] Sus playlists aparecen en la interfaz nueva
- [x] "Me gusta" está vacío de verdad (confirmado por el autor)
- [x] El autor descargó una playlist suya (27 de 28) y vio aparecer una canción nueva al abrir
- [x] Nombre e icono propios (`pc/icono.py` genera el `.ico`)
- [ ] Usarlo unos días con música real antes de agregar funciones
- [x] Android probado por el autor en su S23: abre, suena con la pantalla apagada y descarga playlists
- [ ] Android sin confirmar: controles en la pantalla de bloqueo, modo avión y llamadas durante la música
- [ ] Android 1.3: confirmar en el S23 que la música se detiene al quitar la notificación y al cerrar la app
- [x] Descargador para usar sin internet

## Android (`movil/`)

- **Misma interfaz:** `pagina.js` e `interfaz.js` se copian de `pc/` al compilar. El modo celular se activa con `window.__movil`.
- Desde la 1.7, WebView del sistema con una página propia; hasta la 1.6.4, GeckoView 162 con una extensión.
- `Motor.java` (página, controles, foco de audio), `Fondo.java` (servicio y notificación), `Pantalla.java`,
  `Descargas.java` (igual que `Descargas.cs`, con youtubedl-android) y `ServidorLocal.java` (sirve la música en 127.0.0.1 con clave).
- La música queda en `Música/SimplyMusic`, sin carátula dentro del archivo porque no se incluyó FFmpeg. Lo quitado se borra; no hay Papelera.
- Se arma con `movil/armar.ps1`. Usa `JAVA_HOME`, `ANDROID_HOME` y Gradle; en la PC del autor las busca solas en `Tools` de su carpeta de usuario.
- **`movil/firma/` no se comparte ni se pierde:** sin esa llave no se puede actualizar la app ya instalada.
- Solo celulares de 64 bits con Android 8 o más nuevo.
- Probado sin celular: interfaz y extensión en Firefox 162 a 360 px, y el código de descargas y servidor en la PC con piezas simuladas.
- **Falla corregida en 1.2:** al quitar la notificación, la música descargada volvía a sonar. Android manda "detener" y nuestro control de pausa
  alternaba. Ahora tocar y pausar son órdenes separadas, y `Motor.detener()` se usa al quitar la notificación o cerrar la app. Las descargas siguen.
- Para ver errores sin cable: depuración inalámbrica (`adb pair`).

## Pruebas (2026-12-25, silenciadas y sin cuenta)

- Seis minutos, 21 canciones: sin anuncios ni errores; carga máxima entre canciones, unos 2 s.
- Memoria total estable: 308 a 325 MB. En una prueba corta anterior, el recorte ahorró entre 15 y 50 MB.
- Comparación en paralelo: sin ajustes salió un anuncio de unos 33 s; con ajustes, ninguno.
- Funcionan: pausa, avance, volumen, siguiente, cambio automático, búsqueda, playlists y cola.
- Sin probar: botón Anterior, sesión iniciada, uso de horas y audio audible.

### Versión 1 (interfaz propia)

- Pasaron: búsqueda, cola, anterior, minimizada, playlist de 808 canciones, falla simulada y bloqueo de cambios.
- Memoria: 333 MB en una prueba corta. "Mis playlists" se probó con datos públicos, no con la cuenta.
- Para probar: `SimplyMusic.exe --prueba <salida> <guion.js>` (silenciado y con perfil aparte).

### Descargas y sin internet (sin cuenta, silenciado)

- Pasaron: descarga, canción inexistente, registro, tocar desde Local, avance, aviso de cambios, sincronizar con una
  quitada y una nueva, arranque sin red (con y sin caché), perder la red con música local, recuperarla y detener una descarga.
- En línea y Local no suenan a la vez. Me gusta y editar playlist siguen bloqueados (403).
- Sin probar: playlist larga completa, aviso con la cuenta real, cambiar carpeta y teclas multimedia.
- `--sin-internet` junto con `--prueba` corta la red.

## 1.7.1 (2027-01-01): publicada
El autor reportó en su S23 dos fallos nuevos de la 1.7.0, los dos por el cambio a WebView:
- **Controles trabados al cerrar la ventana.** Sin ventana, WebView pausa el video y deja de mandar cuadros; el reproductor se quedaba "cargando" para siempre. Ahora `Motor.detener` corta los controles sin esperar a la página, `sinVentana` le da a la página una ventana propia que no se ve, e `insertado.js` suple los cuadros que falten.
- **Pedía iniciar sesión.** WebView escribe las cookies cada 30 s; si Android mataba la app antes, se perdían (comprobado con una cookie de prueba). `guardarSesion` las escribe al salir, al cerrar y al cambiar de página. Además `ligera.js` ya no reutiliza una configuración "sin sesión" cuando sí hay sesión.
- Probado en el Redmi: cerrar sonando, cerrar cargando, 3 ciclos de abrir y cerrar, reproducir, pausar y seguir sin ventana, 50 s en segundo plano con 2 cambios de canción.
- La versión de TV se probó en el Redmi: abre, toca, y cerrar y reproducir sin ventana funcionan.
- [ ] Falta en el S23: con la cuenta real (la sesión) y con los controles de Samsung.

## 1.7.2 (2027-01-01): icono nuevo, publicada
- El autor confirmó que la 1.7.1 va bien en su S23. Pidió cambiar el icono porque la corchea se parecía al símbolo de TikTok.
- **Logo:** un cassette de frente que ocupa todo el cuadro (C1 de `logo/cassette2.png`; las primeras propuestas están en `logo/cassette.png`). Se conservan los siete colores. Lo genera `pc/icono.py`.
- En notificaciones, widgets y portada va una versión de una sola tinta; a 32 puntos o menos pierde los detalles.
- Windows: los `.ico` se llaman ahora `*-cassette.ico`, para que no muestre el dibujo viejo que recuerda por su ruta.
- Visto en el Redmi: icono, notificación, portada y menú. En el Redmi solo queda la app 1.7.2.
- [ ] Falta que el autor lo vea en su S23.
