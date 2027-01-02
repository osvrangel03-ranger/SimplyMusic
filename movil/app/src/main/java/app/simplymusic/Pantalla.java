package app.simplymusic;

import android.Manifest;
import android.app.*;
import android.content.*;
import android.content.pm.PackageManager;
import android.content.res.Configuration;
import android.graphics.*;
import android.net.Uri;
import android.os.*;
import android.provider.DocumentsContract;
import android.view.*;
import android.widget.*;
import java.io.*;
import java.nio.charset.StandardCharsets;
import java.util.*;
import android.webkit.WebView;

public class Pantalla extends Activity {
    private WebView vista; private FrameLayout marco; private Motor motor;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); motor = Motor.yo; motor.pantalla = this; if (b == null) motor.seguir(getIntent().getStringExtra("tocar")); motor.arrancar();
        marco = new FrameLayout(this); setContentView(marco);
        getWindow().setStatusBarColor(Color.TRANSPARENT); getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false); getWindow().setNavigationBarContrastEnforced(false);
            // Deja libres la barra de estado, la de gestos, la cámara y el teclado.
            marco.setOnApplyWindowInsetsListener((v, i) -> { Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; });
        }
        ponerWeb(); colores();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, motor::atras);
            if (!Motor.TV && checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 1);
        }
    }

    // El icono elegido se pone al salir a la pantalla de inicio; no al apagar la pantalla ni al abrir otra app desde aquí.
    private boolean afuera; @Override protected void onResume() { super.onResume(); afuera = false; motor.reabrir(); }
    @Override protected void onPause() { super.onPause(); motor.guardarSesion(); }
    @Override protected void onStop() { super.onStop(); if (!afuera && !isChangingConfigurations() && getSystemService(PowerManager.class).isInteractive()) motor.aplicarIcono(); }
    @Override public void startActivityForResult(Intent i, int cual, Bundle o) { afuera = true; super.startActivityForResult(i, cual, o); }
    @Override public void onBackPressed() { motor.atras(); } // Android 12 y anteriores
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); colores(); }
    @Override protected void onDestroy() { if (motor.pantalla == this) motor.pantalla = null; if (quitarWeb()) motor.sinVentana(); if (isFinishing() && !motor.cambiandoIcono()) motor.detener(); super.onDestroy(); } // si solo Android la recicla, la música sigue

    // Arriba queda la barra de estado y abajo la de gestos: cada una toma el color de lo que tiene junto.
    void colores() {
        int[] k = motor.coloresHoy(); int f = k[0]; marco.setBackground(new android.graphics.drawable.GradientDrawable(android.graphics.drawable.GradientDrawable.Orientation.TOP_BOTTOM, new int[] { f, f, k[1], k[1] })); View d = getWindow().getDecorView();
        int claras = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR, u = d.getSystemUiVisibility(); d.setSystemUiVisibility(motor.oscuro ? u & ~claras : u | claras);
        if (Build.VERSION.SDK_INT < 30) { getWindow().setStatusBarColor(f); getWindow().setNavigationBarColor(k[1]); }
    }

    @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); motor.seguir(i.getStringExtra("tocar")); }

    // --- Televisión
    void teclado() { if (vista == null) return; vista.requestFocus(); getSystemService(android.view.inputmethod.InputMethodManager.class).showSoftInput(vista, 0); }
    @Override public boolean dispatchKeyEvent(KeyEvent e) {
        if (!Motor.TV) return super.dispatchKeyEvent(e); String o = null;
        switch (e.getKeyCode()) { case KeyEvent.KEYCODE_MEDIA_PLAY_PAUSE: o = "alternar"; break; case KeyEvent.KEYCODE_MEDIA_PLAY: o = "tocar"; break; case KeyEvent.KEYCODE_MEDIA_PAUSE: case KeyEvent.KEYCODE_MEDIA_STOP: o = "pausa"; break; case KeyEvent.KEYCODE_MEDIA_NEXT: o = "sig"; break; case KeyEvent.KEYCODE_MEDIA_PREVIOUS: o = "ant"; break; }
        if (o != null) { if (e.getAction() == KeyEvent.ACTION_DOWN && e.getRepeatCount() == 0) motor.orden(o); return true; }
        // En la pantalla de Google no está nuestra interfaz: las flechas pasan de un campo a otro, como la tecla Tab.
        if (!motor.enNuestra) { int c = e.getKeyCode(); boolean baja = c == KeyEvent.KEYCODE_DPAD_DOWN || c == KeyEvent.KEYCODE_DPAD_RIGHT, sube = c == KeyEvent.KEYCODE_DPAD_UP || c == KeyEvent.KEYCODE_DPAD_LEFT;
            if (baja || sube) return super.dispatchKeyEvent(new KeyEvent(e.getDownTime(), e.getEventTime(), e.getAction(), KeyEvent.KEYCODE_TAB, e.getRepeatCount(), sube ? KeyEvent.META_SHIFT_ON | KeyEvent.META_SHIFT_LEFT_ON : 0)); }
        return super.dispatchKeyEvent(e);
    }

    /** Para ver también la música bajada antes de reinstalar la app. */
    void permisoMusica() {
        List<String> p = new ArrayList<>();
        if (Build.VERSION.SDK_INT >= 33) p.add(Manifest.permission.READ_MEDIA_AUDIO); else p.add(Manifest.permission.READ_EXTERNAL_STORAGE);
        if (Build.VERSION.SDK_INT <= 29) p.add(Manifest.permission.WRITE_EXTERNAL_STORAGE);
        p.removeIf(x -> checkSelfPermission(x) == PackageManager.PERMISSION_GRANTED); if (!p.isEmpty()) requestPermissions(p.toArray(new String[0]), 2);
    }
    @Override public void onRequestPermissionsResult(int cual, String[] p, int[] r) { if (cual == 2) motor.descargas.revisar(); }

    void abrirCarpeta() {
        Uri u = DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Music/" + getString(R.string.nombre));
        try { startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, DocumentsContract.Document.MIME_TYPE_DIR).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); }
        catch (RuntimeException e) { Toast.makeText(this, "Ábrela desde Mis archivos: Música, " + getString(R.string.nombre), Toast.LENGTH_LONG).show(); }
    }
    /** Muestra la página que lleva el motor. También se usa al cambiar de modo, cuando la página es nueva. */
    void ponerWeb() {
        quitarWeb(); vista = motor.web; if (vista == null) return; ((MutableContextWrapper) vista.getContext()).setBaseContext(this); motor.conVentana();
        marco.addView(vista, 0); vista.requestFocus();
    }
    private boolean quitarWeb() { boolean mia = vista != null && vista.getParent() == marco; if (mia) { marco.removeView(vista); ((MutableContextWrapper) vista.getContext()).setBaseContext(motor); } vista = null; return mia; }
    void compartir(String url, String titulo) { startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, url).putExtra(Intent.EXTRA_SUBJECT, titulo), null)); }

    private String porExportar;
    void exportar(String nombre, String texto) { porExportar = texto; elegir(new Intent(Intent.ACTION_CREATE_DOCUMENT).setType("application/json").putExtra(Intent.EXTRA_TITLE, nombre), 3); }
    void importar() { elegir(new Intent(Intent.ACTION_OPEN_DOCUMENT).setType("*/*"), 4); } // no todos los celulares reconocen .json
    private void elegir(Intent i, int cual) { try { startActivityForResult(i.addCategory(Intent.CATEGORY_OPENABLE), cual); } catch (ActivityNotFoundException e) { motor.mensaje("Este celular no tiene una app de archivos."); } }
    @Override protected void onActivityResult(int cual, int r, Intent d) {
        super.onActivityResult(cual, r, d); if (r != RESULT_OK || d == null || d.getData() == null) return; Uri u = d.getData(); String sale = porExportar;
        new Thread(() -> {
            try {
                if (cual == 3 && sale != null) { try (OutputStream o = getContentResolver().openOutputStream(u, "wt")) { o.write(sale.getBytes(StandardCharsets.UTF_8)); } motor.mensaje("Copia guardada."); }
                else if (cual == 3) motor.mensaje("No pude guardar la copia. Inténtalo otra vez."); // Android cerró la app mientras se elegía la carpeta
                else if (cual == 4) try (InputStream e = getContentResolver().openInputStream(u)) {
                    ByteArrayOutputStream b = new ByteArrayOutputStream(); byte[] t = new byte[65536]; int n; while ((n = e.read(t)) > 0 && b.size() < 20000000) b.write(t, 0, n);
                    motor.enviar(new org.json.JSONObject().put("tipo", "importado").put("texto", new String(b.toByteArray(), StandardCharsets.UTF_8)));
                }
            } catch (Exception e) { motor.mensaje(cual == 3 ? "No pude guardar la copia." : "No pude leer ese archivo."); }
        }).start();
    }
    void fallo(String t) { new AlertDialog.Builder(this).setTitle("SimplyMusic").setMessage(t).setPositiveButton("Entendido", null).show(); }
}
