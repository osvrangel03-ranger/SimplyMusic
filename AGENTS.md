# Guía para continuar SimplyMusic

Para cualquier persona o agente de IA que retome el proyecto. Lee esto y después [PROGRESO.md](PROGRESO.md), que tiene el
estado, las decisiones y lo que falta. Las ideas para las próximas versiones están en [SIGUIENTES.md](SIGUIENTES.md); la 1.7.1 es la estable (1.7.0 en Windows). El código, los comentarios y los textos de la app están en español.

## Mapa

| Archivo | Qué hace |
| --- | --- |
| `pc/pagina.js` | Corre dentro de music.youtube.com antes que la página: portada, quita anuncios, manda órdenes al reproductor y emite `nuestro-estado` cada 500 ms |
| `pc/ligera.js` | Solo Android (1.7): toma el lugar de la página de YouTube Music. Pide los datos, lleva la cola y maneja el reproductor oficial insertado, con los mismos nombres que busca `interfaz.js` |
| `pc/insertado.js` | Solo Android: corre dentro de ese reproductor. Quita anuncios y pide la imagen más chica |
| `pc/interfaz.js` | **Toda la interfaz, de PC, celular y televisión**, en un shadow DOM. El modo celular es `MOVIL` y su diseño, `CSS_MOVIL`; el de televisión, `TV` y `CSS_TV`. Los colores están en `COLORES` y `GLASSY` |
| `pc/SimplyMusic.cs` | Ventana de Windows, filtros de red y banco de pruebas |
| `pc/Descargas.cs` | Carpeta, registro, fila de descargas y sincronización en Windows |
| `movil/app/src/main/java/app/simplymusic/Motor.java` | WebView, bloqueos de red (`atender`), mensajes y controles del sistema en Android |
| `…/Fondo.java`, `…/Pantalla.java` | Servicio con notificación, y la pantalla con sus permisos |
| `movil/app/src/celular/` | Solo celular: `Descargas.java`, `Widget.java`, `Cast.java` (protocolo de Chromecast, sin nada de Android) y `Transmitir.java` (busca aparatos y conecta Cast con la app) |
| `movil/app/src/tv/` | Solo Android TV: banner y versiones vacías de esas clases, porque la tele no descarga ni transmite |
| `…/Descargas.java` | Lo mismo que `Descargas.cs`. **Si cambias uno, cambia el otro**, salvo las carpetas por playlist, que solo existen en Windows |
| `…/ServidorLocal.java` | Sirve la música y la página sin internet en 127.0.0.1, con una clave que cambia en cada arranque |
| `movil/app/src/main/assets/ext/` | `inicio.js` (mensajes, modo y tema) y `aparato.js`, uno por versión. El resto se copia de `pc/` |
| `pc/icono.py` | Genera todos los iconos (Windows, Android y los que se eligen en el celular) y el trazo `NOTA` de `pagina.js`. Después corre `logo/banner.py`, el banner de la tele |
| `…/Ventana.java` | La pantalla que Android abre. `.Pantalla` y `.IconoAzul`, etc. son alias del manifiesto, uno por icono: **no les cambies el nombre**, el teléfono los recuerda. Para abrir la app desde el código usa `Ventana.class` |

Los `.js` de `pc/` se editan solo ahí; Gradle los copia a Android al compilar. Lo que `interfaz.js` use de la página debe existir también en `ligera.js`.

## Mensajes entre la interfaz y el programa

La interfaz manda `{accion, …}`: `registro`, `bajar`, `sincronizar`, `soltar`, `eliminar`, `cancelar`, `tema`, `sinRed`,
`reintentar`, `abrirCarpeta`, `guardarBiblioteca`, `exportar`, `importar`, `cerrarSesion`, `modo`, `compartir`, `letra` y `guardarLetra`, `cambiarCarpeta` (PC),
`salir` (Android), `icono` (PC y celular), `cast` (celular, con `que`: `buscar`, `conectar`, `cargar`, `fila`, `tocar`, `pausa`, `sig`, `ant`, `ir`, `vol`, `soltar`) y `teclado` (TV). También manda sus colores ya resueltos, para la ventana y el widget.
El programa contesta `{tipo, …}`: `registro`, `biblioteca`, `importado`, `avance`, `mensaje`, `tema` (manda el guardado por el programa y el icono), `letra`, y en Android `atras`, `pausar`, `seguir` (widget), `aparatos` y `cast`.

## Reglas que no se rompen

1. **La cuenta solo cambia en Modo YT y porque la persona tocó esa opción.** Todo pasa por `cambiarCuenta` en `interfaz.js`, de uno en uno y revisando la respuesta.
   Las listas de bloqueo y lo permitido en Modo YT están en `SimplyMusic.cs` y en `Motor.java` (`BASURA`, `CAMBIOS`, `PASAN`), y deben ser iguales. En Modo Simply se bloquea todo.
2. **Una playlist vacía o leída a medias nunca borra descargas.** Siempre se pregunta antes de sincronizar.
3. **El descargador nunca recibe la sesión**, solo identificadores de canciones. Va despacio a propósito.
4. **Nunca subas** `pc/app/datos/` (sesión de Google) ni `movil/firma/` (llave del APK).
5. La carátula grande solo se abre si se toca la barra o, en la tele, tras 30 s con música y sin usar el control. Nada de efectos que gasten recursos.
6. **"Pausar" nunca debe alternar.** El sistema puede mandarlo cuando ya está en pausa.
7. **Las playlists de la app son la única copia del usuario.** Si `biblioteca.json` no se puede leer, no se sobrescribe. Importar solo agrega.
8. **`ServidorLocal` nunca sale de 127.0.0.1.** El que ve la red es el de `Cast.java`: existe solo mientras se transmite y entrega solo las canciones de la fila y sus carátulas.
9. No copies código de otras apps sin conservar su licencia y su crédito.

## Modos

`window.__modo` vale `yt`, `simply` o vacío (falta elegir). Cada modo tiene su propio espacio en el navegador: en Windows un perfil de WebView2 y en Android un
perfil de WebView (el Modo Simply usa el perfil `simply`). Por eso la sesión de Google puede quedarse guardada sin que el Modo Simply la vea. Cambiar de modo crea un navegador nuevo; las descargas siguen.
Para probar un modo en Windows, crea `<salida>-perfil\ajustes.json` con `{"modo":"yt"}` antes de abrir la app.

## Probar en Windows

```powershell
pc\app\SimplyMusic.exe --prueba C:\temp\prueba C:\temp\guion.js
```

Corre en silencio y con un perfil aparte, sin la cuenta. El guion lleva pasos de JavaScript separados por `//---`; cada uno
deja su resultado en `prueba.log` y una foto `prueba-N.png`. Dentro del guion, `nuestro` da acceso a la interfaz
(`nuestro.verLocal()`, `nuestro.raiz`, `nuestro.audio`, `nuestro.mando`). Con `--sin-internet` se corta la red.

En Android, las versiones `.beta` se pueden revisar por cable con `chrome://inspect`. La estable no.

Para Chromecast, `Cast.java` se compila y se prueba en la PC contra un aparato simulado: solo necesita `org.json` y `ServidorLocal.entregar`.

## Versión experimental

La estable es la 1.7.1 (en Windows, 1.7.0): `pc/app` en Windows, `app.simplymusic` en el celular y `app.simplymusic.tv` en la tele. Para probar algo nuevo sin tocarla:

- **Windows:** `pc\compilar.ps1 -beta` crea `pc/beta`, con otra sesión y otra carpeta de música.
- **Celular:** en la rama `experimental`, agrega `applicationIdSuffix = '.beta'` al sabor `celular` y pon "SimplyMusic Beta" en `movil/app/src/celular/res/values/nombre.xml`.
  Quita las dos cosas cuando el autor apruebe la versión, para que actualice a la estable.

## Firmar el APK

Sin `movil/firma/`, el APK se firma con la llave de pruebas de Android. Para usar una propia, crea `movil/firma/simplymusic.jks`
con el alias `simplymusic` y `movil/firma/firma.properties` con la línea `clave=…`. Android solo actualiza una app instalada si
la firma es la misma: guarda un respaldo privado de esa carpeta. En cada versión sube `numero` y `nombre` en `movil/app/build.gradle`.

## Publicar una versión

Los descargables van en GitHub Releases, con la etiqueta `v` y el número: los dos APK y un `.zip` de Windows.
El `.zip` se arma con `pc\compilar.ps1 -out <carpeta vacía>`, **nunca desde `pc/app`**, porque ahí está `datos/` con la sesión. Lleva también `LICENSE`, `CREDITOS.md` y la licencia de WebView2.

## Si algo deja de funcionar

| Síntoma | Dónde mirar |
| --- | --- |
| Windows muestra un logo viejo | Recuerda los iconos por su ruta. Los accesos apuntan a `app\iconos\*.ico` (`PonerIcono` en `SimplyMusic.cs`). Si cambias los dibujos, cámbiales también el nombre |
| Fallan las descargas | Actualiza yt-dlp: en `pc/compilar.ps1` cambia versión y suma; en Android se actualiza solo cada semana |
| Pantallas vacías o "No pude cargar esta pantalla" | YouTube cambió sus datos: `cancion`, `ficha` y `paginas` en `interfaz.js` |
| Aparecen anuncios | `limpiar` en `pagina.js` y las listas de bloqueo |
| Una playlist de la app no sigue en orden | `tocarPropia` en `interfaz.js`: usa la cola interna de la página (`CLEAR`, `ADD_ITEMS`, `SET_INDEX`) |
| No aparece la letra sincronizada | `deLRCLIB` y `elegirLetra` en `interfaz.js`. Si LRCLIB falla, se usa la letra de YouTube Music |
| No responden Siguiente, Anterior o la cola | `siguienteYT`, `anteriorYT`, `tocarDeCola` y `posCola` en `interfaz.js`: usan la cola interna de la página (`SET_INDEX`, `SHIFT_AUTOPLAY_ITEMS`) |
| La música no avanza dentro de una playlist, o la consola repite `not a constructor` | `customElements.define` en `pagina.js`: vacía los renglones de la cola oficial, que deben heredar de su clase original |
