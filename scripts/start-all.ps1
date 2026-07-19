param(
    [int]$AgnoPort = 8000,
    [int]$ToolsPort = 3001,
    [int]$DashboardPort = 5173,
    [int]$OmniApiPort = 8882,
    [int]$OmniUiPort = 5174,
    [int]$GenieServePort = 8434,
    [switch]$SkipOmni,
    [switch]$SkipGenie,
    [switch]$InstallBun,
    [switch]$SkipInstall
)

$ErrorActionPreference = "Stop"

$Root = Resolve-Path (Join-Path $PSScriptRoot "..")
$LogsDir = Join-Path $Root "logs"
$PidDir = Join-Path $Root ".pids"
$LocalDir = Join-Path $Root ".local"
$OmniApiKeyPath = Join-Path $LocalDir "omni-api-key.txt"

New-Item -ItemType Directory -Force -Path $LogsDir | Out-Null
New-Item -ItemType Directory -Force -Path $PidDir | Out-Null
New-Item -ItemType Directory -Force -Path $LocalDir | Out-Null

if ($env:OMNI_API_KEY -and -not (Test-Path $OmniApiKeyPath)) {
    Set-Content -Path $OmniApiKeyPath -Value $env:OMNI_API_KEY.Trim()
}

function Write-Step($Message) {
    Write-Host ""
    Write-Host "==> $Message" -ForegroundColor Cyan
}

function Format-Optional($Value) {
    if ($null -eq $Value -or $Value -eq "") {
        return "not found"
    }
    return $Value
}

function Test-Http($Url) {
    try {
        $response = Invoke-WebRequest -Uri $Url -UseBasicParsing -TimeoutSec 3
        return $response.StatusCode -ge 200 -and $response.StatusCode -lt 300
    }
    catch {
        return $false
    }
}

function Wait-Http($Name, $Url, [int]$Seconds = 30) {
    Write-Host "Waiting for $Name at $Url ..."
    for ($i = 0; $i -lt $Seconds; $i++) {
        if (Test-Http $Url) {
            Write-Host "$Name is healthy: $Url" -ForegroundColor Green
            return $true
        }
        Start-Sleep -Seconds 1
    }
    Write-Host "$Name did not become healthy in ${Seconds}s: $Url" -ForegroundColor Yellow
    return $false
}

function Stop-PortListeners($Port) {
    $lines = netstat -ano | Select-String ":$Port"
    $pids = @()
    foreach ($line in $lines) {
        $parts = ($line.ToString() -split '\s+') | Where-Object { $_ }
        if ($parts.Length -gt 0 -and $parts[-1] -match '^\d+$') {
            $pids += [int]$parts[-1]
        }
    }
    foreach ($pidValue in ($pids | Sort-Object -Unique)) {
        if ($pidValue -gt 0) {
            Stop-Process -Id $pidValue -Force -ErrorAction SilentlyContinue
        }
    }
}

function Resolve-CommandPath($Command) {
    $resolved = Get-Command $Command -ErrorAction SilentlyContinue
    if ($null -eq $resolved) {
        $codexBin = Join-Path $HOME ".cache\codex-runtimes\codex-primary-runtime\dependencies\bin"
        $codexNode = Join-Path $HOME ".cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin"
        $bunHome = Join-Path $HOME ".bun\bin"
        foreach ($candidateDir in @($codexBin, $codexNode, $bunHome)) {
            foreach ($extension in @("", ".cmd", ".exe")) {
                $candidate = Join-Path $candidateDir "$Command$extension"
                if (Test-Path $candidate) {
                    return $candidate
                }
            }
        }
        return $null
    }
    return $resolved.Source
}

function Resolve-BunPath() {
    $path = Resolve-CommandPath "bun"
    if ($null -ne $path) {
        return $path
    }

    $wingetRoot = Join-Path $env:LOCALAPPDATA "Microsoft\WinGet\Packages"
    $wingetBun = Get-ChildItem -Path $wingetRoot -Recurse -Filter "bun.exe" -ErrorAction SilentlyContinue |
        Where-Object { $_.FullName -like "*Oven-sh.Bun*" } |
        Select-Object -First 1
    if ($null -ne $wingetBun) {
        return $wingetBun.FullName
    }

    return $null
}

function Install-BunRuntime() {
    Write-Host "Installing Bun runtime ..."
    powershell -NoProfile -ExecutionPolicy Bypass -Command "irm bun.sh/install.ps1 | iex" | Out-Host

    $defaultBun = Join-Path $HOME ".bun\bin\bun.exe"
    if (Test-Path $defaultBun) {
        return $defaultBun
    }

    return Resolve-BunPath
}

function Patch-PgserveUtf8($WorkspacePath) {
    $candidates = @(
        (Join-Path $WorkspacePath "packages\api\node_modules\pgserve\src\postgres.js"),
        (Join-Path $WorkspacePath "node_modules\.bun\pgserve@1.1.8\node_modules\pgserve\src\postgres.js")
    )

    foreach ($file in $candidates) {
        if (-not (Test-Path $file)) {
            continue
        }
        $content = Get-Content $file -Raw
        if ($content -notmatch "--encoding=UTF8") {
            $content = $content -replace "(`--pgdata=`$`\{this\.databaseDir`\}`,)", "`$1`r`n        '--encoding=UTF8',"
            Set-Content -Path $file -Value $content
            Write-Host "Patched pgserve initdb UTF-8: $file"
        }
    }
}

function Ensure-NatsWindows($OmniPath) {
    $binDir = Join-Path $OmniPath "bin"
    $natsExe = Join-Path $binDir "nats-server.exe"
    if (Test-Path $natsExe) {
        return $natsExe
    }

    Write-Host "Installing NATS server for Windows ..."
    New-Item -ItemType Directory -Force -Path $binDir | Out-Null
    $version = "v2.12.4"
    $zipUrl = "https://github.com/nats-io/nats-server/releases/download/$version/nats-server-$version-windows-amd64.zip"
    $zipPath = Join-Path $env:TEMP "nats-server-$version-windows-amd64.zip"
    $extractDir = Join-Path $env:TEMP "nats-server-$version-windows-amd64"

    Invoke-WebRequest -Uri $zipUrl -OutFile $zipPath
    if (Test-Path $extractDir) {
        Remove-Item -Recurse -Force $extractDir
    }
    Expand-Archive -Path $zipPath -DestinationPath $extractDir
    $downloaded = Get-ChildItem -Path $extractDir -Recurse -Filter "nats-server.exe" | Select-Object -First 1
    if ($null -eq $downloaded) {
        throw "Could not find nats-server.exe inside downloaded archive"
    }
    Copy-Item -Path $downloaded.FullName -Destination $natsExe -Force
    return $natsExe
}

function Resolve-PackageRunner() {
    foreach ($command in @("npm", "pnpm")) {
        $path = Resolve-CommandPath $command
        if ($null -ne $path) {
            return $path
        }
    }
    return $null
}

function Start-Background($Name, $WorkingDirectory, $Command, $Arguments, $LogName) {
    $pidPath = Join-Path $PidDir "$Name.pid"
    if (Test-Path $pidPath) {
        $existingPid = Get-Content $pidPath -ErrorAction SilentlyContinue
        if ($existingPid) {
            $existing = Get-Process -Id $existingPid -ErrorAction SilentlyContinue
            if ($null -ne $existing) {
                Write-Host "$Name already running (PID: $existingPid)" -ForegroundColor Green
                return
            }
        }
    }

    $stdoutPath = Join-Path $LogsDir $LogName
    $stderrPath = Join-Path $LogsDir ($LogName -replace '\.log$', '.err.log')
    Write-Host "Starting $Name ..."
    Write-Host "Log directory: $LogsDir"
    $commandPath = Resolve-CommandPath $Command

    if ($null -eq $commandPath) {
        throw "Command not found: $Command"
    }

    $process = Start-Process `
        -FilePath $commandPath `
        -ArgumentList $Arguments `
        -WorkingDirectory $WorkingDirectory `
        -WindowStyle Hidden `
        -PassThru

    Set-Content -Path $pidPath -Value $process.Id
    Write-Host "$Name PID: $($process.Id)"
}

Write-Step "AI Triage Agent startup"
Write-Host "Root: $Root"

$toolsPath = Join-Path $Root "tools-api"
$dashboardPath = Join-Path $toolsPath "dashboard"
$agnoPath = Join-Path $Root "agno-agent-api"
$omniPath = Join-Path $Root "omni"
$omniUiPath = Join-Path $omniPath "apps\ui"
$geniePath = Join-Path $Root "genie"
$packageRunner = Resolve-PackageRunner
$nodeRunner = Resolve-CommandPath "node"
$bunRunner = Resolve-BunPath

if ($null -eq $bunRunner -and $InstallBun) {
    $bunRunner = Install-BunRuntime
}

$omniEnabled = $false
$genieEnabled = $false

Write-Step "Runtime detection"
Write-Host "Node: $(Format-Optional $nodeRunner)"
Write-Host "Package runner: $(Format-Optional $packageRunner)"
Write-Host "Bun: $(Format-Optional $bunRunner)"

if (-not $SkipOmni -and (Test-Path $omniPath)) {
    Write-Step "Omni"
    if ($null -eq $bunRunner) {
        Write-Host "Skipping Omni: Bun not found. Run .\scripts\start-all.ps1 -InstallBun, then run this script again." -ForegroundColor Yellow
    }
    else {
        $omniEnabled = $true
        $omniEnv = Join-Path $omniPath ".env"
        if (-not (Test-Path $omniEnv) -and (Test-Path (Join-Path $omniPath ".env.example"))) {
            Write-Host "Creating Omni .env from .env.example ..."
            Copy-Item -Path (Join-Path $omniPath ".env.example") -Destination $omniEnv
        }
        if (Test-Path $omniEnv) {
            $omniPgserveData = Join-Path $env:USERPROFILE ".omni\data\pgserve-utf8"
            $savedOmniApiKey = $null
            if (Test-Path $OmniApiKeyPath) {
                $savedOmniApiKey = (Get-Content $OmniApiKeyPath -Raw).Trim()
            }
            $envContent = Get-Content $omniEnv
            $envContent = $envContent | ForEach-Object {
                if ($_ -match '^PGSERVE_DATA=') {
                    "PGSERVE_DATA=$omniPgserveData"
                }
                elseif ($_ -match '^API_PORT=') {
                    "API_PORT=$OmniApiPort"
                }
                elseif ($_ -match '^PGCLIENTENCODING=') {
                    "PGCLIENTENCODING=UTF8"
                }
                elseif ($_ -match '^OMNI_API_KEY=' -and $savedOmniApiKey) {
                    "OMNI_API_KEY=$savedOmniApiKey"
                }
                else {
                    $_
                }
            }
            if (-not ($envContent -match '^PGCLIENTENCODING=')) {
                $envContent += "PGCLIENTENCODING=UTF8"
            }
            if ($savedOmniApiKey -and -not ($envContent -match '^OMNI_API_KEY=')) {
                $envContent += "OMNI_API_KEY=$savedOmniApiKey"
            }
            Set-Content -Path $omniEnv -Value $envContent
        }

        if (-not $SkipInstall -and -not (Test-Path (Join-Path $omniPath "node_modules"))) {
            Write-Host "Installing Omni dependencies ..."
            Push-Location $omniPath
            & $bunRunner install
            Pop-Location
        }
        Patch-PgserveUtf8 $omniPath
        $omniSdkDist = Join-Path $omniPath "packages\sdk\dist\index.js"
        $omniSdkTypes = Join-Path $omniPath "packages\sdk\dist\index.d.ts"
        if (-not (Test-Path $omniSdkDist)) {
            Write-Host "Building Omni TypeScript SDK bundle for UI imports ..."
            Push-Location (Join-Path $omniPath "packages\sdk")
            & $bunRunner build .\src\index.ts --outdir .\dist --target node
            Pop-Location
        }
        if (-not (Test-Path $omniSdkTypes)) {
            "export * from '../src/index';" | Set-Content -Path $omniSdkTypes
        }

        if (-not (Test-Http "http://localhost:$OmniApiPort/health")) {
            $natsExe = Ensure-NatsWindows $omniPath
            if (-not (netstat -ano | Select-String ':4222')) {
                Start-Background `
                    -Name "omni-nats" `
                    -WorkingDirectory $omniPath `
                    -Command $natsExe `
                    -Arguments "-js -p 4222" `
                    -LogName "omni-nats.log"
                Start-Sleep -Seconds 2
            }
            Stop-PortListeners 8432
            Start-Background `
                -Name "omni-api" `
                -WorkingDirectory $omniPath `
                -Command $bunRunner `
                -Arguments "packages/api/src/index.ts" `
                -LogName "omni-api.log"
        }
        else {
            Write-Host "Omni API already healthy on port $OmniApiPort" -ForegroundColor Green
        }

        if (Test-Path $omniUiPath) {
            if (-not (Test-Http "http://localhost:$OmniUiPort")) {
                Start-Background `
                    -Name "omni-ui" `
                    -WorkingDirectory $omniUiPath `
                    -Command $bunRunner `
                    -Arguments "run dev --host 0.0.0.0 --port $OmniUiPort" `
                    -LogName "omni-ui.log"
            }
            else {
                Write-Host "Omni UI already responding on port $OmniUiPort" -ForegroundColor Green
            }
        }
    }
}
elseif (-not $SkipOmni) {
    Write-Step "Omni"
    Write-Host "Skipping Omni: folder not found at $omniPath" -ForegroundColor Yellow
}

if (-not $SkipGenie -and (Test-Path $geniePath)) {
    Write-Step "Genie"
    if ($null -eq $bunRunner) {
        Write-Host "Skipping Genie: Bun not found. Run .\scripts\start-all.ps1 -InstallBun, then run this script again." -ForegroundColor Yellow
    }
    else {
        $genieEnabled = $true
        $workspaceFile = Join-Path $Root ".genie\workspace.json"
        if (-not (Test-Path $workspaceFile)) {
            Write-Host "Creating minimal Genie workspace at $workspaceFile ..."
            New-Item -ItemType Directory -Force -Path (Split-Path $workspaceFile) | Out-Null
            $workspace = @{
                name = Split-Path $Root -Leaf
                agents = @{ defaults = @{} }
                tmux = @{ socket = "genie" }
                sdk = @{}
            }
            $workspace | ConvertTo-Json -Depth 8 | Set-Content -Path $workspaceFile
        }
        if (-not $SkipInstall -and -not (Test-Path (Join-Path $geniePath "node_modules"))) {
            Write-Host "Installing Genie dependencies ..."
            Push-Location $geniePath
            & $bunRunner install
            Pop-Location
        }

        Start-Background `
            -Name "genie-serve" `
            -WorkingDirectory $Root `
            -Command $bunRunner `
            -Arguments "genie\src\genie.ts serve --foreground" `
            -LogName "genie-serve.log"
    }
}
elseif (-not $SkipGenie) {
    Write-Step "Genie"
    Write-Host "Skipping Genie: folder not found at $geniePath" -ForegroundColor Yellow
}

if (Test-Path $toolsPath) {
    Write-Step "Tools API"
    if ($null -eq $packageRunner) {
        Write-Host "Skipping Tools API: npm/pnpm not found in PATH or Codex runtime" -ForegroundColor Yellow
    }
    elseif ($null -eq $nodeRunner) {
        Write-Host "Skipping Tools API: node not found in PATH or Codex runtime" -ForegroundColor Yellow
    }
    elseif (-not (Test-Http "http://localhost:$ToolsPort/health")) {
        if (-not $SkipInstall -and -not (Test-Path (Join-Path $toolsPath "node_modules"))) {
            Write-Host "Installing Tools API dependencies ..."
            Push-Location $toolsPath
            & $packageRunner install
            Pop-Location
        }
        Start-Background `
            -Name "tools-api" `
            -WorkingDirectory $toolsPath `
            -Command $nodeRunner `
            -Arguments "src/server.js" `
            -LogName "tools-api.log"
    }
    else {
        Write-Host "Tools API already healthy on port $ToolsPort" -ForegroundColor Green
    }
}
else {
    Write-Step "Tools API"
    Write-Host "Skipping Tools API: folder not found at $toolsPath" -ForegroundColor Yellow
}

if (Test-Path $dashboardPath) {
    Write-Step "Dashboard"
    if ($null -eq $packageRunner) {
        Write-Host "Skipping Dashboard: npm/pnpm not found in PATH or Codex runtime" -ForegroundColor Yellow
    }
    elseif ($null -eq $nodeRunner) {
        Write-Host "Skipping Dashboard: node not found in PATH or Codex runtime" -ForegroundColor Yellow
    }
    elseif (-not (Test-Http "http://localhost:$DashboardPort")) {
        if (-not $SkipInstall -and -not (Test-Path (Join-Path $dashboardPath "node_modules"))) {
            Write-Host "Installing Dashboard dependencies ..."
            Push-Location $dashboardPath
            & $packageRunner install
            Pop-Location
        }
        $viteBin = Join-Path $dashboardPath "node_modules\vite\bin\vite.js"
        if (-not (Test-Path $viteBin)) {
            Write-Host "Skipping Dashboard: Vite binary not found at $viteBin" -ForegroundColor Yellow
        }
        else {
            Start-Background `
                -Name "dashboard" `
                -WorkingDirectory $dashboardPath `
                -Command $nodeRunner `
                -Arguments "`"$viteBin`" --host 0.0.0.0 --port $DashboardPort" `
                -LogName "dashboard.log"
        }
    }
    else {
        Write-Host "Dashboard already responding on port $DashboardPort" -ForegroundColor Green
    }
}
else {
    Write-Step "Dashboard"
    Write-Host "Skipping Dashboard: folder not found at $dashboardPath" -ForegroundColor Yellow
}

if (-not (Test-Path $agnoPath)) {
    throw "Agno Agent API folder not found at $agnoPath"
}

Write-Step "Agno Agent API"
$venvPython = Join-Path $agnoPath ".venv\Scripts\python.exe"
if (-not (Test-Path $venvPython)) {
    Write-Host "Creating Python virtualenv ..."
    python -m venv (Join-Path $agnoPath ".venv")
}

if (-not $SkipInstall) {
    Write-Host "Checking Python dependencies ..."
    & $venvPython -c "import fastapi, uvicorn, httpx, agno" 2>$null
    if ($LASTEXITCODE -ne 0) {
        & $venvPython -m pip install -r (Join-Path $agnoPath "requirements.txt")
    }
}

if (-not (Test-Http "http://localhost:$AgnoPort/health")) {
    Start-Background `
        -Name "agno-agent-api" `
        -WorkingDirectory $agnoPath `
        -Command $venvPython `
        -Arguments "-m uvicorn src.main:app --host 0.0.0.0 --port $AgnoPort" `
        -LogName "agno-agent-api.log"
}
else {
    Write-Host "Agno Agent API already healthy on port $AgnoPort" -ForegroundColor Green
}

Write-Step "Health checks"
if ($omniEnabled) {
    Wait-Http "Omni API" "http://localhost:$OmniApiPort/health" | Out-Null
    if (Test-Path $omniUiPath) {
        Wait-Http "Omni UI" "http://localhost:$OmniUiPort" | Out-Null
    }
}
if (Test-Path $toolsPath) {
    Wait-Http "Tools API" "http://localhost:$ToolsPort/health" | Out-Null
}
Wait-Http "Agno Agent API" "http://localhost:$AgnoPort/health" | Out-Null
if (Test-Path $dashboardPath) {
    Wait-Http "Dashboard" "http://localhost:$DashboardPort" | Out-Null
}

Write-Step "Ready"
if ($omniEnabled) {
    Write-Host "Omni API: http://localhost:$OmniApiPort"
    if (Test-Path $omniUiPath) { Write-Host "Omni UI: http://localhost:$OmniUiPort" }
    if (Test-Path $OmniApiKeyPath) {
        Write-Host "Omni API key saved at: $OmniApiKeyPath"
        Write-Host "Show it with: .\scripts\show-omni-key.ps1"
    }
    else {
        Write-Host "Omni API key not saved yet. When Omni prints it, run: .\scripts\save-omni-key.ps1 '<API_KEY>'" -ForegroundColor Yellow
    }
}
if ($genieEnabled) { Write-Host "Genie serve: started as background process (executor read endpoint usually on http://localhost:19644)" }
Write-Host "Agno Agent API: http://localhost:$AgnoPort"
if (Test-Path $toolsPath) { Write-Host "Tools API: http://localhost:$ToolsPort" }
if (Test-Path $dashboardPath) { Write-Host "Dashboard: http://localhost:$DashboardPort" }
Write-Host "Logs: $LogsDir"
