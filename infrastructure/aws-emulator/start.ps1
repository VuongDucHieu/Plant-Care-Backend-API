$ErrorActionPreference = "Stop"

$projectRoot = (
    Resolve-Path "$PSScriptRoot\..\.."
).Path

Push-Location $projectRoot

try {
    docker compose up -d postgres aws-emulator

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to start infrastructure."
    }

    docker compose ps

    Write-Host "Infrastructure containers started."
}
finally {
    Pop-Location
}