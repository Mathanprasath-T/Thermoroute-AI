# ThermoRoute Multi-Service PowerShell Launcher
$Root = $PSScriptRoot

Write-Host "======================================================================" -ForegroundColor Cyan
Write-Host "          Starting ThermoRoute Platform Services (PowerShell)         " -ForegroundColor Cyan
Write-Host "======================================================================" -ForegroundColor Cyan

Write-Host "`n[1/3] Starting Python ML FastAPI Service (Port 8000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Root\ml-service'; python app.py"

Start-Sleep -Seconds 2

Write-Host "[2/3] Starting Node.js Backend Server (Port 5000)..." -ForegroundColor Yellow
Start-Process powershell -ArgumentList "-NoExit", "-Command", "Set-Location '$Root\backend'; node server.js"

Start-Sleep -Seconds 2

Write-Host "[3/3] Starting React Frontend Web App (Port 3000)..." -ForegroundColor Yellow
Start-Process cmd.exe -ArgumentList "/k", "cd /d `"$Root\frontend`" && npm run dev"

Write-Host "`n======================================================================" -ForegroundColor Green
Write-Host "  All ThermoRoute services launched successfully!" -ForegroundColor Green
Write-Host "  - Web App:     http://localhost:3000" -ForegroundColor White
Write-Host "  - Backend API: http://localhost:5000/api" -ForegroundColor White
Write-Host "  - ML Service:  http://localhost:8000" -ForegroundColor White
Write-Host "======================================================================`n" -ForegroundColor Green
