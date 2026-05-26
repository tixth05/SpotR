# Fixes UTF-16 source/config files that break npm, Next.js, etc.
$root = if (Test-Path (Join-Path $PSScriptRoot "..\package.json")) {
  (Resolve-Path (Join-Path $PSScriptRoot "..")).Path
} else {
  $PSScriptRoot
}

function Get-Utf16Encoding {
  param([byte[]]$Bytes)
  if ($Bytes.Length -lt 4 -or ($Bytes.Length % 2) -ne 0) { return $null }

  if ($Bytes[0] -eq 0xFF -and $Bytes[1] -eq 0xFE) {
    return @{ Encoding = [System.Text.Encoding]::Unicode; Offset = 2 }
  }
  if ($Bytes[0] -eq 0xFE -and $Bytes[1] -eq 0xFF) {
    return @{ Encoding = [System.Text.Encoding]::BigEndianUnicode; Offset = 2 }
  }

  $sample = [Math]::Min($Bytes.Length, 256)
  $leNulls = 0
  $beNulls = 0
  for ($i = 0; $i -lt $sample; $i++) {
    if ($Bytes[$i] -ne 0) { continue }
    if ($i % 2 -eq 1) { $leNulls++ } else { $beNulls++ }
  }

  $threshold = [Math]::Max(8, $sample / 8)
  if ($leNulls -ge $threshold -and $leNulls -gt $beNulls) {
    return @{ Encoding = [System.Text.Encoding]::Unicode; Offset = 0 }
  }
  if ($beNulls -ge $threshold -and $beNulls -gt $leNulls) {
    return @{ Encoding = [System.Text.Encoding]::BigEndianUnicode; Offset = 0 }
  }
  return $null
}

function Convert-FileToUtf8 {
  param([string]$Path)
  $bytes = [System.IO.File]::ReadAllBytes($Path)
  $info = Get-Utf16Encoding $bytes
  if (-not $info) { return $false }

  $text = $info.Encoding.GetString($bytes, $info.Offset, $bytes.Length - $info.Offset)
  $utf8 = New-Object System.Text.UTF8Encoding $false
  [System.IO.File]::WriteAllText($Path, $text, $utf8)
  return $true
}

$extensions = @("*.json", "*.mjs", "*.js", "*.ts", "*.tsx", "*.css")
$skip = @("node_modules", ".next", ".git")

$fixed = 0
Get-ChildItem -Path $root -Recurse -File -Include $extensions | ForEach-Object {
  foreach ($part in $skip) {
    if ($_.FullName -match [regex]::Escape([IO.Path]::DirectorySeparatorChar + $part + [IO.Path]::DirectorySeparatorChar)) {
      return
    }
  }
  if (Convert-FileToUtf8 $_.FullName) {
    $rel = $_.FullName.Substring($root.Length).TrimStart("\", "/")
    Write-Host "Fixed UTF-16 -> UTF-8: $rel"
    $script:fixed++
  }
}

Write-Host "Done. Fixed $fixed file(s)."