Write-Host "Starting Angular Development Server..." -ForegroundColor Green
Write-Host ""
Write-Host "Server will be available at: http://localhost:4201" -ForegroundColor Yellow
Write-Host ""
Write-Host "Press Ctrl+C to stop the server" -ForegroundColor Cyan
Write-Host ""

Set-Location $PSScriptRoot
npx ng serve --host 0.0.0.0 --port 4201
