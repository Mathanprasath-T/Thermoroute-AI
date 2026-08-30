@echo off
cd /d "%~dp0"
echo ======================================================================
echo           Starting ThermoRoute Platform Services
echo ======================================================================
echo.

echo [1/3] Starting Python ML FastAPI Service (Port 8000)...
start "ThermoRoute - ML Service" cmd /k "cd /d "%~dp0ml-service" && python app.py"

timeout /t 2 /nobreak >nul

echo [2/3] Starting Node.js Backend API Server (Port 5000)...
start "ThermoRoute - Backend API" cmd /k "cd /d "%~dp0backend" && (if not exist node_modules\express npm ci) && node server.js"

timeout /t 2 /nobreak >nul

echo [3/3] Starting React Vite Frontend Web App (Port 3000)...
start "ThermoRoute - Frontend Web" cmd /k "cd /d "%~dp0frontend" && (if not exist node_modules\vite\bin\vite.js npm ci) && npm run dev"

echo.
echo ======================================================================
echo   All 3 ThermoRoute services have been launched!
echo   - Web App:    http://localhost:3000
echo   - Backend API: http://localhost:5000/api
echo   - ML Service:  http://localhost:8000
echo ======================================================================
echo.
pause
