# Arma y firma el APK. Antes de cada versión nueva, sube "numero" y "nombre" en app\build.gradle.
param([switch]$celular) # -celular: sin la versión de TV
$ErrorActionPreference = 'Stop'
# Si existe la carpeta de herramientas del autor, se usa; si no, JAVA_HOME, ANDROID_HOME y el gradle del PATH.
$h = "$env:USERPROFILE\Tools\android-simplymusic"; $gradle = 'gradle'
if (Test-Path "$h\gradle") {
  $gradle = "$h\gradle\bin\gradle.bat"; $env:GRADLE_USER_HOME = "$h\cache"; $env:ANDROID_HOME = "$h\sdk"
  if (-not $env:JAVA_HOME) { $env:JAVA_HOME = (Get-ChildItem "$env:USERPROFILE\Tools" -Directory -Filter 'jdk-*' | Select-Object -Last 1).FullName }
}
$tareas = @(':app:assembleCelularRelease'); if (-not $celular) { $tareas += ':app:assembleTvRelease' }
Push-Location $PSScriptRoot; try { & $gradle --console=plain -q @tareas; $ok = $LASTEXITCODE -eq 0 } finally { Pop-Location }
if (-not $ok) { throw 'No se pudo armar el APK' }
$n = [regex]::Match((Get-Content "$PSScriptRoot\app\build.gradle" -Raw), 'nombre = "([\d.]+)"').Groups[1].Value
foreach ($x in @(@('celular', "SimplyMusic-Beta-$n.apk"), @('tv', "SimplyMusic-TV-$n.apk"))) { if ($celular -and $x[0] -eq 'tv') { continue } Copy-Item "$PSScriptRoot\app\build\outputs\apk\$($x[0])\release\app-$($x[0])-release.apk" "$PSScriptRoot\$($x[1])" -Force; "Listo: $PSScriptRoot\$($x[1])" }
