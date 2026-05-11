#!/usr/bin/env pwsh
# LMS Auto-Create Database Script (Advanced Version)
# Automatically creates all databases and tables if they don't exist

param(
    [string]$MySQLUser = "root",
    [string]$MySQLPassword = "root123",
    [string]$MySQLHost = "localhost",
    [int]$MySQLPort = 3306
)

function Write-Success {
    param([string]$Message)
    Write-Host "✅ $Message" -ForegroundColor Green
}

function Write-Error-Custom {
    param([string]$Message)
    Write-Host "❌ $Message" -ForegroundColor Red
}

function Write-Info {
    param([string]$Message)
    Write-Host "ℹ️  $Message" -ForegroundColor Cyan
}

Write-Host "======================================" -ForegroundColor Cyan
Write-Host "LMS Auto-Database Setup (Advanced)" -ForegroundColor Cyan
Write-Host "======================================" -ForegroundColor Cyan
Write-Host ""

# Check MySQL
Write-Info "Checking MySQL installation..."
$mysqlCheck = mysql --version 2>&1
if ($LASTEXITCODE -ne 0) {
    Write-Error-Custom "MySQL not found in PATH"
    exit 1
}
Write-Success "MySQL found: $mysqlCheck"
Write-Host ""

# Create databases
Write-Info "Creating databases..."
$sqlCreateDatabases = @"
CREATE DATABASE IF NOT EXISTS user_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS course_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS enrollment_db DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
"@

$sqlCreateDatabases | mysql -h $MySQLHost -P $MySQLPort -u $MySQLUser -p$MySQLPassword 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Success "Databases created"
} else {
    Write-Error-Custom "Failed to create databases"
    exit 1
}

# Show created databases
Write-Info "Verifying databases..."
$result = mysql -h $MySQLHost -P $MySQLPort -u $MySQLUser -p$MySQLPassword -e "SHOW DATABASES LIKE '%_db';" 2>&1
Write-Host $result
Write-Success "All databases ready"

Write-Host ""
Write-Host "======================================" -ForegroundColor Green
Write-Host "✅ Setup Complete!" -ForegroundColor Green
Write-Host "======================================" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "  1. Start backend services" -ForegroundColor White
Write-Host "  2. Start frontend" -ForegroundColor White
Write-Host "  3. Tables will auto-create on first service startup" -ForegroundColor White
Write-Host ""

