$emulatorDir = Join-Path `
    $env:USERPROFILE ".aws\emulator\9297"

$requiredFiles = @(
    "ca.pem",
    "config",
    "emulator_credentials"
)

foreach ($file in $requiredFiles) {
    $filePath = Join-Path $emulatorDir $file

    if (-not (Test-Path $filePath -PathType Leaf)) {
        throw "Missing emulator file: $filePath"
    }
}

# Remove inherited AWS configuration
Get-ChildItem Env:AWS_* |
    Remove-Item -ErrorAction SilentlyContinue

# Local endpoint
$env:AWS_ENDPOINT_URL = "https://127.0.0.1:9297"

# Emulator credentials
$env:AWS_SHARED_CREDENTIALS_FILE = Join-Path `
    $emulatorDir "emulator_credentials"

$env:AWS_CONFIG_FILE = Join-Path `
    $emulatorDir "config"

# TLS configuration
$env:AWS_CA_BUNDLE = Join-Path `
    $emulatorDir "ca.pem"

$env:NODE_EXTRA_CA_CERTS = $env:AWS_CA_BUNDLE

# SDK configuration
$env:AWS_EC2_METADATA_DISABLED = "true"
$env:AWS_DISABLE_HOST_PREFIX_INJECTION = "true"

# Local region
$env:AWS_REGION = "us-east-1"
$env:AWS_DEFAULT_REGION = "us-east-1"

# Disable CLI pager
$env:AWS_PAGER = ""

Write-Host "AWS Emulator environment configured." `
    -ForegroundColor Green

Write-Host "Endpoint: $env:AWS_ENDPOINT_URL"
Write-Host "Region: $env:AWS_REGION"