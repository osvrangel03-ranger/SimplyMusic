package app.simplymusic;

import android.content.Context;
import android.media.MediaScannerConnection;
import android.os.Environment;
import com.yausername.youtubedl_android.YoutubeDL;
import com.yausername.youtubedl_android.YoutubeDLRequest;
import java.io.*;
import java.net.HttpURLConnection;
import java.net.URL;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.StandardCopyOption;
import java.util.*;
import java.util.concurrent.*;
import java.util.regex.*;
import org.json.*;

/** Lo mismo que Descargas.cs: qué hay en la carpeta, qué falta y la fila. Los archivos mandan; el registro solo guarda nombres y playlists. */
class Descargas {
    interface Avisar { void enviar(JSONObject o); void ocupado(boolean si, String texto); }
    private static final Pattern ID = Pattern.compile("^[A-Za-z0-9_-]{11}$"), LISTA = Pattern.compile("^[A-Za-z0-9_-]{2,80}$"),
        ARCHIVO = Pattern.compile("^(?:(.*?) - )?(.*) \\[([A-Za-z0-9_-]{11})\\]\\.m4a$");
    final File carpeta, caratulas; private final File archivoReg, temp; private final Context ctx; private final Avisar avisar;
    private final ExecutorService turno = Executors.newSingleThreadExecutor(), bajador = Executors.newSingleThreadExecutor(); // el registro solo se toca en "turno"
    private JSONObject reg; private Map<String, String> archivos = new LinkedHashMap<>();
    private final ArrayDeque<String> fila = new ArrayDeque<>(); private boolean trabajando; private volatile boolean cancelar; private volatile String actual; private int total, hechas;
    String base = "";

    Descargas(Context ctx, Avisar avisar) {
        this.ctx = ctx; this.avisar = avisar;
        carpeta = new File(Environment.getExternalStoragePublicDirectory(Environment.DIRECTORY_MUSIC), ctx.getString(R.string.nombre));
        caratulas = new File(ctx.getFilesDir(), "caratulas"); caratulas.mkdirs(); temp = new File(ctx.getCacheDir(), "bajando"); archivoReg = new File(ctx.getFilesDir(), "registro.json");
        turno.execute(() -> {
            try { reg = new JSONObject(new String(Files.readAllBytes(archivoReg.toPath()), StandardCharsets.UTF_8)); } catch (IOException | JSONException e) { reg = new JSONObject(); if (archivoReg.exists()) archivoReg.renameTo(new File(archivoReg + ".danado")); }
            try { for (String k : new String[] { "canciones", "playlists", "fallas" }) if (reg.optJSONObject(k) == null) reg.put(k, new JSONObject()); } catch (JSONException e) { throw new IllegalStateException(e); }
        });
    }

    interface Paso { void hacer() throws Exception; }
    private void en(Paso p) { turno.execute(() -> { try { p.hacer(); } catch (Exception x) { mensaje(String.valueOf(x.getMessage())); } }); }
    private void mensaje(String t) { try { avisar.enviar(new JSONObject().put("tipo", "mensaje").put("texto", t)); } catch (JSONException e) { /* no pasa con texto */ } }
    private JSONObject parte(String k) { return reg.optJSONObject(k); }

    private void guardar() throws IOException {
        File t = new File(archivoReg + ".nuevo"); Files.write(t.toPath(), reg.toString().getBytes(StandardCharsets.UTF_8));
        Files.move(t.toPath(), archivoReg.toPath(), StandardCopyOption.REPLACE_EXISTING, StandardCopyOption.ATOMIC_MOVE);
    }

    // Para transmitir: el archivo de una canción y su carátula.
    File archivo(String id) { String[] fs = carpeta.list((d, n) -> n.endsWith(" [" + id + "].m4a")); return fs == null || fs.length == 0 ? null : new File(carpeta, fs[0]); }
    File foto(String id) { return new File(caratulas, id + ".jpg"); }

    void revisar() { en(this::revisarYa); }
    private void revisarYa() throws JSONException {
        archivos = new LinkedHashMap<>(); String[] fs = carpeta.list(); JSONObject cs = parte("canciones"), salen = new JSONObject();
        if (fs != null) for (String f : fs) {
            Matcher m = ARCHIVO.matcher(f); if (!m.matches()) continue; String id = m.group(3); archivos.put(id, f);
            if (!cs.has(id)) cs.put(id, new JSONObject().put("titulo", m.group(2)).put("artista", m.group(1) == null ? "" : m.group(1)).put("dura", "").put("suelta", true));
        }
        for (Map.Entry<String, String> a : archivos.entrySet()) {
            JSONObject c = cs.getJSONObject(a.getKey());
            salen.put(a.getKey(), new JSONObject().put("titulo", c.optString("titulo")).put("artista", c.optString("artista")).put("dura", c.optString("dura")).put("archivo", a.getValue()).put("caratula", new File(caratulas, a.getKey() + ".jpg").exists()));
        }
        // Copia: el mensaje viaja a otro hilo mientras el registro puede cambiar.
        avisar.enviar(new JSONObject().put("tipo", "registro").put("base", base).put("carpeta", "Música/" + ctx.getString(R.string.nombre) + " en tu teléfono").put("canciones", salen)
            .put("playlists", new JSONObject(parte("playlists").toString())).put("fallas", new JSONObject(parte("fallas").toString())));
    }

    private List<String> anotar(JSONArray lista, boolean suelta) throws JSONException {
        LinkedHashSet<String> ids = new LinkedHashSet<>(); JSONObject cs = parte("canciones");
        for (int i = 0; i < lista.length(); i++) {
            JSONObject d = lista.optJSONObject(i); if (d == null) continue; String id = d.optString("id"); if (!ID.matcher(id).matches() || !ids.add(id)) continue;
            JSONObject c = cs.optJSONObject(id); if (c == null) cs.put(id, c = new JSONObject());
            c.put("titulo", d.optString("titulo")).put("artista", d.optString("artista")).put("suelta", c.optBoolean("suelta") || suelta);
            if (!d.optString("dura").isEmpty() || !c.has("dura")) c.put("dura", d.optString("dura")); if (!d.optString("foto").isEmpty()) c.put("foto", d.optString("foto"));
        }
        return new ArrayList<>(ids);
    }

    void bajar(JSONArray canciones) { en(() -> encolar(anotar(canciones, true))); }

    void sincronizar(JSONArray playlists) { en(() -> {
        for (int i = 0; i < playlists.length(); i++) {
            JSONObject p = playlists.getJSONObject(i); String id = p.optString("id"); if (!LISTA.matcher(id).matches()) continue;
            List<String> ids = anotar(p.getJSONArray("canciones"), false); if (ids.isEmpty()) continue; // una lista vacía nunca borra nada
            JSONObject l = parte("playlists").optJSONObject(id); List<String> antes = l == null ? new ArrayList<>() : ids(l);
            parte("playlists").put(id, new JSONObject().put("titulo", p.optString("titulo")).put("ids", new JSONArray(ids)).put("sinc", true));
            antes.removeAll(ids); for (String x : antes) quitar(x);
            encolar(ids);
        }
    }); }

    private static List<String> ids(JSONObject lista) { List<String> r = new ArrayList<>(); JSONArray a = lista.optJSONArray("ids"); if (a != null) for (int i = 0; i < a.length(); i++) r.add(a.optString(i)); return r; }
    void soltar(String id) { en(() -> { JSONObject l = parte("playlists").optJSONObject(id); if (l != null) { l.put("sinc", false); guardar(); revisarYa(); } }); }
    void eliminar(String id) { en(() -> { JSONObject c = parte("canciones").optJSONObject(id); if (c != null) { c.put("suelta", false); quitar(id); guardar(); revisarYa(); } }); }

    /** Borra la canción solo si nadie más la usa. */
    private void quitar(String id) {
        JSONObject ps = parte("playlists"), c = parte("canciones").optJSONObject(id); if (c != null && c.optBoolean("suelta")) return;
        for (Iterator<String> i = ps.keys(); i.hasNext();) if (ids(ps.optJSONObject(i.next())).contains(id)) return;
        String a = archivos.get(id); File f = a == null ? null : new File(carpeta, a);
        if (f != null && f.exists() && !f.delete()) { mensaje("Android no me dejó borrar " + a + ". Bórrala desde la app Mis archivos."); return; }
        if (f != null) MediaScannerConnection.scanFile(ctx, new String[] { f.getPath() }, null, null);
        new File(caratulas, id + ".jpg").delete(); parte("canciones").remove(id);
    }

    private void encolar(List<String> ids) throws Exception {
        for (String id : ids) if (!archivos.containsKey(id) && !fila.contains(id) && !id.equals(actual)) { parte("fallas").remove(id); fila.add(id); total++; }
        guardar(); revisarYa(); if (!trabajando && !fila.isEmpty()) { trabajando = true; cancelar = false; hechas = 0; bajador.execute(this::trabajar); }
    }

    void cancelar() { cancelar = true; en(fila::clear); String id = actual; if (id != null) YoutubeDL.getInstance().destroyProcessById(id); }

    private void avance(String id, String titulo, float por) {
        try { avisar.enviar(new JSONObject().put("tipo", "avance").put("activo", true).put("id", id).put("titulo", titulo).put("numero", hechas + 1).put("total", total).put("por", Math.max(0, por))); } catch (JSONException e) { /* no pasa */ }
    }

    private <T> T pedir(Callable<T> c) throws Exception { try { return turno.submit(c).get(); } catch (ExecutionException e) { throw e.getCause() instanceof Exception ? (Exception) e.getCause() : e; } }

    private void trabajar() {
        int buenas = 0, malas = 0; String alto = null;
        try {
            avisar.ocupado(true, "Preparando descargas"); YoutubeDL.getInstance().init(ctx); actualizar();
            while (alto == null && !cancelar) {
                String id = pedir(() -> { actual = fila.poll(); return actual; }); if (id == null) break;
                if (pedir(() -> archivos.containsKey(id))) { hechas++; continue; }
                JSONObject c = pedir(() -> new JSONObject(parte("canciones").getJSONObject(id).toString())); String titulo = c.optString("titulo");
                avisar.ocupado(true, "Descargando " + (hechas + 1) + " de " + total + ": " + titulo); avance(id, titulo, 0);
                String error = una(id, c);
                if (error != null && error.contains("403") && !cancelar) { Thread.sleep(8000); if (!cancelar) error = una(id, c); } // el 403 suele ser pasajero
                if (cancelar) break;
                String e = error;
                if (e == null) buenas++;
                else if (hay(e, "not a bot|429|Too Many Requests")) alto = "YouTube pidió una pausa. Espera unas horas antes de seguir descargando.";
                else if (hay(e, "getaddrinfo|resolve|timed out|Connection|network|hostname")) alto = "Se perdió la conexión. Las que faltan se ofrecerán después.";
                else if (hay(e, "No space|ENOSPC|Errno 28")) alto = "Ya no hay espacio en el teléfono.";
                else { malas++; pedir(() -> parte("fallas").put(id, e)); }
                hechas++; pedir(() -> { guardar(); revisarYa(); return null; });
                if (alto == null && pedir(() -> !fila.isEmpty())) Thread.sleep(2000 + new Random().nextInt(3000)); // despacio a propósito
            }
        } catch (Exception x) { alto = "No pude usar el descargador: " + x.getMessage(); }
        boolean parada = cancelar; String fin = alto != null ? alto : parada ? "Descarga detenida." : buenas + (buenas == 1 ? " canción descargada" : " canciones descargadas") + (malas > 0 ? "; " + malas + (malas == 1 ? " no está disponible." : " no están disponibles.") : ".");
        boolean freno = alto != null;
        en(() -> {
            actual = null; if (freno) fila.clear();
            // Algo pudo entrar a la fila justo al terminar.
            if (!fila.isEmpty()) { cancelar = false; hechas = 0; total = fila.size(); bajador.execute(this::trabajar); return; }
            trabajando = false; total = 0; borrarTemp(); avisar.ocupado(false, ""); avisar.enviar(new JSONObject().put("tipo", "avance").put("activo", false)); mensaje(fin);
        });
    }

    private static boolean hay(String t, String r) { return Pattern.compile(r, Pattern.CASE_INSENSITIVE).matcher(t).find(); }
    private void borrarTemp() { File[] fs = temp.listFiles(); if (fs != null) for (File f : fs) f.delete(); }

    /** yt-dlp envejece rápido: se pone al día una vez por semana. Si no se puede, se intenta con el que hay. */
    private void actualizar() {
        android.content.SharedPreferences p = ctx.getSharedPreferences("ajustes", 0); if (System.currentTimeMillis() - p.getLong("ytdlp", 0) < 7 * 86400000L) return;
        try { YoutubeDL.getInstance().updateYoutubeDL(ctx, YoutubeDL.UpdateChannel._STABLE); p.edit().putLong("ytdlp", System.currentTimeMillis()).apply(); } catch (Exception x) { android.util.Log.w("SimplyMusic", "no pude actualizar yt-dlp", x); }
    }

    private static String limpio(String s, int max) { s = s.replaceAll("[\\\\/:*?\"<>|\\p{Cntrl}]", " ").replaceAll("\\s+", " ").trim(); return s.length() > max ? s.substring(0, max).trim() : s; }

    private String una(String id, JSONObject c) {
        temp.mkdirs(); borrarTemp(); File bajado = new File(temp, id + ".m4a"); String titulo = c.optString("titulo");
        try {
            YoutubeDLRequest r = new YoutubeDLRequest("https://music.youtube.com/watch?v=" + id);
            r.addOption("--ignore-config"); r.addOption("--no-playlist"); r.addOption("--fixup", "never"); r.addOption("-f", "ba[ext=m4a]"); r.addOption("-o", new File(temp, id + ".%(ext)s").getPath());
            YoutubeDL.getInstance().execute(r, id, false, (por, resta, linea) -> { avance(id, titulo, por); return kotlin.Unit.INSTANCE; });
            if (bajado.length() < 10000) return "ERROR: el archivo llegó vacío";
            String artista = limpio(c.optString("artista").split(" • ")[0], 60); File destino = new File(carpeta, (artista.isEmpty() ? "" : artista + " - ") + limpio(titulo, 90) + " [" + id + "].m4a");
            if (!carpeta.isDirectory() && !carpeta.mkdirs()) return "ERROR: Android no me dejó crear la carpeta Música/SimplyMusic";
            try (InputStream i = new FileInputStream(bajado); OutputStream o = new FileOutputStream(destino)) { ServidorLocal.copiar(i, o, Long.MAX_VALUE); }
            catch (IOException x) { destino.delete(); throw x; }
            caratula(id, c.optString("foto")); MediaScannerConnection.scanFile(ctx, new String[] { destino.getPath() }, new String[] { "audio/mp4" }, null); return null;
        } catch (Exception x) { String m = String.valueOf(x.getMessage()), u = m; for (String l : m.split("\n")) if (l.startsWith("ERROR")) u = l.trim(); return u; }
        finally { bajado.delete(); }
    }

    private void caratula(String id, String foto) {
        String u = foto.matches("https://[a-z0-9.-]+\\.(googleusercontent|ggpht|ytimg)\\.com/.*") ? foto.replaceAll("=w\\d+-h\\d+.*$", "=w544-h544-l90-rj") : "https://i.ytimg.com/vi/" + id + "/hqdefault.jpg";
        File t = new File(temp, id + ".jpg");
        try {
            HttpURLConnection h = (HttpURLConnection) new URL(u).openConnection(); h.setConnectTimeout(10000); h.setReadTimeout(10000);
            try (InputStream i = h.getInputStream(); OutputStream o = new FileOutputStream(t)) { ServidorLocal.copiar(i, o, 5000000); }
            Files.move(t.toPath(), new File(caratulas, id + ".jpg").toPath(), StandardCopyOption.REPLACE_EXISTING);
        } catch (IOException x) { t.delete(); } // sin carátula la canción sirve igual
    }
}
