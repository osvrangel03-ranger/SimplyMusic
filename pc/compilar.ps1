# Compila con lo que ya trae Visual Studio. Solo descarga yt-dlp, si falta.
# -beta crea una app aparte, con sus propios datos y su propia carpeta de música, para no tocar la estable.
param([switch]$beta, [string]$out = (Join-Path $PSScriptRoot $(if ($beta) { 'beta' } else { 'app' })))
$ErrorActionPreference = 'Stop'
$vs = & "${env:ProgramFiles(x86)}\Microsoft Visual Studio\Installer\vswhere.exe" -latest -property installationPath
$fx = "$env:WINDIR\Microsoft.NET\Framework64\v4.0.30319"
New-Item -ItemType Directory -Force $out | Out-Null
foreach ($d in 'Microsoft.Web.WebView2.Core.dll','Microsoft.Web.WebView2.Wpf.dll','WebView2Loader.dll') { Copy-Item "$vs\Common7\IDE\PrivateAssemblies\$d" $out -Force }
Copy-Item "$PSScriptRoot\pagina.js","$PSScriptRoot\interfaz.js" $out -Force
New-Item -ItemType Directory -Force "$out\web" | Out-Null; Copy-Item "$PSScriptRoot\local.html" "$out\web" -Force
# Para actualizar yt-dlp: cambia la versión y su suma (archivo SHA2-256SUMS de esa versión) y borra el .exe.
$yt = "$PSScriptRoot\herramientas\yt-dlp.exe"; $version = '2026.12.12'; $suma = '4ecf269cf8d492df9a1e5c8b52658a2b531bb18cb7739045229707fa3d8c76b6'
if (-not (Test-Path $yt)) {
  New-Item -ItemType Directory -Force "$PSScriptRoot\herramientas" | Out-Null; $ProgressPreference = 'SilentlyContinue'
  [Net.ServicePointManager]::SecurityProtocol = 'Tls12'
  Invoke-WebRequest "https://github.com/yt-dlp/yt-dlp/releases/download/$version/yt-dlp.exe" -OutFile "$yt.nuevo" -UseBasicParsing
  if ((Get-FileHash "$yt.nuevo" -Algorithm SHA256).Hash -ne $suma) { Remove-Item "$yt.nuevo"; throw 'yt-dlp no coincide con su suma oficial' }
  Move-Item "$yt.nuevo" $yt
}
Copy-Item $yt $out -Force
& "$vs\MSBuild\Current\Bin\Roslyn\csc.exe" /nologo /target:winexe /platform:x64 /optimize "/win32icon:$PSScriptRoot\icono.ico" /codepage:65001 "/define:$(if ($beta) { 'BETA' } else { 'ESTABLE' })" "/out:$out\SimplyMusic.exe" "/lib:$fx,$fx\WPF" `
  /r:PresentationFramework.dll /r:PresentationCore.dll /r:WindowsBase.dll /r:System.Xaml.dll /r:System.Web.Extensions.dll /r:System.Windows.Forms.dll /r:Microsoft.VisualBasic.dll /r:System.Drawing.dll `
  "/r:$out\Microsoft.Web.WebView2.Core.dll" "/r:$out\Microsoft.Web.WebView2.Wpf.dll" "$PSScriptRoot\SimplyMusic.cs" "$PSScriptRoot\Descargas.cs"
if ($LASTEXITCODE) { throw 'No compiló' }
"Listo: $out\SimplyMusic.exe"
