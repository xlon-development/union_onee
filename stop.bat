@echo off
setlocal enabledelayedexpansion

echo ============================================
echo   ONEE 2026 - Stopping Services
echo ============================================
echo.

:: Check for environment argument
set "ENV=dev"
if "%1"=="prod" set "ENV=prod"
if "%1"=="production" set "ENV=prod"

if "%ENV%"=="prod" (
    echo [INFO] Stopping PRODUCTION environment...
    docker-compose -f docker-compose.prod.yml down
) else (
    echo [INFO] Stopping DEVELOPMENT environment...
    docker-compose down
)

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo   Services stopped successfully!
    echo ============================================
) else (
    echo.
    echo [ERROR] Failed to stop services. Check the logs above.
)

endlocal
