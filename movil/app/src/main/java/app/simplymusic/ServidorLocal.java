package app.simplymusic;

import android.content.Context;
import java.io.*;
import java.net.*;
import java.nio.charset.StandardCharsets;
import java.util.UUID;
import java.util.concurrent.*;

/** Sirve la página sin internet, las carátulas y la música, solo dentro del teléfono y con una clave que cambia cada vez. */
class ServidorLocal {
    private final Context ctx; private final Descargas descargas; private final ServerSocket puerto;
    private final String clave = UUID.randomUUID().toString().replace("-", "");
    private final ExecutorService hilos = Executors.newCachedThreadPool();

    ServidorLocal(Context ctx, Descargas descargas) throws IOException {
        this.ctx = ctx; this.descargas = descargas;
        puerto = new ServerSocket(0, 16, InetAddress.getByName("127.0.0.1"));
        Thread t = new Thread(() -> { while (true) try { Socket s = puerto.accept(); hilos.execute(() -> atender(s)); } catch (IOException e) { return; } }, "servidor"); t.setDaemon(true); t.start();
    }

    String base() { return "http://127.0.0.1:" + puerto.getLocalPort() + "/" + clave + "/"; }

    private void atender(Socket s) {
        try (Socket c = s) {
            c.setSoTimeout(15000);
            BufferedReader e = new BufferedReader(new InputStreamReader(c.getInputStream(), StandardCharsets.ISO_8859_1));
            String linea = e.readLine(), rango = null, l; if (linea == null) return;
            while ((l = e.readLine()) != null && !l.isEmpty()) if (l.toLowerCase().startsWith("range:")) rango = l.substring(6).trim();
            String[] p = linea.split(" "); OutputStream o = c.getOutputStream(); String pre = "/" + clave + "/";
            if (p.length < 2 || !p[1].startsWith(pre) || !(p[0].equals("GET") || p[0].equals("HEAD"))) { cabeza(o, "404 Not Found", "text/plain", 0, ""); return; }
            String ruta = p[1].substring(pre.length()); int q = ruta.indexOf('?'); if (q >= 0) ruta = ruta.substring(0, q);
            ruta = URLDecoder.decode(ruta.replace("+", "%2B"), "UTF-8"); boolean cuerpo = p[0].equals("GET");
            if (ruta.equals("local.html")) {
                ByteArrayOutputStream b = new ByteArrayOutputStream(); try (InputStream i = ctx.getAssets().open("web/local.html")) { copiar(i, b, Long.MAX_VALUE); }
                cabeza(o, "200 OK", "text/html; charset=utf-8", b.size(), ""); if (cuerpo) b.writeTo(o); return;
            }
            // Solo nombres sueltos: nunca se sale de las dos carpetas.
            String nombre = ruta.substring(ruta.lastIndexOf('/') + 1); boolean foto = ruta.equals(".simplymusic/caratulas/" + nombre);
            File f = foto ? new File(descargas.caratulas, nombre) : new File(descargas.carpeta, nombre);
            if (nombre.startsWith("..") || (!foto && !ruta.equals(nombre)) || !f.isFile()) { cabeza(o, "404 Not Found", "text/plain", 0, ""); return; }
            entregar(o, f, foto ? "image/jpeg" : "audio/mp4", rango, cuerpo, "");
        } catch (IOException | RuntimeException x) { /* el reproductor cortó la conexión: es normal al adelantar */ }
    }

    /** Entrega un archivo, completo o el pedazo que pida el reproductor. */
    static void entregar(OutputStream o, File f, String tipo, String rango, boolean cuerpo, String mas) throws IOException {
        long total = f.length(), a = 0, z = total - 1; boolean parte = false;
        if (rango != null && rango.startsWith("bytes=") && !rango.contains(",")) {
            String[] r = rango.substring(6).split("-", -1);
            try { if (r[0].isEmpty()) a = Math.max(0, total - Long.parseLong(r[1])); else { a = Long.parseLong(r[0]); if (!r[1].isEmpty()) z = Math.min(z, Long.parseLong(r[1])); } parte = true; } catch (RuntimeException x) { a = 0; z = total - 1; }
            if (parte && a > z) { cabeza(o, "416 Range Not Satisfiable", "text/plain", 0, mas + "Content-Range: bytes */" + total + "\r\n"); return; }
        }
        cabeza(o, parte ? "206 Partial Content" : "200 OK", tipo, z - a + 1, mas + "Accept-Ranges: bytes\r\n" + (parte ? "Content-Range: bytes " + a + "-" + z + "/" + total + "\r\n" : ""));
        if (cuerpo) try (FileInputStream i = new FileInputStream(f)) { i.getChannel().position(a); copiar(i, o, z - a + 1); }
    }

    static void cabeza(OutputStream o, String estado, String tipo, long largo, String extra) throws IOException {
        o.write(("HTTP/1.1 " + estado + "\r\nContent-Type: " + tipo + "\r\nContent-Length: " + largo + "\r\nConnection: close\r\nCache-Control: no-store\r\nX-Content-Type-Options: nosniff\r\n" + extra + "\r\n").getBytes(StandardCharsets.ISO_8859_1));
    }

    static void copiar(InputStream i, OutputStream o, long max) throws IOException {
        byte[] b = new byte[65536]; int n; while (max > 0 && (n = i.read(b, 0, (int) Math.min(b.length, max))) > 0) { o.write(b, 0, n); max -= n; }
        o.flush();
    }
}
