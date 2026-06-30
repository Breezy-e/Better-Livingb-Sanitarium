@echo off
title Better Living Sanitarium - Offline Launcher
echo ========================================================
echo   BETTER LIVING SANITARIUM - LOCAL LAUNCHER (USB)
echo ========================================================
echo.

:: Check for Node.js
where node >nul 2>nul
if %errorlevel% neq 0 (
    echo [ERROR] Node.js is not installed on this system!
    echo.
    echo To run this application 100%% offline, Node.js is required.
    echo Please install Node.js on this desktop once.
    echo You can download the offline installer onto your USB from:
    echo https://nodejs.org/
    echo.
    pause
    exit /b
)

:: Confirm distribution folder exists
if not exist "dist" (
    echo [ERROR] Built distribution files ('dist' folder) not found!
    echo Please compile the app first, or ensure you copied the 'dist' folder onto your USB drive.
    echo.
    pause
    exit /b
)

echo [SUCCESS] Node.js detected.
echo [INFO] Booting standalone physician console from USB...
echo.

node server-portable.js

pause
