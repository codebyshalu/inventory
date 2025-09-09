@echo off
echo Starting Angular Development Server...
echo.
echo Server will be available at: http://localhost:4201
echo.
echo Press Ctrl+C to stop the server
echo.
cd /d "%~dp0"
npx ng serve --host 0.0.0.0 --port 4201
pause
