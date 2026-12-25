using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Text;
using System.Text.RegularExpressions;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using Microsoft.VisualBasic.FileIO;

// Carpeta de música: qué hay, qué falta y la fila de descargas. yt-dlp hace la descarga, sin la cuenta de nadie.
// Los archivos de la carpeta mandan; el registro (.simplymusic\registro.json) solo guarda nombres y playlists.
class Descargas
{
    public class Cancion { public string titulo = "", artista = "", dura = ""; public bool suelta; }
    public class Lista { public string titulo = ""; public List<string> ids = new List<string>(); public bool sinc; }
    public class Registro
    {
        public Dictionary<string, Cancion> canciones = new Dictionary<string, Cancion>();
        public Dictionary<string, Lista> playlists = new Dictionary<string, Lista>();
        public Dictionary<string, string> fallas = new Dictionary<string, string>();
    }

    static readonly Regex Id = new Regex(@"^[\w-]{11}$", RegexOptions.ECMAScript), IdLista = new Regex(@"^[\w-]{2,80}$", RegexOptions.ECMAScript);
    static readonly Regex EnArchivo = new Regex(@"^(?:(.*?) - )?(.*) \[([A-Za-z0-9_-]{11})\]\.m4a$");
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    readonly Queue<string> fila = new Queue<string>();
    readonly Random azar = new Random();
    readonly string programa; readonly Action<object> avisar;
    Registro reg = new Registro(); Dictionary<string, string> archivos = new Dictionary<string, string>();
    Process proceso; bool trabajando, cancelar; int total, hechas;
    public string Carpeta { get; private set; }
    public bool Ocupado { get { return trabajando; } }
    string Interna { get { return Path.Combine(Carpeta, ".simplymusic"); } }
    string Caratula(string id) { return Path.Combine(Interna, "caratulas", id + ".jpg"); }

    public Descargas(string programa, Action<object> avisar) { this.programa = programa; this.avisar = avisar; }

    public void Abrir(string carpeta)
    {
        Carpeta = carpeta; Directory.CreateDirectory(Path.Combine(Interna, "caratulas"));
        new DirectoryInfo(Interna).Attributes |= FileAttributes.Hidden;
        var f = Path.Combine(Interna, "registro.json"); reg = new Registro();
        if (File.Exists(f)) try { reg = json.Deserialize<Registro>(File.ReadAllText(f)) ?? reg; }
            catch (Exception) { File.Copy(f, f + ".danado", true); } // se reconstruye con los archivos
        Revisar();
    }

    void Guardar()
    {
        string f = Path.Combine(Interna, "registro.json"), t = f + ".nuevo";
        File.WriteAllText(t, json.Serialize(reg)); if (File.Exists(f)) File.Replace(t, f, null); else File.Move(t, f);
    }

    // Lee la carpeta y le cuenta a la interfaz lo que hay.
    public void Revisar()
    {
        archivos = new Dictionary<string, string>();
        foreach (var ruta in Directory.GetFiles(Carpeta, "*.m4a"))
        {
            var m = EnArchivo.Match(Path.GetFileName(ruta)); if (!m.Success) continue;
            var id = m.Groups[3].Value; archivos[id] = Path.GetFileName(ruta);
            if (!reg.canciones.ContainsKey(id)) reg.canciones[id] = new Cancion { titulo = m.Groups[2].Value, artista = m.Groups[1].Value, suelta = true };
        }
        avisar(new
        {
            tipo = "registro", carpeta = Carpeta, fallas = reg.fallas, playlists = reg.playlists,
            canciones = archivos.ToDictionary(a => a.Key, a => new { reg.canciones[a.Key].titulo, reg.canciones[a.Key].artista, reg.canciones[a.Key].dura, archivo = a.Value, caratula = File.Exists(Caratula(a.Key)) })
        });
    }

    static string Txt(Dictionary<string, object> d, string k) { object v; return d.TryGetValue(k, out v) ? v as string ?? "" : ""; }

    List<string> Anotar(object lista, bool suelta)
    {
        var ids = new List<string>();
        foreach (var d in ((System.Collections.IEnumerable)lista).OfType<Dictionary<string, object>>())
        {
            var id = Txt(d, "id"); if (!Id.IsMatch(id) || ids.Contains(id)) continue; ids.Add(id); Cancion c;
            if (!reg.canciones.TryGetValue(id, out c)) reg.canciones[id] = c = new Cancion();
            c.titulo = Txt(d, "titulo"); c.artista = Txt(d, "artista"); if (Txt(d, "dura") != "") c.dura = Txt(d, "dura"); c.suelta |= suelta;
        }
        return ids;
    }

    public void Bajar(object canciones) { Encolar(Anotar(canciones, true)); }

    public void Sincronizar(object playlists)
    {
        foreach (var p in ((System.Collections.IEnumerable)playlists).OfType<Dictionary<string, object>>())
        {
            var id = Txt(p, "id"); if (!IdLista.IsMatch(id)) continue;
            var ids = Anotar(p["canciones"], false); if (ids.Count == 0) continue; // una lista vacía nunca borra nada
            Lista l; var antes = reg.playlists.TryGetValue(id, out l) ? l.ids : new List<string>();
            reg.playlists[id] = new Lista { titulo = Txt(p, "titulo"), ids = ids, sinc = true };
            foreach (var x in antes.Except(ids).ToList()) Quitar(x);
            Encolar(ids);
        }
    }

    public void Soltar(string id) { Lista l; if (reg.playlists.TryGetValue(id, out l)) { l.sinc = false; Guardar(); Revisar(); } }

    public void Eliminar(string id) { Cancion c; if (reg.canciones.TryGetValue(id, out c)) { c.suelta = false; Quitar(id); Guardar(); Revisar(); } }

    // A la Papelera, y solo si nadie más la usa.
    void Quitar(string id)
    {
        Cancion c; string a;
        if (reg.playlists.Values.Any(l => l.ids.Contains(id)) || (reg.canciones.TryGetValue(id, out c) && c.suelta)) return;
        try
        {
            if (archivos.TryGetValue(id, out a) && File.Exists(Path.Combine(Carpeta, a))) FileSystem.DeleteFile(Path.Combine(Carpeta, a), UIOption.OnlyErrorDialogs, RecycleOption.SendToRecycleBin);
            File.Delete(Caratula(id)); reg.canciones.Remove(id);
        }
        catch (Exception x) { avisar(new { tipo = "mensaje", texto = "No pude quitar una canción: " + x.Message }); }
    }

    void Encolar(IEnumerable<string> ids)
    {
        foreach (var id in ids) if (!archivos.ContainsKey(id) && !fila.Contains(id)) { reg.fallas.Remove(id); fila.Enqueue(id); total++; }
        Guardar(); Revisar(); if (!trabajando) Trabajar();
    }

    public void Cancelar() { cancelar = true; fila.Clear(); Matar(); }

    public void Matar()
    {
        // yt-dlp abre un proceso hijo; se cierran los dos.
        if (proceso != null && !proceso.HasExited) Process.Start(new ProcessStartInfo("taskkill", "/T /F /PID " + proceso.Id) { CreateNoWindow = true, UseShellExecute = false }).WaitForExit(5000);
    }

    void Avance(string id, double por) { Cancion c; reg.canciones.TryGetValue(id, out c); avisar(new { tipo = "avance", activo = true, id, titulo = c == null ? "" : c.titulo, numero = hechas + 1, total, por }); }

    async void Trabajar()
    {
        if (fila.Count == 0) { total = 0; return; }
        trabajando = true; cancelar = false; hechas = 0; int buenas = 0, malas = 0; string alto = null;
        while (fila.Count > 0 && alto == null)
        {
            var id = fila.Dequeue();
            if (!archivos.ContainsKey(id))
            {
                Avance(id, 0); string error;
                try { error = await Una(id); if (error != null && error.Contains("403") && !cancelar) { await Task.Delay(8000); if (!cancelar) error = await Una(id); } } // el 403 suele ser pasajero
                catch (Exception x) { error = x.Message; alto = "No pude usar el descargador: " + x.Message; }
                if (cancelar) break;
                if (error == null) buenas++;
                else if (alto != null) { }
                else if (Regex.IsMatch(error, "not a bot|429|Too Many Requests", RegexOptions.IgnoreCase)) alto = "YouTube pidió una pausa. Espera unas horas antes de seguir descargando.";
                else if (Regex.IsMatch(error, "getaddrinfo|resolve|timed out|Connection|network", RegexOptions.IgnoreCase)) alto = "Se perdió la conexión. Las que faltan se ofrecerán después.";
                else if (Regex.IsMatch(error, "No space|Errno 28", RegexOptions.IgnoreCase)) alto = "Ya no hay espacio en el disco.";
                else { malas++; reg.fallas[id] = error; }
                Guardar(); Revisar(); hechas++;
                if (fila.Count > 0 && alto == null) await Task.Delay(azar.Next(2000, 5000)); // despacio a propósito
            }
            else hechas++;
        }
        fila.Clear(); trabajando = false; total = 0;
        avisar(new { tipo = "avance", activo = false });
        avisar(new { tipo = "mensaje", texto = alto ?? (cancelar ? "Descarga detenida." : buenas + (buenas == 1 ? " canción descargada" : " canciones descargadas") + (malas > 0 ? "; " + malas + (malas == 1 ? " no está disponible." : " no están disponibles.") : ".")) });
    }

    static string Cita(string s) { s = s.Replace("\"", ""); return "\"" + s + (s.EndsWith("\\") ? "\\" : "") + "\""; }

    static string Limpio(string s, int max)
    {
        var b = new StringBuilder(); foreach (var c in s) b.Append(Path.GetInvalidFileNameChars().Contains(c) ? ' ' : c);
        var r = Regex.Replace(b.ToString(), @"\s+", " ").Trim(); return r.Length > max ? r.Substring(0, max).Trim() : r;
    }

    async Task<string> Una(string id)
    {
        var c = reg.canciones[id]; var artista = Limpio(Regex.Split(c.artista, " • ")[0], 60); var titulo = Limpio(c.titulo, 90);
        var nombre = ((artista == "" ? "" : artista + " - ") + titulo).Replace("%", "%%") + " [" + id + "]";
        var args = string.Join(" ", new[] {
            "--ignore-config --no-playlist --newline --encoding utf-8 --js-runtimes node --windows-filenames",
            "-f \"ba[ext=m4a]/ba\" -x --audio-format m4a --embed-metadata --write-thumbnail --convert-thumbnails jpg --embed-thumbnail",
            "--progress-template \"download:P|%(progress._percent_str)s\"",
            "-P", Cita("home:" + Carpeta), "-P", Cita("temp:" + Path.Combine(Interna, "temp")),
            "-o", Cita(nombre + ".%(ext)s"), "-o", Cita("thumbnail:.simplymusic/caratulas/" + id + ".%(ext)s"),
            "--", "https://music.youtube.com/watch?v=" + id });
        proceso = Process.Start(new ProcessStartInfo(programa, args) { UseShellExecute = false, CreateNoWindow = true, RedirectStandardOutput = true, RedirectStandardError = true, StandardOutputEncoding = Encoding.UTF8, StandardErrorEncoding = Encoding.UTF8 });
        var errores = proceso.StandardError.ReadToEndAsync(); string l;
        while ((l = await proceso.StandardOutput.ReadLineAsync()) != null)
        {
            double p; if (l.StartsWith("P|") && double.TryParse(l.Substring(2).Trim().TrimEnd('%'), System.Globalization.NumberStyles.Float, System.Globalization.CultureInfo.InvariantCulture, out p)) Avance(id, p);
        }
        var e = await errores; await Task.Run(() => proceso.WaitForExit());
        if (Directory.GetFiles(Carpeta, "*[" + id + "].m4a").Length > 0) return null;
        return e.Split('\n').Select(x => x.Trim()).LastOrDefault(x => x.StartsWith("ERROR")) ?? "ERROR sin detalle (código " + proceso.ExitCode + ")";
    }
}
