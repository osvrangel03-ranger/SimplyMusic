package app.simplymusic;

import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.security.cert.X509Certificate;
import java.util.*;
import java.util.concurrent.*;
import java.util.function.Function;
import javax.net.ssl.*;
import org.json.*;

/**
 * Habla con un Chromecast en la red local (protocolo CASTV2) sin bibliotecas de Google, y lleva la fila de canciones.
 * El aparato reproduce solo: nosotros le damos la dirección de cada archivo y él lo pide. No usa nada de Android, para poder probarlo en la PC.
 */
class Cast {
    interface Oyente { void cambio(Cast c); void fin(Cast c, String motivo); }
    static class Cancion { final String id, titulo, artista; Cancion(String id, String titulo, String artista) { this.id = id; this.titulo = titulo; this.artista = artista; } }
    private static final String APP = "CC1AD845", // el reproductor básico que trae todo Chromecast
        CONEXION = "urn:x-cast:com.google.cast.tp.connection", LATIDO = "urn:x-cast:com.google.cast.tp.heartbeat", APARATO = "urn:x-cast:com.google.cast.receiver", MEDIOS = "urn:x-cast:com.google.cast.media", YO = "sender-0", EL = "receiver-0";

    final String nombre; private final String host; private final int puerto; private final Oyente oyente; private final Function<String, File> archivo, foto;
    private Socket s; private DataOutputStream sale; private ServidorRed servidor; private final ScheduledExecutorService hilo = Executors.newSingleThreadScheduledExecutor();
    private volatile boolean cerrado; private String sesion, transporte; private int pedido = 1, medio = -1, terminado = -1, fallas; private boolean cargando;
    volatile boolean conectado, jugando, hay; volatile double seg, dura, vol = .5; volatile long cuando; volatile int pos; volatile List<Cancion> fila = new ArrayList<>();

    Cast(String nombre, String host, int puerto, Oyente oyente, Function<String, File> archivo, Function<String, File> foto) { this.nombre = nombre; this.host = host; this.puerto = puerto; this.oyente = oyente; this.archivo = archivo; this.foto = foto; }

    Cancion actual() { List<Cancion> f = fila; int p = pos; return p >= 0 && p < f.size() ? f.get(p) : null; }
    double ahora() { double x = jugando ? seg + (System.nanoTime() - cuando) / 1e9 : seg; return dura > 0 ? Math.min(x, dura) : x; }

    // --- Conexión
    void conectar() { en(() -> {
        // Los Chromecast usan un certificado propio, no uno de internet: se cifra, pero no hay contra qué comprobarlo. Solo viaja la dirección de la canción.
        SSLContext c = SSLContext.getInstance("TLS"); c.init(null, new TrustManager[] { new X509TrustManager() {
            @Override public void checkClientTrusted(X509Certificate[] x, String t) { } @Override public void checkServerTrusted(X509Certificate[] x, String t) { } @Override public X509Certificate[] getAcceptedIssuers() { return new X509Certificate[0]; }
        } }, null);
        Socket base = new Socket(); base.connect(new InetSocketAddress(host, puerto), 7000); base.setSoTimeout(20000); s = c.getSocketFactory().createSocket(base, host, puerto, true); ((SSLSocket) s).startHandshake(); s.setSoTimeout(20000);
        sale = new DataOutputStream(new BufferedOutputStream(s.getOutputStream())); servidor = new ServidorRed(s.getLocalAddress(), archivo, foto);
        DataInputStream entra = new DataInputStream(new BufferedInputStream(s.getInputStream()));
        Thread t = new Thread(() -> leer(entra), "cast"); t.setDaemon(true); t.start();
        mandar(EL, CONEXION, new JSONObject().put("type", "CONNECT")); pedir(EL, APARATO, new JSONObject().put("type", "LAUNCH").put("appId", APP));
        hilo.scheduleAtFixedRate(() -> { try { mandar(EL, LATIDO, new JSONObject().put("type", "PING")); if (transporte != null && medio >= 0) pedir(transporte, MEDIOS, new JSONObject().put("type", "GET_STATUS")); } catch (Exception e) { caer("Se perdió la conexión con " + nombre + "."); } }, 5, 5, TimeUnit.SECONDS);
        hilo.schedule(() -> { if (!conectado) caer(nombre + " no respondió."); }, 15, TimeUnit.SECONDS);
    }, "No pude conectarme a " + nombre + "."); }

    /** Termina de transmitir. La app del aparato se cierra para que no siga sonando. */
    void soltar(String motivo) {
        if (cerrado) return; en(() -> { if (sesion != null) try { pedir(EL, APARATO, new JSONObject().put("type", "STOP").put("sessionId", sesion)); mandar(EL, CONEXION, new JSONObject().put("type", "CLOSE")); } catch (Exception e) { /* ya no estaba */ } caer(motivo); }, null);
    }
    private synchronized void caer(String motivo) {
        if (cerrado) return; cerrado = true; conectado = false; jugando = false; hilo.shutdown(); try { if (s != null) s.close(); } catch (IOException e) { /* ya cerrada */ } if (servidor != null) servidor.cerrar(); oyente.fin(this, motivo);
    }
    private interface Paso { void hacer() throws Exception; }
    private void en(Paso p, String falla) { try { hilo.execute(() -> { if (!cerrado) try { p.hacer(); } catch (Exception e) { caer(falla == null ? "Se perdió la conexión con " + nombre + "." : falla); } }); } catch (RejectedExecutionException e) { /* ya se cerró */ } }

    // --- Órdenes
    void cargar(List<Cancion> f, int p, double desde) { en(() -> { fila = f; pos = p; fallas = 0; poner(desde); }, null); }
    void cambiarFila(List<Cancion> f, int p) { en(() -> { fila = f; pos = p; servidor.permitir(f); }, null); }
    void orden(String o) { en(() -> {
        switch (o) {
            case "tocar": if (medio >= 0) aMedio("PLAY", null); else if (actual() != null) poner(seg); break;
            case "pausa": if (medio >= 0 && jugando) aMedio("PAUSE", null); break;
            case "sig": saltar(1); break; case "ant": if (ahora() > 4) ir(0); else saltar(-1); break;
        }
    }, null); }
    void irA(double x) { en(() -> ir(x), null); }
    void volumen(double v) { en(() -> { vol = Math.max(0, Math.min(1, v)); pedir(EL, APARATO, new JSONObject().put("type", "SET_VOLUME").put("volume", new JSONObject().put("level", vol))); }, null); }
    private void ir(double x) throws Exception { seg = x; cuando = System.nanoTime(); if (medio >= 0) aMedio("SEEK", new JSONObject().put("currentTime", x)); oyente.cambio(this); }
    private void aMedio(String tipo, JSONObject mas) throws Exception { pedir(transporte, MEDIOS, (mas == null ? new JSONObject() : mas).put("type", tipo).put("mediaSessionId", medio)); }

    private boolean esta(Cancion c) { File f = archivo.apply(c.id); return f != null && f.isFile(); }
    private void saltar(int n) throws Exception {
        int i = pos + n; while (i >= 0 && i < fila.size() && !esta(fila.get(i))) i += n; // salta las que ya se borraron
        if (i < 0 || i >= fila.size()) { if (n > 0) { jugando = false; if (medio >= 0) aMedio("PAUSE", null); oyente.cambio(this); } else ir(0); return; }
        pos = i; poner(0);
    }
    private void poner(double desde) throws Exception {
        Cancion c = actual(); if (c == null) return; File f = archivo.apply(c.id); seg = desde; dura = 0; hay = true; cuando = System.nanoTime();
        if (f == null || !f.isFile()) { fallo(); return; }
        servidor.permitir(fila); medio = -1; jugando = false; if (transporte == null) { oyente.cambio(this); return; } // se manda en cuanto el aparato esté listo
        File i = foto.apply(c.id); JSONObject meta = new JSONObject().put("metadataType", 3).put("title", c.titulo).put("artist", c.artista); if (i != null && i.isFile()) meta.put("images", new JSONArray().put(new JSONObject().put("url", servidor.dir(c.id, "jpg"))));
        cargando = true; pedir(transporte, MEDIOS, new JSONObject().put("type", "LOAD").put("autoplay", true).put("currentTime", desde).put("media", new JSONObject().put("contentId", servidor.dir(c.id, "m4a")).put("contentType", "audio/mp4").put("streamType", "BUFFERED").put("metadata", meta)));
        oyente.cambio(this);
    }
    /** Una canción dañada no detiene la fila, pero varias seguidas sí. */
    private void fallo() throws Exception { cargando = false; if (++fallas > 3 || pos + 1 >= fila.size()) caer("El aparato no pudo reproducir la música."); else { pos++; poner(0); } }

    // --- Mensajes
    private void pedir(String a, String canal, JSONObject o) throws Exception { mandar(a, canal, o.put("requestId", pedido++)); }
    private void mandar(String a, String canal, JSONObject o) throws Exception {
        ByteArrayOutputStream b = new ByteArrayOutputStream(); b.write(8); b.write(0); campo(b, 2, YO); campo(b, 3, a); campo(b, 4, canal); b.write(40); b.write(0); campo(b, 6, o.toString());
        synchronized (sale) { sale.writeInt(b.size()); b.writeTo(sale); sale.flush(); }
    }
    private static void campo(ByteArrayOutputStream b, int n, String t) throws IOException { byte[] x = t.getBytes(StandardCharsets.UTF_8); b.write(n << 3 | 2); int l = x.length; while (l > 127) { b.write(l & 127 | 128); l >>>= 7; } b.write(l); b.write(x); }
    private static long numero(byte[] b, int[] i) throws IOException { long v = 0; for (int k = 0; k < 64; k += 7) { if (i[0] >= b.length) throw new IOException("mensaje cortado"); int x = b[i[0]++]; v |= (long) (x & 127) << k; if (x >= 0) return v; } throw new IOException("número inválido"); }

    private void leer(DataInputStream e) {
        try {
            while (!cerrado) {
                int n = e.readInt(); if (n < 0 || n > 1 << 20) throw new IOException("mensaje demasiado grande"); byte[] b = new byte[n]; e.readFully(b); String de = "", canal = "", texto = ""; int[] i = { 0 };
                while (i[0] < n) {
                    int k = (int) numero(b, i), tipo = k & 7; if (tipo == 0) { numero(b, i); continue; } if (tipo != 2) throw new IOException("campo desconocido");
                    long l = numero(b, i); if (l < 0 || l > n - i[0]) throw new IOException("campo cortado"); String v = new String(b, i[0], (int) l, StandardCharsets.UTF_8); i[0] += (int) l; if (k >> 3 == 2) de = v; else if (k >> 3 == 4) canal = v; else if (k >> 3 == 6) texto = v;
                }
                if (texto.isEmpty()) continue; JSONObject o = new JSONObject(texto); String d = de, c = canal; en(() -> llego(d, c, o), null);
            }
        } catch (IOException | JSONException x) { caer("Se perdió la conexión con " + nombre + "."); }
    }

    private void llego(String de, String canal, JSONObject o) throws Exception {
        String t = o.optString("type");
        if (canal.equals(LATIDO)) { if (t.equals("PING")) mandar(de, LATIDO, new JSONObject().put("type", "PONG")); return; }
        if (canal.equals(CONEXION)) { if (t.equals("CLOSE") && de.equals(transporte)) caer("Otra app tomó el control de " + nombre + "."); return; }
        if (t.equals("LAUNCH_ERROR")) { caer(nombre + " no pudo abrir su reproductor."); return; }
        if (t.equals("RECEIVER_STATUS")) {
            JSONObject e = o.optJSONObject("status"); if (e == null) return; JSONObject v = e.optJSONObject("volume"); if (v != null) vol = v.optDouble("level", vol); JSONObject mia = null; JSONArray as = e.optJSONArray("applications");
            for (int k = 0; as != null && k < as.length(); k++) if (APP.equals(as.getJSONObject(k).optString("appId"))) mia = as.getJSONObject(k);
            if (mia == null) { if (conectado) caer("Otra app tomó el control de " + nombre + "."); return; }
            if (!mia.optString("transportId").equals(transporte)) { if (mia.optString("transportId").isEmpty()) return; transporte = mia.getString("transportId"); sesion = mia.optString("sessionId"); mandar(transporte, CONEXION, new JSONObject().put("type", "CONNECT")); conectado = true; if (hay) poner(seg); }
            oyente.cambio(this); return;
        }
        if (t.equals("LOAD_FAILED")) { fallo(); return; } if (!t.equals("MEDIA_STATUS")) return;
        JSONArray es = o.optJSONArray("status"); if (es == null || es.length() == 0) return; JSONObject e = es.getJSONObject(0); int m = e.optInt("mediaSessionId", -1); String como = e.optString("playerState"), porque = e.optString("idleReason");
        if (como.equals("IDLE")) {
            if (m == terminado) return; if (porque.equals("FINISHED") && m == medio) { terminado = m; jugando = false; saltar(1); } else if (porque.equals("ERROR") && (m == medio || cargando)) { terminado = m; fallo(); } return;
        }
        if (m == terminado || (medio >= 0 && m < medio)) return; medio = m; cargando = false; jugando = como.equals("PLAYING"); if (jugando) fallas = 0; seg = e.optDouble("currentTime", seg); cuando = System.nanoTime(); JSONObject md = e.optJSONObject("media"); if (md != null && md.optDouble("duration", 0) > 0) dura = md.getDouble("duration"); oyente.cambio(this);
    }

    /** Sirve los archivos al aparato. Existe solo mientras se transmite, con una clave nueva cada vez, y entrega únicamente las canciones de la fila y sus carátulas. */
    static class ServidorRed {
        private final ServerSocket puerto; private final String clave = UUID.randomUUID().toString().replace("-", ""), base; private final Function<String, File> archivo, foto; private final ExecutorService hilos = Executors.newFixedThreadPool(6); private volatile Set<String> permitidas = new HashSet<>();
        ServidorRed(InetAddress aqui, Function<String, File> archivo, Function<String, File> foto) throws IOException {
            this.archivo = archivo; this.foto = foto; puerto = new ServerSocket(0, 16, aqui); base = "http://" + (aqui instanceof Inet6Address ? "[" + aqui.getHostAddress().replaceAll("%.*", "") + "]" : aqui.getHostAddress()) + ":" + puerto.getLocalPort() + "/" + clave + "/";
            Thread t = new Thread(() -> { while (true) try { Socket s = puerto.accept(); hilos.execute(() -> atender(s)); } catch (IOException | RejectedExecutionException e) { return; } }, "servidor-cast"); t.setDaemon(true); t.start();
        }
        String dir(String id, String tipo) { return base + id + "." + tipo; }
        void permitir(List<Cancion> f) { Set<String> n = new HashSet<>(); for (Cancion c : f) n.add(c.id); permitidas = n; }
        void cerrar() { try { puerto.close(); } catch (IOException e) { /* ya cerrado */ } hilos.shutdownNow(); }
        private void atender(Socket s) {
            try (Socket c = s) {
                c.setSoTimeout(15000); BufferedReader e = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.ISO_8859_1)); String linea = e.readLine(), rango = null, l; if (linea == null) return; int n = 0;
                while ((l = e.readLine()) != null && !l.isEmpty() && n++ < 100) if (l.toLowerCase(Locale.ROOT).startsWith("range:")) rango = l.substring(6).trim();
                String[] p = linea.split(" "); OutputStream o = c.getOutputStream(); java.util.regex.Matcher m = java.util.regex.Pattern.compile("^/" + clave + "/([A-Za-z0-9_-]{11})\\.(m4a|jpg)$").matcher(p.length > 1 ? p[1] : "");
                boolean va = m.matches() && permitidas.contains(m.group(1)) && (p[0].equals("GET") || p[0].equals("HEAD")); File f = !va ? null : m.group(2).equals("jpg") ? foto.apply(m.group(1)) : archivo.apply(m.group(1));
                if (f == null || !f.isFile()) { ServidorLocal.cabeza(o, "404 Not Found", "text/plain", 0, ""); return; }
                ServidorLocal.entregar(o, f, m.group(2).equals("jpg") ? "image/jpeg" : "audio/mp4", rango, p[0].equals("GET"), "Access-Control-Allow-Origin: *\r\n");
            } catch (IOException | RuntimeException x) { /* el aparato cortó la conexión: es normal al adelantar */ }
        }
    }
}
