# SimplyMusic: estado y decisiones

- **Estado:** en uso en Windows y en Android (Samsung S23) desde el 2026-12-25. Código abierto bajo GPL-3.0
- **Versión estable:** 1.6.1 (etiqueta `v1.6.1-estable`), aprobada por el autor el 2026-12-26. La anterior es la 1.5 (`v1.5-estable`)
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

## Versión 1.6.3 (2026-12-28): logo nuevo

- **Logo:** corchea negra con un carrete de cassette como cabeza, sobre un cuadro de blanco a gris. Es el principal en Windows, celular y tele. El autor
  prefería el negro con plata, pero se parecía a Metrolist: quedó como opción. Todos están en `logo/iconos.png`. El anterior era la corchea hundida.
- **Icono a elegir, en la PC y el celular:** Menú, Icono de la app. Blanco (principal), glassy azul, verde, morado, naranja y rojo, y negro con plata.
- **En la PC** cambia al momento la ventana, Inicio, el escritorio y la barra de tareas. Inicio seguía con el logo viejo: Windows lo tenía guardado para el `.exe`, y ahora el acceso apunta a un `.ico` propio.
- **En el celular** se aplica al salir de la app, porque al cambiarlo Android puede cerrar la pantalla; en ese caso la música sigue. En Ajustes del teléfono sale siempre el principal.
- **Probado:** el menú en Firefox tamaño celular, que la tele no lo muestre, el cambio en la PC (ventana y accesos directos), la portada, los iconos y las firmas. **No probado:** el cambio de icono en un teléfono real ni con la app fijada en la barra de tareas.

## Pendiente

- [ ] 1.6.3: confirmar en el S23 que el icono cambia, que la música sigue al cambiarlo y qué pasa con el acceso de la pantalla de inicio
- [ ] 1.6.2: confirmar el espacio en el S23, en el buscador y al nombrar una playlist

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
- GeckoView 162 (motor de Firefox) con una extensión propia en `assets/ext`: bloquea anuncios y cambios a la cuenta.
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
