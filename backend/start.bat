@echo off
echo ========================================
echo   FreshCart Backend Server
echo ========================================
echo.
echo Starting Django development server...
echo.
call venv\Scripts\activate
python manage.py runserver
