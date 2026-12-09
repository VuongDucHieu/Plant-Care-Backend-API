$ErrorActionPreference = "Stop"

$projectRoot = (
    Resolve-Path "$PSScriptRoot\..\.."
).Path

Push-Location $projectRoot

try {
    docker compose stop postgres aws-emulator

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to stop infrastructure."
    }

    Write-Host "Infrastructure stopped."
}
finally {
    Pop-Location
}