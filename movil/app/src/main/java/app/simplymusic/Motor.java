package app.simplymusic;

import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.media.*;
import android.media.session.PlaybackState;
import android.net.Uri;
import android.os.*;
import android.util.Log;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.nio.file.*;
import java.util.*;
import org.json.*;
import org.mozilla.geckoview.*;

/** Vive mientras haya música: aquí están la página, la extensión, las descargas y los controles del sistema. */
public class Motor extends Application implements Descargas.Avisar {
    static final String INICIO = "https://music.youtube.com/", CANAL = "musica", CERRAR = "app.simplymusic.CERRAR"; static final boolean TV = BuildConfig.FLAVOR.equals("tv");
    static Motor yo;
    final Handler hilo = new Handler(Looper.getMainLooper());
    GeckoSession sesion; Pantalla pantalla; Descargas descargas; private ServidorLocal servidor; private GeckoRuntime runtime; private WebExtension extension; private WebExtension.Port puerto;
    boolean puedeVolver, enNuestra, sonando, descargando, oscuro, cerrado; String textoDescarga = "", titulo = "", artista = ""; Bitmap caratula; String idActual = ""; private String pedida, fotoCast = ""; private Transmitir transmitir;
    android.media.session.MediaSession controles; private org.mozilla.geckoview.MediaSession pagina;
    private double dura, seg; private long segCuando; private boolean pausadoPorOtro; private int vueltaFoto;
    private AudioManager audio; private AudioFocusRequest foco; private PowerManager.WakeLock despierto;

    @Override public void onCreate() {
        super.onCreate();
        if (!getPackageName().equals(proceso())) return; // los procesos internos de GeckoView no arrancan nada de esto
        yo = this; oscuro = (getResources().getConfiguration().uiMode & 0x30) == 0x20;
        NotificationChannel c = new NotificationChannel(CANAL, "Música y descargas", NotificationManager.IMPORTANCE_LOW); getSystemService(NotificationManager.class).createNotificationChannel(c);
        audio = getSystemService(AudioManager.class);
        despierto = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SimplyMusic:musica"); despierto.setReferenceCounted(false);
        registerReceiver(new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { if (pagina != null && sonando && !enCast()) pagina.pause(); } }, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)); // se desconectaron los audífonos
        BroadcastReceiver cerrar = new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { detener(); } }; IntentFilter cual = new IntentFilter(CERRAR);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(cerrar, cual, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(cerrar, cual);
        controles = new android.media.session.MediaSession(this, "SimplyMusic"); transmitir = new Transmitir(this);
        controles.setCallback(new android.media.session.MediaSession.Callback() {
            @Override public void onPlay() { orden("tocar"); } @Override public void onPause() { orden("pausa"); } @Override public void onStop() { detener(); } // al quitar la notificación
            @Override public void onSkipToNext() { orden("sig"); } @Override public void onSkipToPrevious() { orden("ant"); }
            @Override public void onSeekTo(long ms) { if (!transmitir.irA(ms / 1000.0) && pagina != null) pagina.seekTo(ms / 1000.0, false); }
        }, hilo);
    }

    private String proceso() {
        if (Build.VERSION.SDK_INT >= 28) return getProcessName();
        int yo = android.os.Process.myPid(); for (ActivityManager.RunningAppProcessInfo p : getSystemService(ActivityManager.class).getRunningAppProcesses()) if (p.pid == yo) return p.processName; return "";
    }

    /** Se llama al abrir la pantalla; solo la primera vez hace algo. */
    void arrancar() {
        if (sesion != null) return;
        descargas = new Descargas(this, this);
        try { servidor = new ServidorLocal(this, descargas); descargas.base = servidor.base(); } catch (IOException e) { Log.e("SimplyMusic", "servidor", e); }
        runtime = GeckoRuntime.create(this, new GeckoRuntimeSettings.Builder().aboutConfigEnabled(false).preferredColorScheme(GeckoRuntimeSettings.COLOR_SCHEME_SYSTEM).build());
        sesion = nuevaSesion();
        runtime.getWebExtensionController().ensureBuiltIn("resource://android/assets/ext/", "simplymusic@app").accept(ext -> { extension = ext; conectar(sesion); sesion.loadUri(inicio(false)); },
            e -> { Log.e("SimplyMusic", "extensión", e); if (pantalla != null) pantalla.fallo("No pude preparar la app: " + (e == null ? "" : e.getMessage())); });
    }

    // --- Modos: "yt", "simply" o vacío si todavía no se elige. Cada uno tiene su propio espacio en el navegador:
    // el de Simply nunca ve la sesión de Google, y la de YT se queda guardada en el suyo.
    private String modo() { return getSharedPreferences("ajustes", 0).getString("modo", ""); }
    private String inicio(boolean entrar) { return INICIO + "#smmodo=" + modo() + "&smtema=" + tema() + "&smcolor=" + color() + (pedida == null ? "" : "&smtocar=" + pedida) + (entrar ? "&smentrar=1" : ""); }
    private void cambiarModo(String nuevo, boolean cerrar) {
        if (!nuevo.equals("yt") && !nuevo.equals("simply")) return;
        Runnable sigue = () -> {
            getSharedPreferences("ajustes", 0).edit().putString("modo", nuevo).commit();
            transmitir.detener(); GeckoSession antes = sesion; antes.setMediaSessionDelegate(null); if (pagina != null) pagina.pause(); if (foco != null) audio.abandonAudioFocusRequest(foco);
            pagina = null; puerto = null; sonando = false; puedeVolver = false; pausadoPorOtro = false; titulo = ""; artista = ""; caratula = null; vueltaFoto++; dura = 0; seg = 0;
            sesion = nuevaSesion(); conectar(sesion); if (pantalla != null) pantalla.ponerSesion(); antes.close(); sesion.loadUri(inicio(nuevo.equals("yt"))); cambio();
        };
        if (cerrar) borrarSesion(sigue); else sigue.run();
    }
    private void borrarSesion(Runnable sigue) { runtime.getStorageController().clearData(StorageController.ClearFlags.COOKIES | StorageController.ClearFlags.AUTH_SESSIONS).accept(v -> sigue.run(), e -> mensaje("No pude cerrar la sesión. Inténtalo otra vez.")); }

    private void conectar(GeckoSession s) {
        s.getWebExtensionController().setMessageDelegate(extension, new WebExtension.MessageDelegate() {
            @Override public void onConnect(WebExtension.Port p) {
                if (s != sesion || !nuestra(p.sender.url)) { p.disconnect(); return; }
                puerto = p; p.setDelegate(new WebExtension.PortDelegate() {
                    @Override public void onPortMessage(Object m, WebExtension.Port q) { if (q == puerto && m instanceof JSONObject) try { accion((JSONObject) m); } catch (JSONException e) { Log.w("SimplyMusic", "mensaje", e); } }
                    @Override public void onDisconnect(WebExtension.Port q) { if (puerto == q) puerto = null; }
                });
                try { p.postMessage(new JSONObject().put("tipo", "modo").put("modo", modo())); } catch (JSONException e) { /* no pasa con texto */ } // la extensión decide con esto qué deja pasar
            }
        }, "simplymusic");
    }

    private GeckoSession nuevaSesion() {
        // Se presenta como Firefox de escritorio: así la página es la misma que ya funciona en la PC.
        GeckoSession sesion = new GeckoSession(new GeckoSessionSettings.Builder().contextId(modo().equals("simply") ? "simply" : null).userAgentMode(GeckoSessionSettings.USER_AGENT_MODE_DESKTOP).viewportMode(GeckoSessionSettings.VIEWPORT_MODE_MOBILE).build());
        sesion.setNavigationDelegate(new GeckoSession.NavigationDelegate() {
            @Override public void onCanGoBack(GeckoSession s, boolean si) { puedeVolver = si; }
            @Override public void onLocationChange(GeckoSession s, String url, List<GeckoSession.PermissionDelegate.ContentPermission> p, Boolean gesto) { enNuestra = nuestra(url); }
            @Override public GeckoResult<GeckoSession> onNewSession(GeckoSession s, String url) { afuera(url); return null; }
            @Override public GeckoResult<String> onLoadError(GeckoSession s, String url, WebRequestError e) {
                Log.w("SimplyMusic", "no cargó " + e.category + "/" + e.code); if (s == Motor.this.sesion && url != null && url.startsWith(INICIO)) hilo.post(() -> irLocal()); return null;
            }
        });
        sesion.setPermissionDelegate(new GeckoSession.PermissionDelegate() {
            @Override public GeckoResult<Integer> onContentPermissionRequest(GeckoSession s, ContentPermission p) {
                boolean si = p.permission == PERMISSION_AUTOPLAY_AUDIBLE || p.permission == PERMISSION_AUTOPLAY_INAUDIBLE || p.permission == PERMISSION_PERSISTENT_STORAGE || p.permission == PERMISSION_MEDIA_KEY_SYSTEM_ACCESS || p.permission == PERMISSION_STORAGE_ACCESS
                    || (p.permission == PERMISSION_LOCAL_DEVICE_ACCESS && p.uri != null && nuestra(p.uri + "/")); // la música descargada se sirve desde el propio teléfono
                return GeckoResult.fromValue(si ? ContentPermission.VALUE_ALLOW : ContentPermission.VALUE_DENY);
            }
        });
        sesion.setPromptDelegate(new GeckoSession.PromptDelegate() {
            @Override public GeckoResult<PromptResponse> onBeforeUnloadPrompt(GeckoSession s, BeforeUnloadPrompt p) { return GeckoResult.fromValue(p.confirm(AllowOrDeny.ALLOW)); }
        });
        sesion.setContentDelegate(new GeckoSession.ContentDelegate() {
            @Override public void onCrash(GeckoSession s) { if (s == Motor.this.sesion) revivir(); } @Override public void onKill(GeckoSession s) { if (s == Motor.this.sesion) revivir(); }
        });
        sesion.setMediaSessionDelegate(new Sonido());
        sesion.open(runtime); sesion.setPriorityHint(GeckoSession.PRIORITY_HIGH);
        return sesion;
    }

    private void revivir() { sonando = false; puerto = null; pagina = null; sesion.open(runtime); sesion.setPriorityHint(GeckoSession.PRIORITY_HIGH); sesion.loadUri(inicio(false)); cambio(); }
    private boolean nuestra(String url) { return url != null && (url.startsWith(INICIO) || (servidor != null && url.startsWith(servidor.base()))); }
    private String tema() { return getSharedPreferences("ajustes", 0).getString("tema", "sistema"); }
    private String color() { return getSharedPreferences("ajustes", 0).getString("color", "neutro"); }
    private void irLocal() { if (servidor != null) sesion.loadUri(servidor.base() + "local.html?tema=" + tema() + "&modo=" + modo() + "&color=" + color() + (pedida == null ? "" : "&tocar=" + pedida)); }
    private void afuera(String url) { if (url != null && url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { /* sin navegador */ } }

    private void accion(JSONObject d) throws JSONException {
        if (d.has("oscuro")) { oscuro = d.getBoolean("oscuro"); guardarColores(d.optJSONObject("colores")); if (pantalla != null) pantalla.colores(); Widget.poner(this); }
        if (d.has("titulo") && d.has("id") && !d.has("accion")) { idActual = d.getString("id"); Widget.poner(this); }
        switch (d.optString("accion")) {
            case "registro": enviar(new JSONObject().put("tipo", "tema").put("tema", tema()).put("color", color()).put("icono", icono())); descargas.revisar(); biblioteca(); transmitir.repetir(); break;
            case "cast": transmitir.accion(d); break;
            case "teclado": if (pantalla != null) pantalla.teclado(); break;
            case "letra": { File f = archivoLetra(d.getString("id")); Object t = JSONObject.NULL; if (f.exists()) try { t = new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8); } catch (IOException e) { /* se busca otra vez */ } enviar(new JSONObject().put("tipo", "letra").put("id", d.getString("id")).put("texto", t)); break; }
            case "guardarLetra": try { File f = archivoLetra(d.getString("id")); f.getParentFile().mkdirs(); Files.write(f.toPath(), d.getString("texto").getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { Log.w("SimplyMusic", "letra", e); } break;
            case "guardarBiblioteca": guardarBiblioteca(d.getString("texto")); break;
            case "exportar": if (pantalla != null) pantalla.exportar(d.getString("nombre"), d.getString("texto")); break;
            case "importar": if (pantalla != null) pantalla.importar(); break;
            case "cerrarSesion": borrarSesion(() -> sesion.loadUri(inicio(false))); break;
            case "modo": { String nuevo = d.getString("modo"); boolean cerrar = d.optBoolean("cerrar"); hilo.post(() -> cambiarModo(nuevo, cerrar)); break; }
            case "compartir": if (pantalla != null) pantalla.compartir(d.getString("url"), d.optString("titulo")); break;
            case "bajar": if (pantalla != null) pantalla.permisoMusica(); descargas.bajar(d.getJSONArray("canciones")); break;
            case "sincronizar": if (pantalla != null) pantalla.permisoMusica(); descargas.sincronizar(d.getJSONArray("playlists")); break;
            case "soltar": descargas.soltar(d.getString("id")); break;
            case "eliminar": descargas.eliminar(d.getString("id")); break;
            case "cancelar": descargas.cancelar(); break;
            case "tema": getSharedPreferences("ajustes", 0).edit().putString("tema", d.getString("tema")).putString("color", d.optString("color", "neutro")).apply(); break;
            case "icono": { String i = d.getString("icono"); if (!TV && ICONOS.contains(i)) getSharedPreferences("ajustes", 0).edit().putString("icono", i).apply(); break; }
            case "sinRed": irLocal(); break;
            case "reintentar": sesion.loadUri(inicio(false)); break;
            case "salir": if (pantalla != null) pantalla.moveTaskToBack(true); break;
            case "abrirCarpeta": if (pantalla != null) pantalla.abrirCarpeta(); break;
        }
    }

    // --- Icono de la app. Cada uno es un alias del manifiesto y solo queda uno activo. Se cambia al salir, porque Android puede cerrar la pantalla al hacerlo.
    private static final List<String> ICONOS = List.of("principal", "azul", "verde", "morado", "naranja", "rojo", "negro"); private long iconoCuando = -60000;
    private String icono() { return getSharedPreferences("ajustes", 0).getString("icono", "principal"); }
    /** Android avisa del cambio hasta 10 s después. Si por eso cierra la pantalla, la música sigue. */
    boolean cambiandoIcono() { return SystemClock.elapsedRealtime() - iconoCuando < 15000; }
    void aplicarIcono() {
        if (TV) return; PackageManager p = getPackageManager(); String elegido = icono(); ComponentName nuevo = null; List<ComponentName> viejos = new ArrayList<>();
        for (String i : ICONOS) {
            ComponentName c = new ComponentName(this, "app.simplymusic." + (i.equals("principal") ? "Pantalla" : "Icono" + Character.toUpperCase(i.charAt(0)) + i.substring(1))); int e = p.getComponentEnabledSetting(c);
            boolean activo = e == PackageManager.COMPONENT_ENABLED_STATE_ENABLED || (e == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && i.equals("principal"));
            if (i.equals(elegido)) { if (!activo) nuevo = c; } else if (activo) viejos.add(c);
        }
        if (nuevo == null && viejos.isEmpty()) return; iconoCuando = SystemClock.elapsedRealtime();
        try { // primero se activa el nuevo: nunca debe quedar la app sin icono
            if (nuevo != null) p.setComponentEnabledSetting(nuevo, PackageManager.COMPONENT_ENABLED_STATE_ENABLED, PackageManager.DONT_KILL_APP);
            for (ComponentName c : viejos) p.setComponentEnabledSetting(c, PackageManager.COMPONENT_ENABLED_STATE_DISABLED, PackageManager.DONT_KILL_APP);
        } catch (RuntimeException e) { Log.w("SimplyMusic", "icono", e); }
    }

    // Letras de canciones descargadas, para verlas sin internet.
    private File archivoLetra(String id) { if (!id.matches("[A-Za-z0-9_-]{11}")) throw new IllegalArgumentException("canción no válida"); return new File(new File(getFilesDir(), "letras"), id + ".json"); }

    // --- Colores de la interfaz, para la ventana y el widget: fondo, panel, texto, suave, acento y sobre.
    private static final String[] TONOS = { "fondo", "panel", "texto", "suave", "acento", "sobre" };
    private void guardarColores(JSONObject c) { if (c == null) return; StringBuilder b = new StringBuilder(); for (String k : TONOS) b.append(c.optString(k)).append(' '); getSharedPreferences("ajustes", 0).edit().putString("colores", b.toString().trim()).apply(); }
    String colores() { return getSharedPreferences("ajustes", 0).getString("colores", ""); }
    int[] coloresHoy() { return leerColores(this); }
    static int[] leerColores(Context c) {
        String[] p = c.getSharedPreferences("ajustes", 0).getString("colores", "").split(" "); boolean noche = (c.getResources().getConfiguration().uiMode & 0x30) == 0x20; int[] r = new int[6];
        try { for (int i = 0; i < 6; i++) r[i] = android.graphics.Color.parseColor(p[i]); return r; } catch (RuntimeException e) { return noche ? new int[] { 0xFF000000, 0xFF121212, 0xFFF2F2F2, 0xFFA6A6A6, 0xFFFFFFFF, 0xFF000000 } : new int[] { 0xFFFFFFFF, 0xFFF3F3F3, 0xFF111111, 0xFF5C5C5C, 0xFF111111, 0xFFFFFFFF }; }
    }

    // --- Chromecast: mientras se transmite, los controles del sistema muestran lo que suena en el aparato.
    private boolean enCast() { return transmitir.activo(); }
    void desdeCast(String t, String a, File foto, boolean suena, double s, double d) {
        String k = String.valueOf(foto); if (!k.equals(fotoCast) || !t.equals(titulo)) { fotoCast = k; vueltaFoto++; caratula = foto != null && foto.isFile() ? android.graphics.BitmapFactory.decodeFile(foto.getPath()) : null; }
        titulo = t; artista = a; sonando = suena; seg = s; dura = d; segCuando = SystemClock.elapsedRealtime(); cerrado = false; cambio();
    }
    void finCast() { fotoCast = ""; seg = ahora(); segCuando = SystemClock.elapsedRealtime(); sonando = false; cambio(); }

    // --- Widget: ¿hay algo que obedezca? Si no, se abre la app con la última canción.
    boolean puedeSonar() { return enCast() || (pagina != null && !titulo.isEmpty()); }
    void seguir(String id) {
        if (id == null || !id.matches("[A-Za-z0-9_-]{11}")) return; if (sesion == null) { pedida = id; return; }
        try { enviar(new JSONObject().put("tipo", "seguir").put("id", id)); } catch (JSONException e) { /* no pasa con texto */ }
    }

    // --- Playlists y Me gusta de la app. Aquí solo se guarda el texto; la interfaz lo entiende.
    void mensaje(String t) { try { enviar(new JSONObject().put("tipo", "mensaje").put("texto", t)); } catch (JSONException e) { /* no pasa con texto */ } }
    private File archivoBiblioteca() { return new File(getFilesDir(), "biblioteca.json"); }
    private void biblioteca() throws JSONException {
        File f = archivoBiblioteca(); Object t = JSONObject.NULL;
        if (f.exists()) try { t = new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8); } catch (IOException e) { t = "no se pudo leer"; } // la interfaz avisa y no la sobrescribe
        enviar(new JSONObject().put("tipo", "biblioteca").put("texto", t));
    }
    private void guardarBiblioteca(String texto) {
        File f = archivoBiblioteca(), t = new File(f + ".nuevo");
        try {
            Files.write(t.toPath(), texto.getBytes(StandardCharsets.UTF_8)); if (f.exists()) Files.copy(f.toPath(), new File(f + ".anterior").toPath(), StandardCopyOption.REPLACE_EXISTING);
            Files.move(t.toPath(), f.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
        } catch (IOException e) { mensaje("No pude guardar tus playlists: " + e.getMessage()); }
    }

    // --- Avisos de las descargas (llegan de otros hilos)
    @Override public void enviar(JSONObject o) { hilo.post(() -> { if (puerto != null) try { puerto.postMessage(o); } catch (RuntimeException e) { Log.w("SimplyMusic", "puerto", e); } }); }
    @Override public void ocupado(boolean si, String texto) { hilo.post(() -> { descargando = si; textoDescarga = texto; cambio(); }); }

    void atras() {
        if (enNuestra && puerto != null) try { puerto.postMessage(new JSONObject().put("tipo", "atras")); return; } catch (JSONException | RuntimeException e) { /* sigue abajo */ }
        if (puedeVolver && !enNuestra) sesion.goBack(); else if (pantalla != null) pantalla.moveTaskToBack(true);
    }

    void orden(String o) {
        if (transmitir.orden(o)) return; if (pagina == null) return; pausadoPorOtro = false;
        switch (o) { case "tocar": pagina.play(); break; case "pausa": pagina.pause(); break; case "alternar": if (sonando) pagina.pause(); else pagina.play(); break; case "sig": pagina.nextTrack(); break; case "ant": pagina.previousTrack(); break; }
    }

    /** Se quitó la notificación o se cerró la app: la música se detiene de verdad. Las descargas siguen. */
    void detener() {
        transmitir.detener(); cerrado = true; pausadoPorOtro = false; if (pagina != null) pagina.pause();
        if (enNuestra && puerto != null) try { puerto.postMessage(new JSONObject().put("tipo", "pausar")); } catch (JSONException | RuntimeException e) { /* ya se pausó arriba */ }
        if (foco != null) audio.abandonAudioFocusRequest(foco);
        cambio();
        hilo.postDelayed(() -> { if (cerrado && sonando) { if (pagina != null) pagina.stop(); sonando = false; cambio(); } }, 1000); // por si la página no hizo caso
    }

    private class Sonido implements org.mozilla.geckoview.MediaSession.Delegate {
        @Override public void onActivated(GeckoSession s, org.mozilla.geckoview.MediaSession m) { pagina = m; }
        @Override public void onDeactivated(GeckoSession s, org.mozilla.geckoview.MediaSession m) { if (enCast()) return; sonando = false; cambio(); }
        @Override public void onPlay(GeckoSession s, org.mozilla.geckoview.MediaSession m) {
            pagina = m; pedida = null; if (enCast()) return; seg = ahora(); segCuando = SystemClock.elapsedRealtime(); sonando = true; cerrado = false; pausadoPorOtro = false; if (!pedirFoco()) m.pause(); cambio();
        }
        @Override public void onPause(GeckoSession s, org.mozilla.geckoview.MediaSession m) { if (enCast()) return; seg = ahora(); segCuando = SystemClock.elapsedRealtime(); sonando = false; cambio(); }
        @Override public void onStop(GeckoSession s, org.mozilla.geckoview.MediaSession m) { if (enCast()) return; sonando = false; cambio(); }
        @Override public void onPositionState(GeckoSession s, org.mozilla.geckoview.MediaSession m, org.mozilla.geckoview.MediaSession.PositionState p) { if (enCast()) return; boolean otra = Math.abs(dura - p.duration) > .5; dura = p.duration; seg = p.position; segCuando = SystemClock.elapsedRealtime(); if (otra) cambio(); else posicion(); }
        @Override public void onMetadata(GeckoSession s, org.mozilla.geckoview.MediaSession m, org.mozilla.geckoview.MediaSession.Metadata d) {
            pagina = m; if (enCast()) return; titulo = d.title == null ? "" : d.title; artista = d.artist == null ? "" : d.artist; caratula = null; int v = ++vueltaFoto; cambio();
            if (d.artwork != null) d.artwork.getBitmap(512).accept(b -> { if (v == vueltaFoto && b != null) { caratula = b; cambio(); } }, e -> { });
        }
    }

    boolean hayMusica() { return !titulo.isEmpty() && !cerrado; }
    private double ahora() { return sonando ? seg + (SystemClock.elapsedRealtime() - segCuando) / 1000.0 : seg; }

    private boolean pedirFoco() {
        if (foco == null) foco = new AudioFocusRequest.Builder(AudioManager.AUDIOFOCUS_GAIN).setWillPauseWhenDucked(false)
            .setAudioAttributes(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).setContentType(AudioAttributes.CONTENT_TYPE_MUSIC).build())
            .setOnAudioFocusChangeListener(c -> {
                if (pagina == null) return;
                if (c == AudioManager.AUDIOFOCUS_LOSS || c == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT) { boolean iba = sonando; pagina.pause(); pausadoPorOtro = iba && c == AudioManager.AUDIOFOCUS_LOSS_TRANSIENT; } // una llamada, por ejemplo
                else if (c == AudioManager.AUDIOFOCUS_GAIN && pausadoPorOtro) { pausadoPorOtro = false; pagina.play(); }
            }, hilo).build();
        return audio.requestAudioFocus(foco) == AudioManager.AUDIOFOCUS_REQUEST_GRANTED;
    }

    private void posicion() {
        long acciones = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO;
        controles.setPlaybackState(new PlaybackState.Builder().setActions(acciones).setState(sonando ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, (long) (seg * 1000), sonando ? 1f : 0f, segCuando == 0 ? SystemClock.elapsedRealtime() : segCuando).build());
    }

    /** Pone al día los controles del sistema y el servicio que mantiene viva la música. */
    private void cambio() {
        posicion();
        MediaMetadata.Builder m = new MediaMetadata.Builder().putString(MediaMetadata.METADATA_KEY_TITLE, titulo).putString(MediaMetadata.METADATA_KEY_ARTIST, artista);
        if (dura > 0 && !Double.isInfinite(dura)) m.putLong(MediaMetadata.METADATA_KEY_DURATION, (long) (dura * 1000)); if (caratula != null) m.putBitmap(MediaMetadata.METADATA_KEY_ALBUM_ART, caratula);
        controles.setMetadata(m.build()); controles.setActive(!titulo.isEmpty() && !cerrado);
        if (sonando || descargando) despierto.acquire(6 * 3600000L); else if (despierto.isHeld()) despierto.release();
        Fondo.poner(this); Widget.poner(this);
    }
}
