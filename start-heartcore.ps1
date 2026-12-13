$ErrorActionPreference = 'Stop'

$root = $PSScriptRoot
$env:ASPNETCORE_ENVIRONMENT = 'Development'
$env:DOTNET_CLI_HOME = Join-Path $root '.dotnet-home'
$env:DOTNET_CLI_TELEMETRY_OPTOUT = '1'
$env:NUGET_PACKAGES = Join-Path $root '.nuget-packages'
$env:OLLAMA_HOST = '127.0.0.1:11435'
$env:OLLAMA_MODELS = Join-Path $root '.ollama-models'

$ollama = Join-Path $env:LOCALAPPDATA 'Programs\Ollama\ollama.exe'
if (-not (Test-Path -LiteralPath $ollama)) {
    throw "Ollama was not found at $ollama. Install it from https://ollama.com/download/windows."
}

function Test-Endpoint([string]$Url) {
    try {
        $null = Invoke-RestMethod -Uri $Url -TimeoutSec 2
        return $true
    } catch {
        return $false
    }
}

if (-not (Test-Endpoint 'http://127.0.0.1:11435/api/tags')) {
    Start-Process -FilePath $ollama -ArgumentList 'serve' -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $root '.ollama-serve.log') `
        -RedirectStandardError (Join-Path $root '.ollama-serve.err.log')
    for ($attempt = 0; $attempt -lt 30; $attempt++) {
        if (Test-Endpoint 'http://127.0.0.1:11435/api/tags') { break }
        Start-Sleep -Seconds 1
    }
}

if (-not (Test-Endpoint 'http://127.0.0.1:11435/api/tags')) {
    throw 'Ollama did not start on 127.0.0.1:11435. See .ollama-serve.err.log.'
}

if (-not (Test-Endpoint 'http://127.0.0.1:5180/api/providers')) {
    $dotnet = (Get-Command dotnet -ErrorAction Stop).Source
    Start-Process -FilePath $dotnet -ArgumentList @('run', '--no-launch-profile', '--no-restore', '--project', 'src/Heartcore.Api/Heartcore.Api.csproj') `
        -WorkingDirectory $root -WindowStyle Hidden `
        -RedirectStandardOutput (Join-Path $root 'heartcore.stdout.log') `
        -RedirectStandardError (Join-Path $root 'heartcore.stderr.log')
    for ($attempt = 0; $attempt -lt 45; $attempt++) {
        if (Test-Endpoint 'http://127.0.0.1:5180/api/providers') { break }
        Start-Sleep -Seconds 1
    }
}

if (-not (Test-Endpoint 'http://127.0.0.1:5180/api/providers')) {
    throw 'Heartcore API did not start on 127.0.0.1:5180. See heartcore.stderr.log.'
}

Start-Process 'http://127.0.0.1:5180/'
Write-Host 'Heartcore is ready at http://127.0.0.1:5180/'
