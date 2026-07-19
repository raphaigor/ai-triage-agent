param(
    [Parameter(Mandatory = $true)]
    [string]$ApiKey
)

$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$LocalDir = Join-Path $Root ".local"
$KeyPath = Join-Path $LocalDir "omni-api-key.txt"
$cleanKey = $ApiKey.Trim()

if (-not ($cleanKey -match '^omni_sk_')) {
    Write-Warning "This value does not look like an Omni API key. Saving it anyway."
}

New-Item -ItemType Directory -Force -Path $LocalDir | Out-Null
Set-Content -Path $KeyPath -Value $cleanKey

Write-Host "Saved Omni API key to $KeyPath" -ForegroundColor Green
Write-Host "Use .\scripts\show-omni-key.ps1 when the Omni dashboard asks for it."
