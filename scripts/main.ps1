Set-StrictMode -Version Latest
$ErrorActionPreference = 'Stop'

$root = Split-Path -Parent $PSScriptRoot
Set-Location $root

Write-Host "Installation des dependances..."
& npm.cmd ci
if ($LASTEXITCODE -ne 0) { throw "npm ci a echoue." }

if (-not (Test-Path ".env")) {
    Copy-Item ".env.example" ".env"
    Write-Host "Fichier .env cree depuis .env.example."
}

Write-Host "Migration de la base de donnees..."
& npm.cmd run db:migrate
if ($LASTEXITCODE -ne 0) { throw "La migration a echoue." }

Write-Host "Chargement des donnees de demonstration..."
& npm.cmd run db:seed
if ($LASTEXITCODE -ne 0) { throw "Le chargement des seeds a echoue." }

$ollama = Get-Command ollama -ErrorAction SilentlyContinue
$ollamaPort = $null
try {
    $ollamaPort = Get-NetTCPConnection -LocalPort 11434 -State Listen -ErrorAction SilentlyContinue
} catch {
    $ollamaPort = $null
}

if ($ollama -and -not $ollamaPort) {
    Write-Host "Demarrage d'Ollama..."
    Start-Process -FilePath $ollama.Source -ArgumentList "serve" | Out-Null
    Start-Sleep -Seconds 3
}

$model = 'llama3.2:3b'
$envFile = Get-Content ".env" -ErrorAction SilentlyContinue
foreach ($line in $envFile) {
    if ($line -match '^OLLAMA_MODEL=(.+)$') {
        $model = $Matches[1].Trim()
        break
    }
}

$ollamaAvailable = $false
try {
    $tags = Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/tags' -TimeoutSec 5
    $ollamaAvailable = $true
} catch {
    $ollamaAvailable = $false
}

if ($ollamaAvailable) {
    $installed = @($tags.models | Where-Object { $_.name -eq $model -or $_.model -eq $model })
    if ($installed.Count -eq 0) {
        Write-Host "Telechargement du modele Ollama $model..."
        try {
            $pullBody = @{ name = $model; stream = $true } | ConvertTo-Json
            Invoke-RestMethod -Uri 'http://127.0.0.1:11434/api/pull' -Method Post -ContentType 'application/json' -Body $pullBody -TimeoutSec 600 | Out-Host
            Write-Host "Modele Ollama installe."
        } catch {
            Write-Warning "Le modele Ollama n'a pas pu etre telecharge. La reponse de demonstration restera disponible en cas de panne."
        }
    } else {
        Write-Host "Modele Ollama $model deja installe."
    }
} else {
    Write-Warning "Ollama n'est pas accessible. L'application demarrera quand meme avec le mode de secours."
}

Write-Host ""
Write-Host "Application disponible sur http://localhost:3000"
Write-Host "Incidents : http://localhost:3000/incidents"
Write-Host ""

& npm.cmd start
exit $LASTEXITCODE
