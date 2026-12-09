$ErrorActionPreference = "Stop"

$endpoint = "https://127.0.0.1:9297"

# Safety guard
if ($env:AWS_ENDPOINT_URL -ne $endpoint) {
    throw "Invalid endpoint. Run connect.ps1 first."
}

if (-not (Test-Path $env:AWS_CA_BUNDLE)) {
    throw "Missing TLS certificate."
}

Write-Host "[1/3] Checking emulator health..."

$health = curl.exe `
    --silent `
    --show-error `
    --fail `
    --max-time 10 `
    --cacert "$env:AWS_CA_BUNDLE" `
    "$endpoint/__admin/health"

if ($LASTEXITCODE -ne 0 -or "$health".Trim() -ne "ok") {
    throw "Emulator health check failed."
}

Write-Host "[PASS] Emulator is healthy" `
    -ForegroundColor Green

Write-Host "[2/3] Checking AWS identity..."

$identityJson = aws sts get-caller-identity `
    --endpoint-url $endpoint `
    --output json

if ($LASTEXITCODE -ne 0) {
    throw "STS request failed."
}

$identity = $identityJson | ConvertFrom-Json

if ($identity.Account -ne "000000000000") {
    throw "Unexpected AWS Account. Aborting."
}

Write-Host "[PASS] Emulator identity verified" `
    -ForegroundColor Green

Write-Host "[3/3] Checking S3 connectivity..."

$s3Result = aws s3api list-buckets `
    --endpoint-url $endpoint `
    --output json

if ($LASTEXITCODE -ne 0) {
    throw "S3 connectivity check failed."
}

$s3 = $s3Result | ConvertFrom-Json

Write-Host "[PASS] S3 is accessible" `
    -ForegroundColor Green

Write-Host "Bucket count: $(@($s3.Buckets).Count)"

Write-Host "All verification checks passed." `
    -ForegroundColor Green