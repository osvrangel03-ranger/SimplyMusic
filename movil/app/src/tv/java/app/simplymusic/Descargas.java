package app.simplymusic;

import android.content.Context;
import java.io.File;
import org.json.*;

/** La televisión no descarga: aquí solo está lo que el resto de la app espera encontrar, siempre vacío. */
class Descargas {
    interface Avisar { void enviar(JSONObject o); void ocupado(boolean si, String texto); }
    final File carpeta, caratulas; private final Avisar avisar; String base = "";
    Descargas(Context ctx, Avisar avisar) { this.avisar = avisar; carpeta = caratulas = new File(ctx.getFilesDir(), "nada"); }
    void revisar() { try { avisar.enviar(new JSONObject().put("tipo", "registro").put("base", base).put("carpeta", "").put("canciones", new JSONObject()).put("playlists", new JSONObject()).put("fallas", new JSONObject())); } catch (JSONException e) { /* no pasa con texto */ } }
    void bajar(JSONArray l) { } void sincronizar(JSONArray l) { } void soltar(String id) { } void eliminar(String id) { } void cancelar() { }
}
