# Compile le rapport (xelatex x3 pour la table des matières et les listes) puis copie le PDF dans docs/rapport
$ErrorActionPreference = "Continue"
# Une entrée PATH qui pointe vers node.exe (et non vers son dossier) fait échouer dvipdfmx de MiKTeX :
# on la retire pour ce processus seulement.
$env:PATH = (($env:PATH -split ";") | Where-Object { $_ -notlike "*node.exe*" }) -join ";"
$root = Split-Path -Parent $PSScriptRoot
Set-Location $root
for ($i = 0; $i -lt 3; $i++) {
  & xelatex -interaction=nonstopmode -halt-on-error main.tex | Out-Null
}
if (Test-Path "main.pdf") { Copy-Item "main.pdf" (Join-Path (Split-Path -Parent $root) "Rapport_Jasmin_Secret.pdf") -Force }
