# Renders every slide of a deck to PNG with PowerPoint, plus one contact sheet (sheet.png).
# Usage: powershell -File scripts/render-pptx.ps1 -Pptx "deck.pptx" -OutDir "some\folder"
param(
  [Parameter(Mandatory)] [string] $Pptx,
  [Parameter(Mandatory)] [string] $OutDir
)
$ErrorActionPreference = 'Stop'
$Pptx = (Resolve-Path -LiteralPath $Pptx).Path
$OutDir = (New-Item -ItemType Directory -Force $OutDir).FullName
Get-ChildItem -LiteralPath $OutDir -Filter 'slide-*.png' | Remove-Item

# Leave PowerPoint open if it was already running.
$alreadyRunning = [bool](Get-Process POWERPNT -ErrorAction SilentlyContinue)
$app = New-Object -ComObject PowerPoint.Application
try {
  $deck = $app.Presentations.Open($Pptx, -1, 0, 0)
  foreach ($slide in $deck.Slides) {
    $slide.Export((Join-Path $OutDir ('slide-{0:00}.png' -f $slide.SlideIndex)), 'PNG', 800, 450)
  }
  $deck.Close()
} finally {
  if (-not $alreadyRunning -and $app.Presentations.Count -eq 0) { $app.Quit() }
  [void][Runtime.InteropServices.Marshal]::ReleaseComObject($app)
}

Add-Type -AssemblyName System.Drawing
$files = @(Get-ChildItem -LiteralPath $OutDir -Filter 'slide-*.png' | Sort-Object Name)
$columns = 3
$sheet = New-Object Drawing.Bitmap (800 * $columns), (450 * [math]::Ceiling($files.Count / $columns))
$graphics = [Drawing.Graphics]::FromImage($sheet)
for ($i = 0; $i -lt $files.Count; $i++) {
  $image = [Drawing.Image]::FromFile($files[$i].FullName)
  $graphics.DrawImage($image, ($i % $columns) * 800, [math]::Floor($i / $columns) * 450, 800, 450)
  $image.Dispose()
}
$sheet.Save((Join-Path $OutDir 'sheet.png'))
$graphics.Dispose()
$sheet.Dispose()
"$($files.Count) slides -> $OutDir\sheet.png"
