@echo off
REM ============================================================
REM  Remo.ma - Build Script
REM  Just double-click this file to build the project.
REM ============================================================

setlocal
cd /d "%~dp0"
echo.
echo ============================================================
echo  Building Remo.ma
echo ============================================================
echo.

REM Step 1: Verify Node.js is installed
where node >nul 2>&1
if errorlevel 1 (
    echo [ERROR] Node.js is not installed or not in PATH.
    echo Please install Node.js from https://nodejs.org
    pause
    exit /b 1
)

echo [1/4] Node.js found:
node --version
echo.

REM Step 2: Install dependencies if needed
if not exist "node_modules" (
    echo [2/4] Installing dependencies (this may take a few minutes)...
    call npm install
    if errorlevel 1 (
        echo.
        echo [ERROR] npm install failed.
        pause
        exit /b 1
    )
) else (
    echo [2/4] Dependencies already installed (skipping npm install)
)
echo.

REM Step 3: Clean previous build
echo [3/4] Cleaning previous build folder...
if exist ".next" rmdir /s /q ".next"
echo Done.
echo.

REM Step 4: Build
echo [4/4] Building Next.js project...
echo.
call npm run build
if errorlevel 1 (
    echo.
    echo ============================================================
    echo  BUILD FAILED
    echo ============================================================
    echo See the error messages above. Common causes:
    echo   - WooCommerce site (remo.ma) is unreachable
    echo   - .env.local is missing or has wrong values
    echo   - A TypeScript error needs fixing
    echo.
    pause
    exit /b 1
)

echo.
echo ============================================================
echo  BUILD SUCCEEDED
echo ============================================================
echo.
echo You can now:
echo   - Run "npm start" to test the production build locally
echo   - Upload the project to your hosting (Vercel, etc.)
echo.
pause
