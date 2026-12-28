package app.simplymusic;

import android.app.*;
import android.content.*;
import android.content.pm.ServiceInfo;
import android.graphics.drawable.Icon;
import android.os.*;
import android.util.Log;

/** Mantiene viva la app con la pantalla apagada y muestra los controles. Se apaga sola tras 10 minutos en pausa. */
public class Fondo extends Service {
    private static Fondo yo; private static boolean pedido; private final Handler hilo = new Handler(Looper.getMainLooper()); private final Runnable apagar = this::apagarse; private boolean esperando;

    static void poner(Motor m) {
        if (yo != null) { if (!m.cerrado || m.descargando) yo.pintar(); else if (!m.sonando) yo.apagarse(); return; }
        if (pedido || !(m.sonando || m.descargando)) return;
        try { m.startForegroundService(new Intent(m, Fondo.class)); pedido = true; } catch (RuntimeException e) { Log.w("SimplyMusic", "servicio", e); } // Android no deja arrancarlo desde el fondo
    }

    @Override public IBinder onBind(Intent i) { return null; }
    @Override public int onStartCommand(Intent i, int f, int id) {
        yo = this; pedido = false; if (Motor.yo == null) { stopSelf(); return START_NOT_STICKY; }
        String a = i == null ? null : i.getAction(); pintar(); if (a != null) Motor.yo.orden(a); else if (Motor.yo.cerrado) poner(Motor.yo); return START_NOT_STICKY;
    }

    private void pintar() {
        Motor m = Motor.yo; Notification n = aviso(m);
        try {
            if (Build.VERSION.SDK_INT >= 29) {
                int tipo = m.descargando ? ServiceInfo.FOREGROUND_SERVICE_TYPE_DATA_SYNC : 0; if (m.hayMusica() || !m.descargando) tipo |= ServiceInfo.FOREGROUND_SERVICE_TYPE_MEDIA_PLAYBACK;
                startForeground(1, n, tipo);
            } else startForeground(1, n);
        } catch (RuntimeException e) { Log.w("SimplyMusic", "primer plano", e); getSystemService(NotificationManager.class).notify(1, n); }
        if (m.sonando || m.descargando) { hilo.removeCallbacks(apagar); esperando = false; } else if (!esperando) { esperando = true; hilo.postDelayed(apagar, 600000); }
    }

    private void apagarse() { if (yo == this) yo = null; hilo.removeCallbacks(apagar); stopForeground(STOP_FOREGROUND_REMOVE); stopSelf(); }
    /** Se deslizó la app en la lista de recientes. */
    @Override public void onTaskRemoved(Intent i) { if (Motor.yo != null && !Motor.yo.cambiandoIcono()) Motor.yo.detener(); }
    // Android 15 limita las descargas en segundo plano a 6 horas al día.
    @Override public void onTimeout(int id, int tipo) { if (Motor.yo != null && Motor.yo.descargas != null) Motor.yo.descargas.cancelar(); if (Motor.yo == null || !Motor.yo.sonando) apagarse(); }
    @Override public void onDestroy() { if (yo == this) yo = null; hilo.removeCallbacks(apagar); super.onDestroy(); }

    private Notification.Action boton(int icono, String nombre, String orden) {
        return new Notification.Action.Builder(Icon.createWithResource(this, icono), nombre, PendingIntent.getService(this, orden.hashCode(), new Intent(this, Fondo.class).setAction(orden), PendingIntent.FLAG_IMMUTABLE)).build();
    }

    private Notification aviso(Motor m) {
        Notification.Builder b = new Notification.Builder(this, Motor.CANAL).setSmallIcon(R.drawable.nota).setOngoing(m.sonando || m.descargando).setShowWhen(false).setVisibility(Notification.VISIBILITY_PUBLIC)
            .setContentIntent(PendingIntent.getActivity(this, 0, new Intent(this, Ventana.class), PendingIntent.FLAG_IMMUTABLE));
        if (!m.hayMusica()) return b.setContentTitle("SimplyMusic").setContentText(m.descargando ? m.textoDescarga : "Listo").build();
        b.setDeleteIntent(PendingIntent.getBroadcast(this, 1, new Intent(Motor.CERRAR).setPackage(getPackageName()), PendingIntent.FLAG_IMMUTABLE));
        b.setContentTitle(m.titulo).setContentText(m.artista); if (m.descargando) b.setSubText(m.textoDescarga); if (m.caratula != null) b.setLargeIcon(m.caratula);
        b.addAction(boton(R.drawable.ant, "Anterior", "ant")); b.addAction(m.sonando ? boton(R.drawable.pausa, "Pausa", "pausa") : boton(R.drawable.tocar, "Reproducir", "tocar")); b.addAction(boton(R.drawable.sig, "Siguiente", "sig"));
        return b.setStyle(new Notification.MediaStyle().setMediaSession(m.controles.getSessionToken()).setShowActionsInCompactView(0, 1, 2)).build();
    }
}
