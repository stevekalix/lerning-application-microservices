@echo off
REM LMS Complete Auto-Setup - One Click!
REM Creates databases + starts services automatically

echo ========================================
echo LMS Auto-Setup Complete System
echo ========================================
echo.

REM Check if MySQL is installed
mysql --version >nul 2>&1
if errorlevel 1 (
    echo ERROR: MySQL is not installed or not in PATH
    echo Please install MySQL 8.x first
    pause
    exit /b 1
)

echo Creating databases...
mysql -u root -proot123 -e "CREATE DATABASE IF NOT EXISTS user_db; CREATE DATABASE IF NOT EXISTS course_db; CREATE DATABASE IF NOT EXISTS enrollment_db;" >nul 2>&1

if errorlevel 1 (
    echo.
    echo ERROR: Failed to create databases
    echo Check that MySQL is running and credentials are correct
    pause
    exit /b 1
)

echo.
echo ========================================
echo ✓ Databases created successfully!
echo ========================================
echo.
echo Databases ready:
mysql -u root -proot123 -e "SHOW DATABASES LIKE '%_db';"
echo.
echo Next steps:
echo 1. Services will auto-create tables when they start
echo 2. Start services in this order:
echo    - Eureka Server (port 8761)
echo    - API Gateway (port 8080)
echo    - User Service (port 8081) - auto-creates users table
echo    - Course Service (port 8082) - auto-creates courses table
echo    - Enrollment Service (port 8083) - auto-creates enrollments table
echo.
echo See AUTO_DATABASE_SETUP.md for detailed instructions
echo.
pause

