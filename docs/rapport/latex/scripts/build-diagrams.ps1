# Compile les diagrammes TikZ (docs/rapport/latex/diagrams/*.tex, hors diag-style.tex) en PDF vectoriels dans img/diag,
# et en PNG (pour la soutenance) dans img/diag-png.
# Usage : powershell -File docs/rapport/latex/scripts/build-diagrams.ps1 [nom ...]
param([string[]]$Names)
$root = Split-Path -Parent $PSScriptRoot
$src = Join-Path $root "diagrams"
$out = Join-Path $root "img\diag"
$png = Join-Path $root "img\diag-png"
New-Item -ItemType Directory -Force $out, $png | Out-Null
$files = if ($Names) { $Names | ForEach-Object { Join-Path $src "$_.tex" } } else { Get-ChildItem $src -Filter *.tex | Where-Object { $_.Name -ne "diag-style.tex" } | ForEach-Object FullName }
Push-Location $src
try {
  foreach ($f in $files) {
    $n = [IO.Path]::GetFileNameWithoutExtension($f)
    & xelatex -interaction=nonstopmode -halt-on-error "-output-directory", $out.Replace("\","/") $f | Out-Null
    if ($LASTEXITCODE -ne 0) { Write-Host "ECHEC $n (voir $out\$n.log)"; continue }
    & pdftoppm -r 220 -png -singlefile (Join-Path $out "$n.pdf") (Join-Path $png $n)
    Write-Host "ok $n"
  }
} finally { Pop-Location }
Get-ChildItem $out -Include *.aux,*.log -Recurse | Remove-Item -ErrorAction SilentlyContinue
