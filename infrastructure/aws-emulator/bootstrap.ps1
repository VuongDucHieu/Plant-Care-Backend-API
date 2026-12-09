$ErrorActionPreference = "Stop"

$endpoint = "https://127.0.0.1:9297"
$bucketName = "plant-care-lab-media"

# Verify local environment before creating resources
& "$PSScriptRoot\verify.ps1"

Write-Host "Checking bucket: $bucketName"

$result = aws s3api list-buckets `
    --endpoint-url $endpoint `
    --output json

if ($LASTEXITCODE -ne 0) {
    throw "Unable to list buckets."
}

$existingBuckets = $result | ConvertFrom-Json

$bucketExists = @(
    $existingBuckets.Buckets |
        Where-Object { $_.Name -eq $bucketName }
).Count -gt 0

if ($bucketExists) {
    Write-Host "[SKIP] Bucket already exists." `
        -ForegroundColor Yellow
}
else {
    aws s3api create-bucket `
        --bucket $bucketName `
        --region us-east-1 `
        --endpoint-url $endpoint

    if ($LASTEXITCODE -ne 0) {
        throw "Failed to create bucket."
    }

    Write-Host "[CREATED] $bucketName" `
        -ForegroundColor Green
}

Write-Host "Bootstrap completed successfully."