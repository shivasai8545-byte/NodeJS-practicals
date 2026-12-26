@echo off
title FoodExpress - Node.js Food Delivery App
cd /d "%~dp0"

echo ==========================================
echo          FOODEXPRESS APPLICATION
echo ==========================================
echo.

where node >nul 2>nul
if errorlevel 1 (
    echo ERROR: Node.js is not installed or not added to PATH.
    echo Install the LTS version from https://nodejs.org/
    echo Then close and reopen this window and try again.
    echo.
    pause
    exit /b 1
)

echo Starting FoodExpress server...
echo Your browser will open at http://localhost:3000
echo Keep this black server window open while using the app.
echo.
start "" "http://localhost:3000"
node server.js

echo.
echo The server has stopped.
pause
