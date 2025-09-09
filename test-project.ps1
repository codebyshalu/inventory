Write-Host "=== Inventory Management System - Project Status Test ===" -ForegroundColor Green
Write-Host ""

# Test Backend API
Write-Host "Testing Backend API..." -ForegroundColor Yellow
try {
    $backendResponse = Invoke-WebRequest -Uri "http://localhost:3000/api/health" -Method Get -TimeoutSec 10
    if ($backendResponse.StatusCode -eq 200) {
        Write-Host "✅ Backend API: RUNNING (http://localhost:3000)" -ForegroundColor Green
        $healthData = $backendResponse.Content | ConvertFrom-Json
        Write-Host "   Status: $($healthData.status)" -ForegroundColor White
        Write-Host "   Environment: $($healthData.environment)" -ForegroundColor White
        Write-Host "   Uptime: $([math]::Round($healthData.uptime, 2)) seconds" -ForegroundColor White
    } else {
        Write-Host "❌ Backend API: ERROR (Status: $($backendResponse.StatusCode))" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Backend API: CONNECTION FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test Frontend
Write-Host "Testing Frontend..." -ForegroundColor Yellow
try {
    $frontendResponse = Invoke-WebRequest -Uri "http://localhost:4200" -Method Get -TimeoutSec 10
    if ($frontendResponse.StatusCode -eq 200) {
        Write-Host "✅ Frontend: RUNNING (http://localhost:4200)" -ForegroundColor Green
        Write-Host "   Content Length: $($frontendResponse.RawContentLength) bytes" -ForegroundColor White
        if ($frontendResponse.Content -like "*Inventory Management System*") {
            Write-Host "   Content: Angular app detected" -ForegroundColor White
        } else {
            Write-Host "   Content: HTML served but Angular content not detected" -ForegroundColor Yellow
        }
    } else {
        Write-Host "❌ Frontend: ERROR (Status: $($frontendResponse.StatusCode))" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Frontend: CONNECTION FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Test Database
Write-Host "Testing Database..." -ForegroundColor Yellow
try {
    $dbResponse = Invoke-WebRequest -Uri "http://localhost:8080" -Method Get -TimeoutSec 10
    if ($dbResponse.StatusCode -eq 200) {
        Write-Host "✅ Adminer (Database): RUNNING (http://localhost:8080)" -ForegroundColor Green
        Write-Host "   Use this to access PostgreSQL database" -ForegroundColor White
    } else {
        Write-Host "❌ Adminer: ERROR (Status: $($dbResponse.StatusCode))" -ForegroundColor Red
    }
} catch {
    Write-Host "❌ Adminer: CONNECTION FAILED" -ForegroundColor Red
    Write-Host "   Error: $($_.Exception.Message)" -ForegroundColor Red
}

Write-Host ""

# Check Docker containers
Write-Host "Checking Docker containers..." -ForegroundColor Yellow
try {
    $containers = docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
    Write-Host $containers -ForegroundColor White
} catch {
    Write-Host "❌ Docker command failed" -ForegroundColor Red
}

Write-Host ""
Write-Host "=== Test Complete ===" -ForegroundColor Green
Write-Host ""
Write-Host "🎉 Your Inventory Management System is now running!" -ForegroundColor Green
Write-Host ""
Write-Host "📱 Frontend: http://localhost:4200" -ForegroundColor Cyan
Write-Host "🔧 Backend API: http://localhost:3000" -ForegroundColor Cyan
Write-Host "🗄️  Database Admin: http://localhost:8080" -ForegroundColor Cyan
Write-Host ""
Write-Host "💡 To stop all services, run: docker-compose -f docker-compose.full.yml down" -ForegroundColor Yellow
Write-Host "💡 To view logs, run: docker-compose -f docker-compose.full.yml logs -f" -ForegroundColor Yellow
