param([string]$Pptx, [string]$Pdf)
$app = New-Object -ComObject PowerPoint.Application
try {
  $p = $app.Presentations.Open($Pptx, 0, 0, 0)
  $p.SaveAs($Pdf, 32)
  $p.Close()
} finally { $app.Quit() }
