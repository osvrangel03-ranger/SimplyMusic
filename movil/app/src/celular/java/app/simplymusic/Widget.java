package app.simplymusic;

import android.app.PendingIntent;
import android.appwidget.*;
import android.content.*;
import android.graphics.*;
import android.os.*;
import android.util.SizeF;
import android.view.View;
import android.widget.RemoteViews;
import java.io.*;
import java.util.*;

/** Reproductor para la pantalla de inicio. Hay un diseño por forma, no uno estirado: así nunca queda cortado. */
public class Widget extends AppWidgetProvider {
    // Desde qué tamaño (en dp) se usa cada diseño, del más chico al más grande.
    private static final int[][] TAMANOS = { { 110, 40, R.layout.widget_mini }, { 190, 40, R.layout.widget_media }, { 280, 40, R.layout.widget_barra }, { 110, 100, R.layout.widget_chico }, { 200, 100, R.layout.widget_ancho }, { 300, 116, R.layout.widget_fila }, { 110, 210, R.layout.widget_alto }, { 250, 260, R.layout.widget_grande } };
    private static String ultimo = "";

    /** Se llama con cada cambio de la música; solo redibuja si cambió algo que se ve. */
    static void poner(Motor m) {
        SharedPreferences p = m.getSharedPreferences("widget", 0); boolean hay = !m.titulo.isEmpty();
        String clave = m.idActual + "\n" + m.titulo + "\n" + m.artista + "\n" + (m.sonando && !m.cerrado) + "\n" + System.identityHashCode(m.caratula) + "\n" + m.colores(); if (clave.equals(ultimo)) return; ultimo = clave;
        if (hay) { // se recuerda para cuando la app esté cerrada
            p.edit().putString("titulo", m.titulo).putString("artista", m.artista).putString("id", m.idActual).apply(); File f = foto(m);
            if (m.caratula != null) { Bitmap b = cuadrada(m.caratula); try (OutputStream o = new FileOutputStream(f)) { b.compress(Bitmap.CompressFormat.JPEG, 88, o); } catch (IOException e) { /* se queda sin imagen */ } } else f.delete();
        }
        AppWidgetManager a = AppWidgetManager.getInstance(m); int[] ids = a == null ? new int[0] : a.getAppWidgetIds(new ComponentName(m, Widget.class)); if (ids.length > 0) pintar(m, a, ids);
    }
    private static File foto(Context c) { return new File(c.getFilesDir(), "widget.jpg"); }
    // Los widgets tienen un límite de memoria: 300 puntos alcanzan de sobra.
    private static Bitmap cuadrada(Bitmap b) { int l = Math.min(b.getWidth(), b.getHeight()); return Bitmap.createScaledBitmap(Bitmap.createBitmap(b, (b.getWidth() - l) / 2, (b.getHeight() - l) / 2, l, l), 300, 300, true); }

    private static Bitmap redonda(Bitmap b) {
        if (b == null) return null; Bitmap r = Bitmap.createBitmap(b.getWidth(), b.getHeight(), Bitmap.Config.ARGB_8888); Paint p = new Paint(Paint.ANTI_ALIAS_FLAG); p.setShader(new BitmapShader(b, Shader.TileMode.CLAMP, Shader.TileMode.CLAMP));
        float e = b.getWidth() * .1f; new Canvas(r).drawRoundRect(0, 0, b.getWidth(), b.getHeight(), e, e, p); return r;
    }

    @Override public void onUpdate(Context c, AppWidgetManager a, int[] ids) { pintar(c, a, ids); }
    @Override public void onAppWidgetOptionsChanged(Context c, AppWidgetManager a, int id, Bundle o) { if (Build.VERSION.SDK_INT < 31) pintar(c, a, new int[] { id }); } // desde Android 12 elige el sistema

    private static void pintar(Context c, AppWidgetManager a, int[] ids) {
        Bitmap f = BitmapFactory.decodeFile(foto(c).getPath()), r = redonda(f);
        if (Build.VERSION.SDK_INT >= 31) { Map<SizeF, RemoteViews> v = new LinkedHashMap<>(); for (int[] t : TAMANOS) v.put(new SizeF(t[0], t[1]), vista(c, t[2], f, r)); a.updateAppWidget(ids, new RemoteViews(v)); return; }
        for (int id : ids) { Bundle o = a.getAppWidgetOptions(id); int w = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MIN_WIDTH, 270), h = o.getInt(AppWidgetManager.OPTION_APPWIDGET_MAX_HEIGHT, 40), cual = TAMANOS[0][2]; for (int[] t : TAMANOS) if (w >= t[0] && h >= t[1]) cual = t[2]; a.updateAppWidget(id, vista(c, cual, f, r)); }
    }

    private static RemoteViews vista(Context c, int diseno, Bitmap f, Bitmap r) {
        Motor m = Motor.yo; SharedPreferences p = c.getSharedPreferences("widget", 0); RemoteViews v = new RemoteViews(c.getPackageName(), diseno); String t = p.getString("titulo", ""); boolean hay = !t.isEmpty(), suena = m != null && m.sonando && !m.cerrado, encima = diseno == R.layout.widget_chico || diseno == R.layout.widget_ancho;
        v.setTextViewText(R.id.w_titulo, hay ? t : "SimplyMusic"); if (!encima) v.setTextViewText(R.id.w_artista, hay ? p.getString("artista", "") : diseno == R.layout.widget_fila || diseno == R.layout.widget_grande ? "Toca para elegir música" : "Elige música");
        if (f != null && hay) { v.setImageViewBitmap(R.id.w_foto, encima ? f : r); v.setViewVisibility(R.id.w_foto, View.VISIBLE); v.setViewVisibility(R.id.w_nota, View.GONE); } else { v.setViewVisibility(R.id.w_foto, encima ? View.GONE : View.INVISIBLE); v.setViewVisibility(R.id.w_nota, View.VISIBLE); }
        int[] k = m == null ? Motor.leerColores(c) : m.coloresHoy(); boolean sobreFoto = encima && f != null && hay; int texto = sobreFoto ? Color.WHITE : k[2], acento = sobreFoto ? Color.WHITE : k[4], sobre = sobreFoto ? Color.BLACK : k[5];
        v.setInt(R.id.w_fondo, "setColorFilter", k[encima ? 0 : 1]); v.setTextColor(R.id.w_titulo, texto); v.setInt(R.id.w_nota, "setColorFilter", k[3]); if (encima) v.setViewVisibility(R.id.w_sombra, sobreFoto ? View.VISIBLE : View.GONE); else v.setTextColor(R.id.w_artista, k[3]);
        v.setInt(R.id.w_circulo, "setColorFilter", acento); v.setImageViewResource(R.id.w_tocar, suena ? R.drawable.pausa : R.drawable.tocar); v.setInt(R.id.w_tocar, "setColorFilter", sobre); v.setContentDescription(R.id.w_tocar, suena ? "Pausa" : "Reproducir");
        v.setOnClickPendingIntent(R.id.w_boton, toque(c, suena ? "pausa" : "tocar")); if (diseno != R.layout.widget_chico) { v.setInt(R.id.w_sig, "setColorFilter", texto); v.setOnClickPendingIntent(R.id.w_sig, toque(c, "sig")); }
        if (!encima) { v.setInt(R.id.w_ant, "setColorFilter", texto); v.setOnClickPendingIntent(R.id.w_ant, toque(c, "ant")); }
        v.setOnClickPendingIntent(android.R.id.background, PendingIntent.getActivity(c, 9, new Intent(c, Pantalla.class), PendingIntent.FLAG_IMMUTABLE)); return v;
    }
    private static PendingIntent toque(Context c, String orden) { return PendingIntent.getActivity(c, orden.hashCode(), new Intent(c, Toque.class).setAction(orden).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_NO_ANIMATION), PendingIntent.FLAG_IMMUTABLE); }

    /** Recibe el toque sin mostrar nada. Con la app viva obedece; si estaba cerrada, la abre y sigue con la última canción. */
    public static class Toque extends android.app.Activity {
        @Override protected void onCreate(Bundle b) {
            super.onCreate(b); String o = String.valueOf(getIntent().getAction());
            if (Motor.yo != null && Motor.yo.puedeSonar()) Motor.yo.orden(o); else startActivity(new Intent(this, Pantalla.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK).putExtra("tocar", o.equals("pausa") ? null : getSharedPreferences("widget", 0).getString("id", null)));
            finish();
        }
    }
}
