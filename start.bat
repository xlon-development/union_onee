@echo off
setlocal enabledelayedexpansion

echo ============================================
echo   ONEE 2026 - Starting Services
echo ============================================
echo.

:: Check if Docker is running
docker info >nul 2>&1
if %errorlevel% neq 0 (
    echo [ERROR] Docker is not running. Please start Docker Desktop first.
    pause
    exit /b 1
)

:: Check for environment argument
set "ENV=dev"
if "%1"=="prod" set "ENV=prod"
if "%1"=="production" set "ENV=prod"

if "%ENV%"=="prod" (
    echo [INFO] Starting PRODUCTION environment...
    docker-compose -f docker-compose.prod.yml up -d
) else (
    echo [INFO] Starting DEVELOPMENT environment...
    docker-compose up -d
)

if %errorlevel% equ 0 (
    echo.
    echo ============================================
    echo   Services started successfully!
    echo ============================================
    echo.
    if "%ENV%"=="dev" (
        echo   PostgreSQL:  localhost:5452
        echo   Redis:       localhost:6399
        echo   MinIO:       localhost:9020 (API^)
        echo   MinIO:       localhost:9021 (Console^)
        echo   Prometheus:  localhost:9110
        echo   Grafana:     localhost:3022
    ) else (
        echo   HAProxy:     localhost:80 / localhost:443
        echo   Stats:       localhost:8404
    )
    echo.
    echo   Run 'docker-compose ps' to see container status
    echo ============================================
) else (
    echo.
    echo [ERROR] Failed to start services. Check the logs above.
)

endlocal
