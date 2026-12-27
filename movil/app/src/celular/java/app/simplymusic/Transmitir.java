package app.simplymusic;

import android.content.Context;
import android.media.*;
import android.net.nsd.*;
import android.net.wifi.WifiManager;
import android.util.Log;
import java.util.*;
import org.json.*;

/** Busca Chromecast en la red Wi-Fi y conecta uno con la app. El protocolo está en Cast.java. */
class Transmitir implements Cast.Oyente {
    private static final String TIPO = "_googlecast._tcp";
    private final Motor motor; private final NsdManager red; private final WifiManager.WifiLock wifi; private Cast cast; private boolean buscando; private NsdManager.DiscoveryListener oido; private VolumeProvider volumen;
    private final Map<String, JSONObject> aparatos = new LinkedHashMap<>(); private final ArrayDeque<NsdServiceInfo> porVer = new ArrayDeque<>(); private boolean viendo;
    private final Runnable parar = this::dejarDeBuscar;

    Transmitir(Motor m) { motor = m; red = m.getSystemService(NsdManager.class); wifi = ((WifiManager) m.getSystemService(Context.WIFI_SERVICE)).createWifiLock(WifiManager.WIFI_MODE_FULL_HIGH_PERF, "SimplyMusic:cast"); wifi.setReferenceCounted(false); }

    boolean activo() { return cast != null && cast.conectado; }
    boolean orden(String o) { if (!activo() || !cast.hay) return false; cast.orden(o.equals("alternar") ? cast.jugando ? "pausa" : "tocar" : o); return true; }
    boolean irA(double s) { if (!activo() || !cast.hay) return false; cast.irA(s); return true; }
    void detener() { if (cast != null) cast.soltar(null); }

    void accion(JSONObject d) throws JSONException {
        switch (d.getString("que")) {
            case "buscar": buscar(); break;
            case "conectar": { JSONObject a = aparatos.get(d.getString("id")); if (a == null) { motor.mensaje("Ese aparato ya no está en la red."); break; } if (cast != null) cast.soltar(null); cast = new Cast(a.getString("nombre"), a.getString("host"), a.getInt("puerto"), this, motor.descargas::archivo, motor.descargas::foto); cast.conectar(); break; }
            case "soltar": if (cast != null) cast.soltar(null); break;
            case "cargar": if (cast != null) cast.cargar(fila(d), d.getInt("pos"), d.optDouble("seg", 0)); break;
            case "fila": if (cast != null) cast.cambiarFila(fila(d), d.getInt("pos")); break;
            case "ir": irA(d.getDouble("seg")); break; case "vol": if (cast != null) cast.volumen(d.getDouble("v")); break;
            default: orden(d.getString("que"));
        }
    }
    private static List<Cast.Cancion> fila(JSONObject d) throws JSONException { List<Cast.Cancion> f = new ArrayList<>(); JSONArray a = d.getJSONArray("canciones"); for (int i = 0; i < a.length(); i++) { JSONObject c = a.getJSONObject(i); f.add(new Cast.Cancion(c.getString("id"), c.optString("titulo"), c.optString("artista"))); } return f; }

    // --- Búsqueda: dura 12 segundos cada vez, solo cuando se abre algo donde se puede transmitir.
    private void buscar() {
        avisarAparatos(); motor.hilo.removeCallbacks(parar); motor.hilo.postDelayed(parar, 12000); if (buscando) return; buscando = true; Set<String> vistos = new HashSet<>();
        oido = new NsdManager.DiscoveryListener() {
            @Override public void onServiceFound(NsdServiceInfo i) { motor.hilo.post(() -> { vistos.add(i.getServiceName()); porVer.add(i); ver(); }); }
            @Override public void onServiceLost(NsdServiceInfo i) { motor.hilo.post(() -> { if (aparatos.remove(i.getServiceName()) != null) avisarAparatos(); }); }
            @Override public void onStartDiscoveryFailed(String t, int e) { Log.w("SimplyMusic", "buscar cast " + e); motor.hilo.post(() -> buscando = false); }
            @Override public void onDiscoveryStopped(String t) { motor.hilo.post(() -> { if (aparatos.keySet().retainAll(vistos)) avisarAparatos(); }); } // los que ya no contestaron
            @Override public void onDiscoveryStarted(String t) { } @Override public void onStopDiscoveryFailed(String t, int e) { }
        };
        try { red.discoverServices(TIPO, NsdManager.PROTOCOL_DNS_SD, oido); } catch (RuntimeException e) { Log.w("SimplyMusic", "buscar cast", e); buscando = false; }
    }
    private void dejarDeBuscar() { if (!buscando) return; buscando = false; try { red.stopServiceDiscovery(oido); } catch (RuntimeException e) { /* ya estaba detenida */ } }

    // Android solo resuelve uno a la vez.
    @SuppressWarnings("deprecation") private void ver() {
        if (viendo || porVer.isEmpty()) return; viendo = true;
        NsdManager.ResolveListener r = new NsdManager.ResolveListener() {
            @Override public void onResolveFailed(NsdServiceInfo i, int e) { motor.hilo.post(() -> { viendo = false; ver(); }); }
            @Override public void onServiceResolved(NsdServiceInfo i) { motor.hilo.post(() -> {
                viendo = false; try {
                    byte[] n = i.getAttributes().get("fn"), ca = i.getAttributes().get("ca"); int puede = 4; try { if (ca != null) puede = Integer.parseInt(new String(ca)); } catch (NumberFormatException e) { /* se asume que suena */ }
                    if (i.getHost() != null && (puede & 4) != 0) { aparatos.put(i.getServiceName(), new JSONObject().put("id", i.getServiceName()).put("nombre", n == null ? i.getServiceName() : new String(n, java.nio.charset.StandardCharsets.UTF_8)).put("host", i.getHost().getHostAddress()).put("puerto", i.getPort())); avisarAparatos(); } // 4: tiene salida de audio
                } catch (JSONException e) { /* no pasa con texto */ } ver();
            }); }
        };
        try { red.resolveService(porVer.poll(), r); } catch (RuntimeException e) { viendo = false; }
    }
    private void avisarAparatos() { try { JSONArray l = new JSONArray(); for (JSONObject a : aparatos.values()) l.put(new JSONObject().put("id", a.get("id")).put("nombre", a.get("nombre"))); motor.enviar(new JSONObject().put("tipo", "aparatos").put("lista", l)); } catch (JSONException e) { /* no pasa con texto */ } }

    /** La página se volvió a cargar: se le cuenta qué está sonando y con qué fila. */
    void repetir() { if (activo()) { conFila = true; cambio(cast); } }
    private boolean conFila;

    // --- Lo que cuenta el aparato (llega de otro hilo)
    @Override public void cambio(Cast c) { motor.hilo.post(() -> {
        if (c != cast || !c.conectado) return; Cast.Cancion x = c.actual();
        if (volumen == null) { wifi.acquire(); volumen = new VolumeProvider(VolumeProvider.VOLUME_CONTROL_ABSOLUTE, 20, (int) Math.round(c.vol * 20)) {
            @Override public void onSetVolumeTo(int v) { setCurrentVolume(v); if (cast != null) cast.volumen(v / 20.0); } @Override public void onAdjustVolume(int d) { onSetVolumeTo(Math.max(0, Math.min(20, getCurrentVolume() + d))); }
        }; motor.controles.setPlaybackToRemote(volumen); } else volumen.setCurrentVolume((int) Math.round(c.vol * 20)); // las teclas de volumen mueven el del aparato
        if (x != null && c.hay) motor.desdeCast(x.titulo, x.artista, motor.descargas.foto(x.id), c.jugando, c.ahora(), c.dura);
        try { JSONArray f = new JSONArray(); if (conFila) { conFila = false; for (Cast.Cancion y : c.fila) f.put(y.id); } motor.enviar(new JSONObject().put("tipo", "cast").put("fila", f).put("estado", "conectado").put("nombre", c.nombre).put("hay", c.hay).put("pos", c.pos).put("seg", c.ahora()).put("dura", c.dura).put("jugando", c.jugando).put("vol", c.vol)); } catch (JSONException e) { Log.w("SimplyMusic", "cast", e); }
    }); }
    @Override public void fin(Cast c, String motivo) { motor.hilo.post(() -> {
        if (c != cast) return; // era de un aparato anterior: ya se está usando otro
        cast = null; if (wifi.isHeld()) wifi.release(); if (volumen != null) { volumen = null; motor.controles.setPlaybackToLocal(new AudioAttributes.Builder().setUsage(AudioAttributes.USAGE_MEDIA).build()); } motor.finCast();
        try { motor.enviar(new JSONObject().put("tipo", "cast").put("estado", "suelto").put("motivo", motivo == null ? "" : motivo)); } catch (JSONException e) { /* no pasa con texto */ }
    }); }
}
