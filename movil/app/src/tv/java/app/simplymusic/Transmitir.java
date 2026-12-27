package app.simplymusic;

import org.json.JSONObject;

/** La televisión no transmite a otros aparatos. */
class Transmitir {
    Transmitir(Motor m) { }
    boolean activo() { return false; } boolean orden(String o) { return false; } boolean irA(double s) { return false; } void detener() { } void repetir() { } void accion(JSONObject d) { }
}
