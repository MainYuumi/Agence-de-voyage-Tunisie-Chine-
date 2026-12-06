# Compile les diagrammes PlantUML (docs/rapport/latex/uml/*.puml) en PNG dans docs/rapport/latex/img/uml.
# Usage : powershell -File docs/rapport/latex/scripts/build-uml.ps1 [nom-sans-extension ...]
# Prérequis : Java ; plantuml.jar (docs/rapport/build/plantuml.jar, ignoré par git si absent : le télécharger sur plantuml.com).
param([string[]]$Names)
$root = Split-Path -Parent $PSScriptRoot
$jar = Join-Path $root "..\build\plantuml.jar"
$src = Join-Path $root "uml"
$out = Join-Path $root "img\uml"
New-Item -ItemType Directory -Force $out | Out-Null
$files = if ($Names) { $Names | ForEach-Object { Join-Path $src "$_.puml" } } else { Get-ChildItem $src -Filter *.puml | ForEach-Object FullName }
Push-Location $src
try {
  foreach ($f in $files) {
    & java "-DPLANTUML_LIMIT_SIZE=12000" -jar $jar -charset UTF-8 -tpng -o $out $f 2>&1 | Out-String | ForEach-Object { if ($_.Trim()) { Write-Host $_ } }
    Write-Host ("ok " + [IO.Path]::GetFileName($f))
  }
} finally { Pop-Location }
