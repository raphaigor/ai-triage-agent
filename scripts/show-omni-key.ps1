$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$KeyPath = Join-Path $Root ".local\omni-api-key.txt"

if (-not (Test-Path $KeyPath)) {
    Write-Host "No Omni API key saved yet." -ForegroundColor Yellow
    Write-Host "When Omni prints the one-time key, save it with:"
    Write-Host ".\scripts\save-omni-key.ps1 '<API_KEY>'"
    exit 1
}

Get-Content -Path $KeyPath -Raw
