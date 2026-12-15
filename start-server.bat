@echo off
cd /d "%~dp0"
title SurgiSchedule OR Server
if not exist node_modules (
  echo node_modules folder is missing. Copy it from a PC that has internet, or run "npm install" once with internet.
  pause & exit /b 1
)
if not exist .env copy .env.example .env >nul
:loop
node server.js
echo.
echo Server stopped. Restarting in 5 seconds... (close this window to stop)
timeout /t 5 >nul
goto loop
