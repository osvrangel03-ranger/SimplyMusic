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
import java.util.*;
import org.mozilla.geckoview.GeckoView;

public class Pantalla extends Activity {
    private GeckoView vista; private FrameLayout marco; private Motor motor;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b); motor = Motor.yo; motor.pantalla = this; boolean primera = motor.sesion == null; motor.arrancar();
        marco = new FrameLayout(this); vista = new GeckoView(this); marco.addView(vista); setContentView(marco);
        getWindow().setStatusBarColor(Color.TRANSPARENT); getWindow().setNavigationBarColor(Color.TRANSPARENT);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false); getWindow().setNavigationBarContrastEnforced(false);
            // Deja libres la barra de estado, la de gestos, la cámara y el teclado.
            marco.setOnApplyWindowInsetsListener((v, i) -> { Insets s = i.getInsets(WindowInsets.Type.systemBars() | WindowInsets.Type.displayCutout() | WindowInsets.Type.ime()); v.setPadding(s.left, s.top, s.right, s.bottom); return WindowInsets.CONSUMED; });
        }
        if (primera) vista.coverUntilFirstPaint(motor.oscuro ? Color.BLACK : Color.WHITE); // solo aquí: después dejaría la pantalla tapada
        vista.setSession(motor.sesion); colores();
        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, motor::atras);
            if (checkSelfPermission(Manifest.permission.POST_NOTIFICATIONS) != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] { Manifest.permission.POST_NOTIFICATIONS }, 1);
        }
    }

    @Override public void onBackPressed() { motor.atras(); } // Android 12 y anteriores
    @Override public void onConfigurationChanged(Configuration c) { super.onConfigurationChanged(c); colores(); }
    @Override protected void onDestroy() { if (motor.pantalla == this) motor.pantalla = null; vista.releaseSession(); if (isFinishing()) motor.detener(); super.onDestroy(); } // si solo Android la recicla, la música sigue

    void colores() {
        int f = motor.oscuro ? Color.BLACK : Color.WHITE; marco.setBackgroundColor(f); View d = getWindow().getDecorView();
        int claras = View.SYSTEM_UI_FLAG_LIGHT_STATUS_BAR | View.SYSTEM_UI_FLAG_LIGHT_NAVIGATION_BAR, u = d.getSystemUiVisibility(); d.setSystemUiVisibility(motor.oscuro ? u & ~claras : u | claras);
        if (Build.VERSION.SDK_INT < 30) { getWindow().setStatusBarColor(f); getWindow().setNavigationBarColor(f); }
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
        Uri u = DocumentsContract.buildDocumentUri("com.android.externalstorage.documents", "primary:Music/SimplyMusic");
        try { startActivity(new Intent(Intent.ACTION_VIEW).setDataAndType(u, DocumentsContract.Document.MIME_TYPE_DIR).addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION)); }
        catch (RuntimeException e) { Toast.makeText(this, "Ábrela desde Mis archivos: Música, SimplyMusic", Toast.LENGTH_LONG).show(); }
    }
    void fallo(String t) { new AlertDialog.Builder(this).setTitle("SimplyMusic").setMessage(t).setPositiveButton("Entendido", null).show(); }
}
