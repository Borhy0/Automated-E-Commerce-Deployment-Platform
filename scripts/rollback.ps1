param (
    [string]$TargetTag = "latest"
)

Write-Host "==========================================================" -ForegroundColor Yellow
Write-Host "⚡ INITIATING PLATFORM AUTOMATED ROLLBACK" -ForegroundColor Yellow
Write-Host "Target Tag / Version: $TargetTag" -ForegroundColor Yellow
Write-Host "==========================================================" -ForegroundColor Yellow

if (Test-Path .last_stable_tag) {
    $recorded = (Get-Content .last_stable_tag).Trim()
    if ($recorded) {
        $TargetTag = $recorded
        Write-Host "Found recorded stable version: $TargetTag" -ForegroundColor Cyan
    }
}

$env:IMAGE_TAG = $TargetTag
Write-Host "==> Restarting Docker Compose stack with tag: $TargetTag..." -ForegroundColor Cyan
docker compose up -d --remove-orphans

Start-Sleep -Seconds 5
try {
    $res = Invoke-RestMethod -Uri "http://localhost/health" -TimeoutSec 5 -ErrorAction Stop
    Write-Host "✅ Rollback completed successfully. System is healthy!" -ForegroundColor Green
} catch {
    Write-Host "⚠️ Warning: Health check did not return 200: $_" -ForegroundColor Yellow
}
