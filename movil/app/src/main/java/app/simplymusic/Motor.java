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
import android.webkit.*;
import androidx.webkit.*;
import org.json.*;

/** Vive mientras haya música: aquí están la página ligera, las descargas y los controles del sistema. */
public class Motor extends Application implements Descargas.Avisar {
    static final String INICIO = "https://music.youtube.com/", CANAL = "musica", CERRAR = "app.simplymusic.CERRAR"; static final boolean TV = BuildConfig.FLAVOR.equals("tv");
    static Motor yo;
    final Handler hilo = new Handler(Looper.getMainLooper());
    WebView web; Pantalla pantalla; Descargas descargas; private ServidorLocal servidor; private JavaScriptReplyProxy puerto;
    boolean enNuestra, sonando, descargando, oscuro, cerrado; String textoDescarga = "", titulo = "", artista = ""; Bitmap caratula; String idActual = ""; private String pedida, fotoCast = ""; private Transmitir transmitir;
    android.media.session.MediaSession controles;
    private double dura, seg; private long segCuando; private boolean avanza; private int vueltaFoto; private String fotoActual = ""; private final java.util.concurrent.ExecutorService fotos = java.util.concurrent.Executors.newSingleThreadExecutor();
    private PowerManager.WakeLock despierto;

    @Override public void onCreate() {
        super.onCreate();
        if (!getPackageName().equals(proceso())) return;
        yo = this; oscuro = (getResources().getConfiguration().uiMode & 0x30) == 0x20;
        NotificationChannel c = new NotificationChannel(CANAL, "Música y descargas", NotificationManager.IMPORTANCE_LOW); getSystemService(NotificationManager.class).createNotificationChannel(c);
        despierto = getSystemService(PowerManager.class).newWakeLock(PowerManager.PARTIAL_WAKE_LOCK, "SimplyMusic:musica"); despierto.setReferenceCounted(false);
        registerReceiver(new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { if (sonando && !enCast()) orden("pausa"); } }, new IntentFilter(AudioManager.ACTION_AUDIO_BECOMING_NOISY)); // se desconectaron los audífonos
        BroadcastReceiver cerrar = new BroadcastReceiver() { @Override public void onReceive(Context x, Intent i) { detener(); } }; IntentFilter cual = new IntentFilter(CERRAR);
        if (Build.VERSION.SDK_INT >= 33) registerReceiver(cerrar, cual, Context.RECEIVER_NOT_EXPORTED); else registerReceiver(cerrar, cual);
        controles = new android.media.session.MediaSession(this, "SimplyMusic"); transmitir = new Transmitir(this);
        controles.setCallback(new android.media.session.MediaSession.Callback() {
            @Override public void onPlay() { orden("tocar"); } @Override public void onPause() { orden("pausa"); } @Override public void onStop() { detener(); } // al quitar la notificación
            @Override public void onSkipToNext() { orden("sig"); } @Override public void onSkipToPrevious() { orden("ant"); }
            @Override public void onSeekTo(long ms) { if (!transmitir.irA(ms / 1000.0)) mandar("irA", "seg", ms / 1000.0); }
        }, hilo);
    }

    private String proceso() {
        if (Build.VERSION.SDK_INT >= 28) return getProcessName();
        int yo = android.os.Process.myPid(); for (ActivityManager.RunningAppProcessInfo p : getSystemService(ActivityManager.class).getRunningAppProcesses()) if (p.pid == yo) return p.processName; return "";
    }

    /** Se llama al abrir la pantalla; solo la primera vez hace algo. */
    void arrancar() {
        if (web != null) return;
        descargas = new Descargas(this, this);
        try { servidor = new ServidorLocal(this, descargas); descargas.base = servidor.base(); } catch (IOException e) { Log.e("SimplyMusic", "servidor", e); }
        try { web = nuevaWeb(); } catch (RuntimeException e) { Log.e("SimplyMusic", "navegador", e); if (pantalla != null) pantalla.fallo("A este aparato le falta “Android System WebView”, o está apagado. Actívalo o actualízalo en Play Store y abre la app otra vez."); return; }
        web.loadUrl(inicio(false));
    }

    // --- Modos: "yt", "simply" o vacío si todavía no se elige. Cada uno tiene su propio espacio en el navegador:
    // el de Simply nunca ve la sesión de Google, y la de YT se queda guardada en el suyo.
    private String modo() { return getSharedPreferences("ajustes", 0).getString("modo", ""); }
    private String inicio(boolean entrar) { return INICIO + "#smmodo=" + modo() + "&smtema=" + tema() + "&smcolor=" + color() + (pedida == null ? "" : "&smtocar=" + pedida) + (entrar ? "&smentrar=1" : ""); }
    private void cambiarModo(String nuevo, boolean cerrar) {
        if (!nuevo.equals("yt") && !nuevo.equals("simply")) return;
        Runnable sigue = () -> {
            getSharedPreferences("ajustes", 0).edit().putString("modo", nuevo).commit();
            transmitir.detener(); olvidarMusica(); cambiarWeb(); web.loadUrl(inicio(nuevo.equals("yt"))); cambio();
        };
        if (cerrar) borrarSesion(sigue); else sigue.run();
    }
    private void olvidarMusica() { puerto = null; sonando = false; avanza = false; titulo = ""; artista = ""; caratula = null; fotoActual = ""; vueltaFoto++; dura = 0; seg = 0; }
    private void cambiarWeb() { WebView antes = web; web = nuevaWeb(); if (antes.getParent() != null && pantalla == null) ((android.view.ViewGroup) antes.getParent()).removeView(antes); if (pantalla != null) pantalla.ponerWeb(); else { conVentana(); sinVentana(); } antes.destroy(); }
    private void borrarSesion(Runnable sigue) { CookieManager c = galletas(); c.removeAllCookies(si -> { c.flush(); hilo.post(sigue); }); }
    private CookieManager galletas() { return perfiles() && web != null ? WebViewCompat.getProfile(web).getCookieManager() : CookieManager.getInstance(); }
    private static boolean perfiles() { return WebViewFeature.isFeatureSupported(WebViewFeature.MULTI_PROFILE); }

    // --- La página: un documento casi vacío en la dirección de YouTube Music, con nuestra interfaz. Nunca se abre la aplicación oficial, que ocupaba más del doble de memoria.
    private static final String[] PIEZAS = { "aparato.js", "inicio.js", "pagina.js", "ligera.js", "interfaz.js" };
    private static final String BASURA = ".*(doubleclick\\.net|googlesyndication\\.com|googleadservices\\.com|google-analytics\\.com|googletagmanager\\.com)/.*|https://[^/]*youtube\\.com/(pagead/|api/stats/ads).*";
    // Lo que cambiaría la cuenta. Solo pasa en Modo YT, y nunca suscripciones ni subidas.
    private static final String CAMBIOS = "https://([^/]*youtube\\.com/youtubei/v1/(like/|browse/edit_playlist|playlist/|subscription/|feedback|music/delete)|upload\\.youtube\\.com/).*", PASAN = "https://music\\.youtube\\.com/youtubei/v1/(like/|browse/edit_playlist|playlist/|feedback).*";
    private WebResourceResponse respuesta(int codigo, String tipo, InputStream i) { return new WebResourceResponse(tipo, "utf-8", codigo, codigo == 200 ? "OK" : "Bloqueado", Map.of("Cache-Control", "no-store"), i); }
    private WebResourceResponse nada(int codigo) { return respuesta(codigo, "text/plain", new ByteArrayInputStream(new byte[0])); }
    private volatile String modoHoy = "";
    private WebResourceResponse atender(WebResourceRequest r) {
        String u = r.getUrl().toString();
        if (nuestra(u)) {
            String p = r.getUrl().getPath(); int k = p == null ? -1 : p.indexOf("/__sm/");
            if (k >= 0) try { String n = p.substring(k + 6); return Arrays.asList(PIEZAS).contains(n) ? respuesta(200, "text/javascript", getAssets().open("ext/" + n)) : nada(404); } catch (IOException e) { return nada(404); }
            if (r.isForMainFrame()) {
                StringBuilder b = new StringBuilder("<!DOCTYPE html><html lang=\"es\"><head><meta charset=\"utf-8\"><meta name=\"viewport\" content=\"width=device-width,initial-scale=1\"><title>SimplyMusic</title>");
                String base = u.startsWith(INICIO) ? "/__sm/" : servidor.base() + "__sm/"; for (String n : PIEZAS) b.append("<script src=\"").append(base).append(n).append("\"></script>");
                return respuesta(200, "text/html", new ByteArrayInputStream(b.append("</head><body></body></html>").toString().getBytes(StandardCharsets.UTF_8)));
            }
        }
        if (u.matches(BASURA)) return nada(403);
        if (u.matches(CAMBIOS) && !(modoHoy.equals("yt") && u.matches(PASAN))) return nada(403);
        return null;
    }
    private String leer(String n) { try (InputStream i = getAssets().open("ext/" + n)) { ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[16384]; int k; while ((k = i.read(t)) > 0) b.write(t, 0, k); return b.toString("UTF-8"); } catch (IOException e) { return ""; } }

    /** WebView pausa lo que suena cuando la ventana deja de verse. Aquí la música tiene que seguir, así que no se entera. */
    private static class Pagina extends WebView {
        Pagina(Context c) { super(c); }
        @Override protected void onWindowVisibilityChanged(int v) { super.onWindowVisibilityChanged(android.view.View.VISIBLE); }
    }

    @android.annotation.SuppressLint("SetJavaScriptEnabled") private WebView nuevaWeb() {
        // El contexto cambia de dueño: la página sigue viva aunque Android recicle la pantalla.
        WebView w = new Pagina(new MutableContextWrapper(this)); modoHoy = modo(); if (perfiles() && modoHoy.equals("simply")) WebViewCompat.setProfile(w, "simply"); // el Modo Simply nunca ve la sesión de Google
        WebSettings s = w.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); s.setMediaPlaybackRequiresUserGesture(false); s.setMixedContentMode(WebSettings.MIXED_CONTENT_ALWAYS_ALLOW); // la música descargada se sirve desde el propio teléfono
        s.setAllowFileAccess(false); s.setAllowContentAccess(false); s.setTextZoom(100); s.setSupportZoom(false); s.setGeolocationEnabled(false);
        // La identidad del navegador se deja como es. Presentarse como computadora hacía que YouTube cortara cada canción a los 42 s en la tele.
        w.setBackgroundColor(coloresHoy()[0]); w.setVerticalScrollBarEnabled(false); w.setHorizontalScrollBarEnabled(false); w.setOverScrollMode(android.view.View.OVER_SCROLL_NEVER); w.setRendererPriorityPolicy(WebView.RENDERER_PRIORITY_IMPORTANT, false);
        CookieManager.getInstance().setAcceptThirdPartyCookies(w, true); if (BuildConfig.DEBUG || getPackageName().endsWith(".beta")) WebView.setWebContentsDebuggingEnabled(true);
        Set<String> donde = new HashSet<>(); donde.add("https://music.youtube.com"); if (servidor != null) { Uri u = Uri.parse(servidor.base()); donde.add("http://" + u.getAuthority()); }
        WebViewCompat.addWebMessageListener(w, "__android", donde, (vista, m, origen, principal, responde) -> {
            if (vista != web || !principal) return; puerto = responde; try { accion(new JSONObject(m.getData())); } catch (JSONException | RuntimeException e) { Log.w("SimplyMusic", "mensaje", e); }
        });
        if (WebViewFeature.isFeatureSupported(WebViewFeature.DOCUMENT_START_SCRIPT)) WebViewCompat.addDocumentStartJavaScript(w, leer("insertado.js"), Set.of("https://www.youtube.com"));
        w.setWebChromeClient(new WebChromeClient() { @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ALPHA_8); } });
        w.setWebViewClient(new WebViewClient() {
            @Override public WebResourceResponse shouldInterceptRequest(WebView x, WebResourceRequest r) { return atender(r); }
            @Override public void onPageStarted(WebView x, String url, Bitmap i) { if (x == web) { enNuestra = nuestra(url); if (!enNuestra) puerto = null; guardarSesion(); } }
            @Override public boolean shouldOverrideUrlLoading(WebView x, WebResourceRequest r) {
                String h = r.getUrl().getHost(); if (!r.isForMainFrame() || nuestra(r.getUrl().toString())) return false; if (h != null && h.matches("(.+\\.)?(youtube\\.com|google\\.[a-z.]{2,6})")) return false; afuera(r.getUrl().toString()); return true; // para iniciar sesión hay que pasar por Google
            }
            @Override public void onReceivedError(WebView x, WebResourceRequest r, WebResourceError e) { if (x == web && r.isForMainFrame() && r.getUrl().toString().startsWith(INICIO)) { Log.w("SimplyMusic", "no cargó " + e.getErrorCode()); hilo.post(() -> irLocal()); } }
            @Override public boolean onRenderProcessGone(WebView x, RenderProcessGoneDetail d) { Log.w("SimplyMusic", "página cerrada por " + (d.didCrash() ? "una falla" : "falta de memoria")); if (x == web) hilo.post(() -> revivir()); return true; }
        });
        return w;
    }

    /** Sin una ventana, el navegador da la página por oculta y pausa la música. Al cerrarse la pantalla se le pone una propia, que no se ve. */
    private Presentation aparte; private android.hardware.display.VirtualDisplay lienzo;
    void sinVentana() {
        if (web == null || web.getParent() != null) return;
        try {
            lienzo = getSystemService(android.hardware.display.DisplayManager.class).createVirtualDisplay("SimplyMusic", 360, 640, 160, null, 0); // sin superficie: no dibuja nada
            aparte = new Presentation(this, lienzo.getDisplay()); aparte.setContentView(web); aparte.show();
        } catch (RuntimeException e) { Log.w("SimplyMusic", "ventana aparte", e); conVentana(); }
    }
    void conVentana() {
        if (web != null && web.getParent() != null) ((android.view.ViewGroup) web.getParent()).removeView(web);
        if (aparte != null) { try { aparte.dismiss(); } catch (RuntimeException e) { /* ya no estaba */ } aparte = null; } if (lienzo != null) { lienzo.release(); lienzo = null; }
    }

    /** Android cerró la página, casi siempre por falta de memoria. Si había música, sigue con la misma canción; si vuelve a pasar enseguida, ya no insiste. */
    private long revivida = -60000;
    private void revivir() {
        long ya = SystemClock.elapsedRealtime(); if (sonando && !enCast() && ya - revivida > 60000 && idActual.matches("[A-Za-z0-9_-]{11}")) pedida = idActual; revivida = ya;
        olvidarMusica(); cambiarWeb(); web.loadUrl(inicio(false)); cambio();
    }
    private boolean nuestra(String url) { return url != null && (url.startsWith(INICIO) || (servidor != null && url.startsWith(servidor.base()))); }
    private String tema() { return getSharedPreferences("ajustes", 0).getString("tema", "sistema"); }
    private String color() { return getSharedPreferences("ajustes", 0).getString("color", "neutro"); }
    private void irLocal() { if (servidor != null) web.loadUrl(servidor.base() + "local.html?tema=" + tema() + "&modo=" + modo() + "&color=" + color() + (pedida == null ? "" : "&tocar=" + pedida)); }
    private void afuera(String url) { if (url != null && url.startsWith("https://")) try { startActivity(new Intent(Intent.ACTION_VIEW, Uri.parse(url)).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)); } catch (ActivityNotFoundException e) { /* sin navegador */ } }

    private void accion(JSONObject d) throws JSONException {
        if (d.has("oscuro")) { oscuro = d.getBoolean("oscuro"); guardarColores(d.optJSONObject("colores")); if (pantalla != null) pantalla.colores(); Widget.poner(this); }
        if (d.has("titulo") && d.has("id") && !d.has("accion")) { idActual = d.getString("id"); Widget.poner(this); }
        switch (d.optString("accion")) {
            case "registro": enviar(new JSONObject().put("tipo", "tema").put("tema", tema()).put("color", color()).put("icono", icono())); descargas.revisar(); biblioteca(); transmitir.repetir(); break;
            case "suena": suena(d); break;
            case "cast": transmitir.accion(d); break;
            case "teclado": if (pantalla != null) pantalla.teclado(); break;
            case "letra": { File f = archivoLetra(d.getString("id")); Object t = JSONObject.NULL; if (f.exists()) try { t = new String(Files.readAllBytes(f.toPath()), StandardCharsets.UTF_8); } catch (IOException e) { /* se busca otra vez */ } enviar(new JSONObject().put("tipo", "letra").put("id", d.getString("id")).put("texto", t)); break; }
            case "guardarLetra": try { File f = archivoLetra(d.getString("id")); f.getParentFile().mkdirs(); Files.write(f.toPath(), d.getString("texto").getBytes(StandardCharsets.UTF_8)); } catch (IOException e) { Log.w("SimplyMusic", "letra", e); } break;
            case "guardarBiblioteca": guardarBiblioteca(d.getString("texto")); break;
            case "exportar": if (pantalla != null) pantalla.exportar(d.getString("nombre"), d.getString("texto")); break;
            case "importar": if (pantalla != null) pantalla.importar(); break;
            case "cerrarSesion": borrarSesion(() -> web.loadUrl(inicio(false))); break;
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
            case "reintentar": web.loadUrl(inicio(false)); break;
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
    boolean puedeSonar() { return enCast() || (puerto != null && !titulo.isEmpty()); }
    void seguir(String id) {
        if (id == null || !id.matches("[A-Za-z0-9_-]{11}")) return; if (web == null) { pedida = id; return; }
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
    @Override public void enviar(JSONObject o) { hilo.post(() -> { if (puerto != null) try { puerto.postMessage(o.toString()); } catch (RuntimeException e) { Log.w("SimplyMusic", "puerto", e); } }); }
    @Override public void ocupado(boolean si, String texto) { hilo.post(() -> { descargando = si; textoDescarga = texto; cambio(); }); }

    void atras() {
        if (enNuestra && puerto != null) { mandar("atras", null, null); return; }
        if (web != null && !enNuestra) { if (web.canGoBack()) web.goBack(); else web.loadUrl(inicio(false)); return; } // quien se arrepiente de iniciar sesión regresa a la app
        if (pantalla != null) pantalla.moveTaskToBack(true);
    }

    private void mandar(String tipo, String clave, Object valor) { try { JSONObject o = new JSONObject().put("tipo", tipo); if (clave != null) o.put(clave, valor); enviar(o); } catch (JSONException e) { /* no pasa con texto */ } }
    void orden(String o) { if (!o.equals("pausa")) reabrir(); if (!transmitir.orden(o)) mandar("orden", "orden", o); }

    /** Se quitó la notificación o se cerró la app: la música se detiene de verdad. Las descargas siguen. */
    void detener() {
        transmitir.detener(); seg = ahora(); segCuando = SystemClock.elapsedRealtime(); cerrado = true; cerradoCuando = segCuando; sonando = false; avanza = false; // manda la app: si la página tarda en obedecer, los controles no se quedan trabados
        mandar("pausar", null, null); guardarSesion(); cambio();
    }
    private long cerradoCuando = -60000; void reabrir() { cerradoCuando = -60000; }

    /** El navegador escribe la sesión cada 30 s. Si Android cierra la app antes, se pierde y hay que volver a entrar: se guarda al salir. */
    void guardarSesion() { if (web == null) return; CookieManager c = galletas(); fotos.execute(c::flush); }

    /** Falta memoria en el aparato: si no está sonando nada, el reproductor se cierra y luego sigue donde iba. */
    @Override public void onTrimMemory(int nivel) { super.onTrimMemory(nivel); if (nivel >= TRIM_MEMORY_BACKGROUND || nivel == TRIM_MEMORY_RUNNING_CRITICAL) { if (puerto != null && !sonando) mandar("poca-memoria", null, null); } }

    /** Lo que suena, contado por la interfaz. */
    private void suena(JSONObject d) {
        if (enCast()) return; if (cerrado && d.optBoolean("suena") && SystemClock.elapsedRealtime() - cerradoCuando < 3000) { mandar("pausar", null, null); return; } // todavía no se enteraba de que se cerró
        String t = d.optString("titulo"), a = d.optString("artista"), f = d.optString("foto"); boolean antes = sonando, otra = !t.equals(titulo) || !a.equals(artista) || Math.abs(dura - d.optDouble("dura", 0)) > .5;
        idActual = d.optString("id"); titulo = t; artista = a; sonando = d.optBoolean("suena"); avanza = d.optBoolean("avanza"); seg = d.optDouble("seg", 0); dura = d.optDouble("dura", 0); segCuando = SystemClock.elapsedRealtime(); if (sonando) { pedida = null; if (!antes) cerrado = false; }
        if (!f.equals(fotoActual)) { fotoActual = f; caratula = null; otra = true; int v = ++vueltaFoto; if (!f.isEmpty()) fotos.execute(() -> { Bitmap b = bajarFoto(f); hilo.post(() -> { if (v == vueltaFoto && b != null) { caratula = b; cambio(); } }); }); }
        if (otra || antes != sonando) cambio(); else posicion();
    }
    private Bitmap bajarFoto(String u) {
        try { java.net.HttpURLConnection c = (java.net.HttpURLConnection) new java.net.URL(u.replaceAll("=w\\d+-h\\d+.*$", "=w400-h400-l90-rj")).openConnection(); c.setConnectTimeout(8000); c.setReadTimeout(8000); try (InputStream i = c.getInputStream()) { return android.graphics.BitmapFactory.decodeStream(i); } finally { c.disconnect(); } } catch (IOException | RuntimeException e) { return null; }
    }

    boolean hayMusica() { return !titulo.isEmpty() && !cerrado; }
    private double ahora() { return avanza && sonando ? seg + (SystemClock.elapsedRealtime() - segCuando) / 1000.0 : seg; }

    private void posicion() {
        long acciones = PlaybackState.ACTION_PLAY | PlaybackState.ACTION_PAUSE | PlaybackState.ACTION_PLAY_PAUSE | PlaybackState.ACTION_SKIP_TO_NEXT | PlaybackState.ACTION_SKIP_TO_PREVIOUS | PlaybackState.ACTION_SEEK_TO;
        controles.setPlaybackState(new PlaybackState.Builder().setActions(acciones).setState(sonando ? PlaybackState.STATE_PLAYING : PlaybackState.STATE_PAUSED, (long) (seg * 1000), sonando && (avanza || enCast()) ? 1f : 0f, segCuando == 0 ? SystemClock.elapsedRealtime() : segCuando).build());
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
