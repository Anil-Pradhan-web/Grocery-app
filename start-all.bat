@echo off
echo ========================================
echo   Grocery App - Full Stack Startup
echo ========================================
echo.
echo Starting both Backend and Frontend...
echo.
echo Backend: http://127.0.0.1:8000
echo Frontend: http://localhost:5173
echo.
echo Close both windows to stop the servers
echo.

start "Grocery App - Backend" cmd /k "cd backend && call venv\Scripts\activate && python manage.py runserver"
timeout /t 3 /nobreak > nul
start "Grocery App - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ✅ Both servers are starting in separate windows!
echo.
pause
