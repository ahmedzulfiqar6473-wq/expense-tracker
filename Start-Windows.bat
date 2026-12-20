@echo off
cd /d "%~dp0"
where node >nul 2>&1
if errorlevel 1 (
 echo Install Node.js 22 or 24 LTS from https://nodejs.org/ then reopen this file.
 pause
 exit /b 1
)
set "PORT="
set "HOST=127.0.0.1"
echo Open http://localhost:3000 in Chrome. Keep this window open.
node server.js
pause
