@echo off
echo ========================================
echo   Create Superuser for FreshCart
echo ========================================
echo.
echo Please enter the following details:
echo.
venv\Scripts\python.exe manage.py createsuperuser
