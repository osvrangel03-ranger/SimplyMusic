# Arma y firma el APK. Antes de cada versión nueva, sube "numero" en app\build.gradle.
$ErrorActionPreference = 'Stop'
# Si existe la carpeta de herramientas del autor, se usa; si no, JAVA_HOME, ANDROID_HOME y el gradle del PATH.
$h = "$env:USERPROFILE\Tools\android-simplymusic"; $gradle = 'gradle'
if (Test-Path "$h\gradle") {
  $gradle = "$h\gradle\bin\gradle.bat"; $env:GRADLE_USER_HOME = "$h\cache"; $env:ANDROID_HOME = "$h\sdk"
  if (-not $env:JAVA_HOME) { $env:JAVA_HOME = (Get-ChildItem "$env:USERPROFILE\Tools" -Directory -Filter 'jdk-*' | Select-Object -Last 1).FullName }
}
Push-Location $PSScriptRoot; try { & $gradle --console=plain -q :app:assembleRelease; $ok = $LASTEXITCODE -eq 0 } finally { Pop-Location }
if (-not $ok) { throw 'No se pudo armar el APK' }
$n = [regex]::Match((Get-Content "$PSScriptRoot\app\build.gradle" -Raw), 'def numero = (\d+)').Groups[1].Value
Copy-Item "$PSScriptRoot\app\build\outputs\apk\release\app-release.apk" "$PSScriptRoot\SimplyMusic-1.$n.apk" -Force; "Listo: $PSScriptRoot\SimplyMusic-1.$n.apk"
