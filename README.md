<p align="center"><img src="pc/icono.png" width="128" alt="Icono de SimplyMusic: una corchea negra con un carrete de cassette como cabeza, sobre un cuadrado blanco"></p>
<h1 align="center">SimplyMusic</h1>

Un reproductor ligero para **Windows** y **Android** que usa la página oficial de YouTube Music como motor y le pone una
interfaz propia: minimalista, en blanco o negro, sin anuncios y con tu música descargada disponible sin internet.

*A lightweight Windows and Android player that runs the official YouTube Music web app underneath a clean interface of its
own, with offline downloads. Documentation is in Spanish.*

## Descargar

La versión estable es la **1.7.1** (en Windows, la 1.7.0, que no tenía las fallas corregidas). Las anteriores están en [Releases](https://github.com/osvrangel03-ranger/SimplyMusic/releases).

| Aparato | Archivo | Necesita |
| --- | --- | --- |
| Celular Android | [SimplyMusic-1.7.1.apk](https://github.com/osvrangel03-ranger/SimplyMusic/releases/download/v1.7.1/SimplyMusic-1.7.1.apk) | 64 bits, Android 8 o más nuevo |
| Windows | [SimplyMusic-Windows-1.7.0.zip](https://github.com/osvrangel03-ranger/SimplyMusic/releases/download/v1.7.0/SimplyMusic-Windows-1.7.0.zip) | Windows 10 u 11 de 64 bits. Para descargar música, también Node y FFmpeg |
| Android TV | [SimplyMusic-TV-1.7.1.apk](https://github.com/osvrangel03-ranger/SimplyMusic/releases/download/v1.7.1/SimplyMusic-TV-1.7.1.apk) | Android 8 o más nuevo |

## Qué hace

- Tiene dos modos, que se eligen al abrirla por primera vez y se cambian en el menú:
  - **Modo YT:** con tu cuenta de Google. Muestra tus playlists, Me gusta y biblioteca de YouTube Music, y te deja modificarlos.
  - **Modo Simply:** sin cuenta. Tus playlists, Me gusta y biblioteca se guardan solo en tu dispositivo, y se pueden exportar e importar.
- Deja presionada una canción o playlist (o usa clic derecho en la PC) para ver sus opciones: mix, fila, guardar, compartir y más.
- Explora por género y sigue la letra línea por línea, con [LRCLIB](https://lrclib.net). Si no está ahí, muestra la de YouTube Music.
- Nueve colores para el tema claro u oscuro, siete temas glassy y siete iconos para elegir en la PC y el celular.
- En Android: widget para la pantalla de inicio y Chromecast con tu música descargada. También hay una versión para Android TV, sin descargas ni Chromecast.
- **Solo cambia tu cuenta cuando tú lo pides.** En Modo Simply, esas peticiones están bloqueadas. Suscripciones y subidas lo están siempre.
- Descarga canciones y playlists a una carpeta normal, y no vuelve a bajar lo que ya está. En Windows, cada playlist tiene su propia carpeta.
- Avisa cuando una playlist cambió y pregunta antes de bajar lo nuevo o quitar lo que ya no está.
- Sin internet, el menú **Local** sigue funcionando.
- En Android la música sigue con la pantalla apagada y se controla desde la notificación.

## Cómo funciona

En Windows, la página oficial se encarga de la conexión y la reproducción. SimplyMusic la oculta, le quita los anuncios y
dibuja su interfaz encima. En Android, para gastar menos memoria, pide los datos a YouTube Music con una página propia casi
vacía, y la música la pone el reproductor oficial de YouTube, que hace sus propias comprobaciones.

| | Windows | Android |
| --- | --- | --- |
| Motor | WebView2 | WebView del sistema |
| Programa | C# (WPF) | Java |
| Página | La oficial, oculta (`pc/pagina.js`) | Una ligera propia con el reproductor oficial insertado (`pc/ligera.js`) |
| Interfaz | `pc/interfaz.js` | El mismo archivo |
| Descargas | yt-dlp | youtubedl-android (yt-dlp) |

## Compilar

**Windows.** Necesita Visual Studio con las herramientas de C# de escritorio. Para descargar música, también Node y FFmpeg en el `PATH`.

```powershell
powershell -ExecutionPolicy Bypass -File pc\compilar.ps1
```

El programa queda en `pc\app\SimplyMusic.exe`. La primera vez baja yt-dlp de su GitHub oficial y comprueba que sea auténtico.

**Android.** Necesita JDK 17 o más nuevo, Gradle 9.9.4 y el SDK de Android (plataforma 37.2 y build-tools 37.0.0), con
`JAVA_HOME` y `ANDROID_HOME` configurados.

```powershell
powershell -ExecutionPolicy Bypass -File movil\armar.ps1
```

Crea dos APK: el del celular (64 bits, Android 8 o más nuevo) y el de Android TV (32 y 64 bits, Android 8 o más nuevo). Para usar tu propia firma, lee [AGENTS.md](AGENTS.md).

## Privacidad

No hay servidores propios, estadísticas ni registro. La sesión de Google se guarda solo en tu equipo, dentro del navegador
integrado. El descargador recibe únicamente los identificadores de las canciones, nunca tu cuenta.
Para buscar la letra se manda el título y el artista a LRCLIB. Al transmitir, el aparato pide las canciones directamente a tu teléfono por tu Wi-Fi.

## Aviso

Proyecto personal y educativo, sin relación con Google, YouTube ni YouTube Music, que son marcas de sus dueños. Bloquear
anuncios y descargar contenido puede ir contra los [términos de YouTube](https://www.youtube.com/t/terms). Úsalo bajo tu
responsabilidad, respeta los derechos de autor y apoya a los artistas.

## Créditos y licencia

Las apps y bibliotecas que hicieron posible este proyecto están en [CREDITOS.md](CREDITOS.md).

SimplyMusic es software libre bajo la [GPL-3.0](LICENSE).
