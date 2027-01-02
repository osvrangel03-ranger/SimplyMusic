using System;
using System.Collections.Generic;
using System.Diagnostics;
using System.IO;
using System.Linq;
using System.Runtime.InteropServices;
using System.Threading;
using System.Threading.Tasks;
using System.Web.Script.Serialization;
using System.Windows;
using System.Windows.Interop;
using System.Windows.Media;
using Microsoft.Web.WebView2.Core;
using Microsoft.Web.WebView2.Wpf;
using Forms = System.Windows.Forms;

// La ventana. La interfaz está en interfaz.js y la limpieza de la página en pagina.js.
class SimplyMusic : Window
{
#if BETA
    const string Nombre = "SimplyMusic Beta"; // la experimental vive aparte de la estable
#else
    const string Nombre = "SimplyMusic";
#endif
    const string Inicio = "https://music.youtube.com/", Local = "https://app.simplymusic.test/", Musica = "descargas.simplymusic.test";
    static readonly string Carpeta = AppDomain.CurrentDomain.BaseDirectory;
    static readonly string[] Anuncios = {
        "*://*.doubleclick.net/*", "*://*.googlesyndication.com/*", "*://*.googleadservices.com/*",
        "*://*.google-analytics.com/*", "*://*.googletagmanager.com/*",
        "*://*.youtube.com/pagead/*", "*://*.youtube.com/api/stats/ads*" };
    // Peticiones que cambian la cuenta. En Modo Simply se bloquean todas.
    static readonly string[] Cambios = {
        "*://*.youtube.com/youtubei/v1/like/*", "*://*.youtube.com/youtubei/v1/browse/edit_playlist*",
        "*://*.youtube.com/youtubei/v1/playlist/*", "*://*.youtube.com/youtubei/v1/subscription/*",
        "*://*.youtube.com/youtubei/v1/feedback*", "*://*.youtube.com/youtubei/v1/music/delete*",
        "*://upload.youtube.com/*" };
    // Lo único que se deja pasar en Modo YT: me gusta, guardar, y crear, editar o eliminar playlists. La interfaz solo lo pide cuando se toca esa opción.
    static readonly string[] EnModoYT = { "/youtubei/v1/like/", "/youtubei/v1/browse/edit_playlist", "/youtubei/v1/playlist/", "/youtubei/v1/feedback" };

    [DllImport("dwmapi.dll")] static extern int DwmSetWindowAttribute(IntPtr h, int a, ref int v, int n);

    WebView2 web = new WebView2 { DefaultBackgroundColor = System.Drawing.Color.Black }; CoreWebView2Environment entorno; bool noche = true; string colorFondo, colorPanel;
    readonly JavaScriptSerializer json = new JavaScriptSerializer { MaxJsonLength = int.MaxValue };
    readonly string salida, guion, perfil, archivoTema, archivoAjustes, archivoBiblioteca; readonly bool sinRed;
    Dictionary<string, object> ajustes = new Dictionary<string, object>(); Descargas descargas;

    SimplyMusic(string[] args)
    {
        int i = Array.IndexOf(args, "--prueba");
        if (i >= 0) { salida = args[i + 1]; guion = args[i + 2]; }
        perfil = salida != null ? salida + "-perfil" : Path.Combine(Carpeta, "datos"); archivoTema = Path.Combine(perfil, "tema.txt");
        archivoAjustes = Path.Combine(perfil, "ajustes.json"); archivoBiblioteca = Path.Combine(perfil, "biblioteca.json"); sinRed = args.Contains("--sin-internet");
        if (File.Exists(archivoAjustes)) try { ajustes = json.Deserialize<Dictionary<string, object>>(File.ReadAllText(archivoAjustes)) ?? ajustes; } catch (Exception) { }
        Title = Nombre; Width = 1180; Height = 760; MinWidth = 760; MinHeight = 480;
        Content = web; { var t = File.Exists(archivoTema) ? File.ReadAllText(archivoTema).Split(' ') : new[] { "oscuro" }; if (t.Length > 2) { colorFondo = t[1]; colorPanel = t[2]; } Tema(t[0] != "claro"); }
        PonerIcono();

        // Minimizada se queda en la barra de tareas: la música sigue, pero deja de dibujar para gastar menos.
        StateChanged += (s, e) => web.Visibility = WindowState == WindowState.Minimized ? Visibility.Hidden : Visibility.Visible;
        Closed += (s, e) => { if (descargas != null) descargas.Matar(); };
        Loaded += async (s, e) => { try { await Arrancar(); if (salida != null) await Probar(); } catch (Exception x) { Error(x); } };
    }

    // La barra de título y el fondo toman el color de la interfaz, también antes de que cargue.
    void Tema(bool oscura)
    {
        noche = oscura;
        int oscuro = noche ? 1 : 0, fondo = Windows(Tono(colorPanel, noche ? "#121212" : "#f3f3f3")), letra = noche ? 0xF2F2F2 : 0x111111; var h = new WindowInteropHelper(this).EnsureHandle();
        DwmSetWindowAttribute(h, 20, ref oscuro, 4); DwmSetWindowAttribute(h, 35, ref fondo, 4); DwmSetWindowAttribute(h, 36, ref letra, 4);
        var f = Tono(colorFondo, noche ? "#000000" : "#ffffff"); Background = new SolidColorBrush(Color.FromRgb(f.R, f.G, f.B)); web.DefaultBackgroundColor = f;
    }
    static System.Drawing.Color Tono(string c, string siNo) { return System.Drawing.ColorTranslator.FromHtml(c != null && System.Text.RegularExpressions.Regex.IsMatch(c, "^#[0-9a-f]{6}$") ? c : siNo); }
    static int Windows(System.Drawing.Color c) { return c.R | c.G << 8 | c.B << 16; }

    // --- Icono de la app: la ventana, Inicio, el escritorio y la barra de tareas. Cada icono es un archivo de "iconos": Windows recuerda el dibujo
    // por su ruta, y por eso el de los accesos directos no se actualiza si solo cambia el .exe.
    const string DIBUJO = "-cassette.ico"; // si cambia el dibujo, cambia también este nombre aquí y en compilar.ps1
    static readonly string[] Iconos = { "principal", "azul", "verde", "morado", "naranja", "rojo", "negro" };
    [DllImport("shell32.dll", CharSet = CharSet.Unicode)] static extern void SHChangeNotify(int que, uint como, string a, IntPtr b);
    string IconoElegido { get { var i = Ajuste("icono"); return Iconos.Contains(i) ? i : "principal"; } }
    void PonerIcono()
    {
        var ico = Path.Combine(Carpeta, "iconos", IconoElegido + DIBUJO); if (!File.Exists(ico)) return;
        try { Icon = System.Windows.Media.Imaging.BitmapFrame.Create(new Uri(ico), System.Windows.Media.Imaging.BitmapCreateOptions.None, System.Windows.Media.Imaging.BitmapCacheOption.OnLoad); } catch (Exception) { }
        var datos = Environment.GetFolderPath(Environment.SpecialFolder.ApplicationData); // en las pruebas no se tocan los accesos reales
        var donde = salida != null ? new[] { salida + "-accesos" } : new[] { Environment.GetFolderPath(Environment.SpecialFolder.Programs), Environment.GetFolderPath(Environment.SpecialFolder.DesktopDirectory), Path.Combine(datos, @"Microsoft\Internet Explorer\Quick Launch\User Pinned\TaskBar") };
        var hilo = new Thread(() => { try { lock (Iconos) foreach (var d in donde.Where(Directory.Exists)) foreach (var f in Directory.GetFiles(d, "*.lnk")) if (ico.EndsWith("\\" + IconoElegido + DIBUJO)) Acceso(f, ico); } catch (Exception) { } }); hilo.SetApartmentState(ApartmentState.STA); hilo.IsBackground = true; hilo.Start();
    }
    // Solo se cambian los accesos que abren esta misma copia de la app.
    static void Acceso(string f, string ico)
    {
        try
        {
            var t = Type.GetTypeFromProgID("WScript.Shell"); var sh = Activator.CreateInstance(t); var a = t.InvokeMember("CreateShortcut", System.Reflection.BindingFlags.InvokeMethod, null, sh, new object[] { f });
            Func<string, string> lee = k => (string)a.GetType().InvokeMember(k, System.Reflection.BindingFlags.GetProperty, null, a, null);
            if (!string.Equals(lee("TargetPath"), System.Reflection.Assembly.GetExecutingAssembly().Location, StringComparison.OrdinalIgnoreCase) || string.Equals(lee("IconLocation"), ico + ",0", StringComparison.OrdinalIgnoreCase)) return;
            a.GetType().InvokeMember("IconLocation", System.Reflection.BindingFlags.SetProperty, null, a, new object[] { ico + ",0" }); a.GetType().InvokeMember("Save", System.Reflection.BindingFlags.InvokeMethod, null, a, null);
            SHChangeNotify(0x2000, 5, f, IntPtr.Zero); // este archivo cambió
        }
        catch (Exception) { } // un acceso que no se puede leer o escribir se queda como está
    }

    void Mostrar() { if (WindowState == WindowState.Minimized) SystemCommands.RestoreWindow(this); Activate(); }

    void Error(Exception x)
    {
        if (salida != null) { File.AppendAllText(salida + ".log", "ERROR " + x + "\n"); Close(); }
        else MessageBox.Show(x.Message, Nombre);
    }

    string Ajuste(string k) { object v; return ajustes.TryGetValue(k, out v) ? v as string : null; }
    void Ajustar(string k, string v) { ajustes[k] = v; File.WriteAllText(archivoAjustes, json.Serialize(ajustes)); }
    void Enviar(object o) { if (web.CoreWebView2 != null) web.CoreWebView2.PostWebMessageAsJson(json.Serialize(o)); }

    void AbrirCarpeta(string ruta)
    {
        var c = web.CoreWebView2; c.ClearVirtualHostNameToFolderMapping(Musica); descargas.Abrir(ruta);
        c.SetVirtualHostNameToFolderMapping(Musica, ruta, CoreWebView2HostResourceAccessKind.Allow);
    }

    // Playlists y Me gusta de la app. El programa solo guarda el texto; la interfaz lo entiende.
    void GuardarBiblioteca(string texto)
    {
        var t = archivoBiblioteca + ".nuevo"; File.WriteAllText(t, texto);
        if (File.Exists(archivoBiblioteca)) File.Replace(t, archivoBiblioteca, archivoBiblioteca + ".anterior"); else File.Move(t, archivoBiblioteca);
    }

    // "yt", "simply" o vacío si todavía no se elige.
    string Modo { get { return Ajuste("modo") ?? ""; } }

    // Cada modo es un perfil distinto del navegador: el de Simply nunca ve la sesión de Google, y la de YT se queda guardada en el suyo.
    async Task CambiarModo(string modo, bool cerrar)
    {
        if (modo != "yt" && modo != "simply") return;
        if (cerrar) await web.CoreWebView2.Profile.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.Cookies);
        Ajustar("modo", modo); var antes = web; web = new WebView2(); Tema(noche); Content = web; antes.Dispose(); Title = Nombre;
        await Arrancar(modo == "yt" ? "#smentrar=1" : "");
    }
    async void Seguro(Func<Task> f) { try { await f(); } catch (Exception x) { Error(x); } }

    static bool Permitida(string dir) { Uri u; return Uri.TryCreate(dir, UriKind.Absolute, out u) && u.Host == "music.youtube.com" && EnModoYT.Any(p => u.AbsolutePath.StartsWith(p)); }

    // Letras de canciones descargadas, para verlas sin internet.
    string ArchivoLetra(string id) { if (!System.Text.RegularExpressions.Regex.IsMatch(id, "^[A-Za-z0-9_-]{11}$")) throw new ArgumentException("Canción no válida"); return Path.Combine(perfil, "letras", id + ".json"); }

    void Accion(Dictionary<string, object> d)
    {
        switch ((string)d["accion"])
        {
            case "registro": Enviar(new { tipo = "tema", tema = Ajuste("tema") ?? "sistema", color = Ajuste("color") ?? "neutro", icono = IconoElegido }); descargas.Revisar(); // la biblioteca va después: algunas pantallas usan lo descargado
                Enviar(new { tipo = "biblioteca", texto = File.Exists(archivoBiblioteca) ? File.ReadAllText(archivoBiblioteca) : null }); break;
            case "guardarBiblioteca": GuardarBiblioteca((string)d["texto"]); break;
            case "exportar":
                using (var f = new Forms.SaveFileDialog { FileName = (string)d["nombre"], Filter = "Copia de SimplyMusic|*.json", InitialDirectory = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments) })
                    if (f.ShowDialog() == Forms.DialogResult.OK) { File.WriteAllText(f.FileName, (string)d["texto"]); Enviar(new { tipo = "mensaje", texto = "Copia guardada en " + f.FileName }); }
                break;
            case "importar":
                using (var f = new Forms.OpenFileDialog { Filter = "Copia de SimplyMusic|*.json" })
                    if (f.ShowDialog() == Forms.DialogResult.OK) Enviar(new { tipo = "importado", texto = new FileInfo(f.FileName).Length > 20000000 ? "" : File.ReadAllText(f.FileName) });
                break;
            case "cerrarSesion": Seguro(async () => { var c = web.CoreWebView2; await c.Profile.ClearBrowsingDataAsync(CoreWebView2BrowsingDataKinds.Cookies); c.Navigate(Inicio); }); break;
            case "modo": { object v; bool cerrar = d.TryGetValue("cerrar", out v) && v is bool && (bool)v; var modo = (string)d["modo"]; Dispatcher.BeginInvoke(new Action(() => Seguro(() => CambiarModo(modo, cerrar)))); break; } // fuera del mensaje: aquí se cambia el navegador que lo mandó
            case "compartir": Clipboard.SetDataObject((string)d["url"], true); Enviar(new { tipo = "mensaje", texto = "Enlace copiado. Pégalo donde quieras compartirlo." }); break;
            case "bajar": descargas.Bajar(d["canciones"]); break;
            case "sincronizar": descargas.Sincronizar(d["playlists"]); break;
            case "soltar": descargas.Soltar((string)d["id"]); break;
            case "eliminar": descargas.Eliminar((string)d["id"]); break;
            case "cancelar": descargas.Cancelar(); break;
            case "tema": { object v; Ajustar("tema", (string)d["tema"]); if (d.TryGetValue("color", out v) && v is string) Ajustar("color", (string)v); break; }
            case "icono": { var i = d["icono"] as string; if (Iconos.Contains(i)) { Ajustar("icono", i); PonerIcono(); } break; }
            case "letra": { var f = ArchivoLetra((string)d["id"]); Enviar(new { tipo = "letra", id = d["id"], texto = File.Exists(f) ? File.ReadAllText(f) : null }); break; }
            case "guardarLetra": { var f = ArchivoLetra((string)d["id"]); Directory.CreateDirectory(Path.GetDirectoryName(f)); File.WriteAllText(f, (string)d["texto"]); break; }
            case "sinRed": web.CoreWebView2.Navigate(Local + "local.html"); break;
            case "reintentar": web.CoreWebView2.Navigate(Inicio); break;
            case "abrirCarpeta": Process.Start(new ProcessStartInfo(descargas.Carpeta) { UseShellExecute = true }); break;
            case "cambiarCarpeta":
                if (descargas.Ocupado) { Enviar(new { tipo = "mensaje", texto = "Espera a que terminen las descargas para cambiar de carpeta." }); break; }
                using (var f = new Forms.FolderBrowserDialog { SelectedPath = descargas.Carpeta, Description = "Elige dónde guardar tu música. Lo que ya descargaste se queda en la carpeta anterior." })
                    if (f.ShowDialog() == Forms.DialogResult.OK) { AbrirCarpeta(f.SelectedPath); Ajustar("carpeta", f.SelectedPath); }
                break;
        }
    }

    async Task Arrancar(string extra = "")
    {
        var op = new CoreWebView2EnvironmentOptions("--autoplay-policy=no-user-gesture-required" + (sinRed ? " --proxy-server=127.0.0.1:9" : ""));
        entorno = entorno ?? await CoreWebView2Environment.CreateAsync(null, perfil, op);
        var cual = entorno.CreateCoreWebView2ControllerOptions(); if (Modo == "simply") cual.ProfileName = "simply";
        await web.EnsureCoreWebView2Async(entorno, cual);
        var c = web.CoreWebView2;
        c.Settings.IsStatusBarEnabled = false; c.IsMuted = salida != null;
        c.Settings.IsBuiltInErrorPageEnabled = false;
        bool primera = descargas == null; if (primera) descargas = new Descargas(Path.Combine(Carpeta, "yt-dlp.exe"), Enviar); // al cambiar de modo las descargas siguen
        // Solo se expone la carpeta "web", nunca la de la app: ahí vive la sesión.
        c.SetVirtualHostNameToFolderMapping(new Uri(Local).Host, Path.Combine(Carpeta, "web"), CoreWebView2HostResourceAccessKind.DenyCors);
        var propia = salida != null ? salida + "-musica" : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.MyMusic), Nombre);
        if (!primera) c.SetVirtualHostNameToFolderMapping(Musica, descargas.Carpeta, CoreWebView2HostResourceAccessKind.Allow);
        else try { AbrirCarpeta(Ajuste("carpeta") ?? propia); } catch (Exception) { AbrirCarpeta(propia); } // por ejemplo, una memoria USB desconectada
        await c.AddScriptToExecuteOnDocumentCreatedAsync("window.__tema=" + json.Serialize(Ajuste("tema") ?? "sistema") + ";window.__color=" + json.Serialize(Ajuste("color") ?? "neutro") + ";window.__modo=" + json.Serialize(Modo));
        // Una carga interrumpida por otra (por ejemplo, al cerrar sesión) no significa que falte internet.
        ulong vigente = 0; c.NavigationStarting += (s, e) => vigente = e.NavigationId;
        c.NavigationCompleted += (s, e) => { if (!e.IsSuccess && e.NavigationId == vigente && e.WebErrorStatus != CoreWebView2WebErrorStatus.OperationCanceled && !c.Source.StartsWith(Local)) c.Navigate(Local + "local.html"); };
        foreach (var f in new[] { "pagina.js", "interfaz.js" }) await c.AddScriptToExecuteOnDocumentCreatedAsync(File.ReadAllText(Path.Combine(Carpeta, f)));
        foreach (var f in Anuncios.Concat(Cambios)) c.AddWebResourceRequestedFilter(f, CoreWebView2WebResourceContext.All, CoreWebView2WebResourceRequestSourceKinds.All);
        c.WebResourceRequested += (s, e) => { if (Modo == "yt" && Permitida(e.Request.Uri)) return; e.Response = c.Environment.CreateWebResourceResponse(null, 403, "Bloqueado", ""); };
        // Sin esto, el aviso "¿salir de la página?" detiene la navegación.
        c.Settings.AreDefaultScriptDialogsEnabled = false;
        c.ScriptDialogOpening += (s, e) => { if (e.Kind == CoreWebView2ScriptDialogKind.Beforeunload) e.Accept(); };
        // En la pantalla de Google no está nuestra interfaz: el título dice cómo regresar.
        c.NavigationCompleted += (s, e) => { if (e.IsSuccess && !c.Source.StartsWith(Inicio) && !c.Source.StartsWith(Local)) Title = Nombre + " · Alt + ← para volver sin iniciar sesión"; };
        c.NewWindowRequested += (s, e) =>
        {
            e.Handled = true; Uri u;
            if (Uri.TryCreate(e.Uri, UriKind.Absolute, out u) && u.Scheme == "https") Process.Start(new ProcessStartInfo(u.AbsoluteUri) { UseShellExecute = true });
        };
        c.WebMessageReceived += (s, e) =>
        {
            if (!e.Source.StartsWith(Inicio) && !e.Source.StartsWith(Local)) return;
            var d = json.Deserialize<Dictionary<string, object>>(e.TryGetWebMessageAsString());
            if (d.ContainsKey("accion")) { try { Accion(d); } catch (Exception x) { Enviar(new { tipo = "mensaje", texto = x.Message }); } return; }
            if (d.ContainsKey("titulo")) { Title = (string)d["titulo"]; }
            if (d.ContainsKey("oscuro")) { var k = (Dictionary<string, object>)d["colores"]; colorFondo = (string)k["fondo"]; colorPanel = (string)k["panel"]; Tema((bool)d["oscuro"]); File.WriteAllText(archivoTema, ((bool)d["oscuro"] ? "oscuro " : "claro ") + colorFondo + " " + colorPanel); }
        };
        c.Navigate(Inicio + extra);
    }

    // Durante un cambio de modo no hay página por un momento: se espera a la nueva.
    async Task<string> Js(string s)
    {
        for (int k = 0; k < 100; k++) { try { if (web.CoreWebView2 != null) { var r = web.CoreWebView2.ExecuteScriptAsync(s); if (await Task.WhenAny(r, Task.Delay(4000)) == r) return await r; } } catch (Exception) { } await Task.Delay(100); }
        return "null";
    }

    // Pruebas: silenciadas, con perfil aparte. Ejecuta cada paso del guion (separados por //---) y toma una foto.
    async Task Probar()
    {
        int n = 0;
        if (File.ReadAllText(guion).Contains("ARRANQUE")) for (int k = 10; k < 34; k++)
        {
            try { using (var f = File.Create(salida + "-a" + k + ".png")) await web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, f); }
            catch (COMException) { File.Delete(salida + "-a" + k + ".png"); } // todavía no hay página
            await Task.Delay(120);
        }
        foreach (var paso in File.ReadAllText(guion).Split(new[] { "//---" }, StringSplitOptions.None))
        {
            n++; if (paso.Contains("MINIMIZAR")) WindowState = WindowState.Minimized;
            await Js("window.__paso=" + n + ";window.__r=undefined;(async()=>{" + paso + "\n})().then(r=>window.__r=r??'ok',e=>window.__r='FALLA '+e)");
            var r = "null"; for (int k = 0; k < 200 && r == "null"; k++) { await Task.Delay(250); r = await Js("window.__paso===" + n + "?window.__r:'otra página'"); }
            File.AppendAllText(salida + ".log", n + " " + r + "\n");
            if (WindowState != WindowState.Minimized) try { using (var f = File.Create(salida + "-" + n + ".png")) await Task.WhenAny(web.CoreWebView2.CapturePreviewAsync(CoreWebView2CapturePreviewImageFormat.Png, f), Task.Delay(4000)); } catch (Exception) { }
            else { File.AppendAllText(salida + ".log", "minimizada, en la barra de tareas: " + (IsVisible && ShowInTaskbar) + "\n"); Mostrar(); }
        }
        Close();
    }

    [STAThread]
    static void Main(string[] args)
    {
        // Una sola copia: si ya está abierta (aunque esté minimizada), se muestra esa.
        bool primera; var ventana = new SimplyMusic(args);
        using (var aviso = new EventWaitHandle(false, EventResetMode.AutoReset, "SimplyMusic-" + ventana.perfil.ToLowerInvariant().Replace('\\', '/'), out primera))
        {
            if (!primera) { aviso.Set(); return; }
            ThreadPool.RegisterWaitForSingleObject(aviso, (x, y) => ventana.Dispatcher.BeginInvoke(new Action(ventana.Mostrar)), null, -1, false);
            new Application().Run(ventana);
        }
    }
}
