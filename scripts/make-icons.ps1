Add-Type -AssemblyName System.Drawing

function New-QrIcon {
    param(
        [int]$Size,
        [string]$Path
    )

    $bitmap = New-Object System.Drawing.Bitmap($Size, $Size)
    $graphics = [System.Drawing.Graphics]::FromImage($bitmap)
    $graphics.SmoothingMode = [System.Drawing.Drawing2D.SmoothingMode]::AntiAlias
    $graphics.PixelOffsetMode = [System.Drawing.Drawing2D.PixelOffsetMode]::HighQuality

    $greenColor = [System.Drawing.ColorTranslator]::FromHtml('#007B3F')
    $graphics.Clear($greenColor)

    $white = New-Object System.Drawing.SolidBrush([System.Drawing.Color]::White)
    $green = New-Object System.Drawing.SolidBrush($greenColor)

    $scale = $Size / 512.0
    $tileX = 72 * $scale
    $tileY = 72 * $scale
    $tileW = 368 * $scale
    $tileH = 368 * $scale
    $radius = 64 * $scale
    $diameter = $radius * 2

    $tilePath = New-Object System.Drawing.Drawing2D.GraphicsPath
    $tilePath.AddArc($tileX, $tileY, $diameter, $diameter, 180, 90)
    $tilePath.AddArc($tileX + $tileW - $diameter, $tileY, $diameter, $diameter, 270, 90)
    $tilePath.AddArc($tileX + $tileW - $diameter, $tileY + $tileH - $diameter, $diameter, $diameter, 0, 90)
    $tilePath.AddArc($tileX, $tileY + $tileH - $diameter, $diameter, $diameter, 90, 90)
    $tilePath.CloseFigure()
    $graphics.FillPath($white, $tilePath)

    $unit = 32 * $scale
    $start = 112 * $scale

    $finders = @(
        @(0, 0),
        @(6, 0),
        @(0, 6)
    )

    foreach ($finder in $finders) {
        $fx = $start + ($finder[0] * $unit)
        $fy = $start + ($finder[1] * $unit)
        $graphics.FillRectangle($green, $fx, $fy, 3 * $unit, 3 * $unit)
        $graphics.FillRectangle($white, $fx + (0.5 * $unit), $fy + (0.5 * $unit), 2 * $unit, 2 * $unit)
        $graphics.FillRectangle($green, $fx + $unit, $fy + $unit, $unit, $unit)
    }

    $modules = @(
        @(4, 4),
        @(5, 5),
        @(6, 6),
        @(7, 7),
        @(8, 6),
        @(6, 8),
        @(4, 7),
        @(7, 4)
    )

    foreach ($module in $modules) {
        $mx = $start + ($module[0] * $unit)
        $my = $start + ($module[1] * $unit)
        $graphics.FillRectangle($green, $mx, $my, $unit, $unit)
    }

    $bitmap.Save($Path, [System.Drawing.Imaging.ImageFormat]::Png)

    $green.Dispose()
    $white.Dispose()
    $tilePath.Dispose()
    $graphics.Dispose()
    $bitmap.Dispose()
}

$root = Split-Path -Parent $PSScriptRoot
$icons = Join-Path $root 'public\icons'

New-QrIcon -Size 192 -Path (Join-Path $icons 'icon-192.png')
New-QrIcon -Size 512 -Path (Join-Path $icons 'icon-512.png')
New-QrIcon -Size 180 -Path (Join-Path $icons 'apple-touch-icon.png')
Copy-Item (Join-Path $icons 'icon-512.png') (Join-Path $icons 'maskable-512.png') -Force

Write-Output 'Icons generated.'
