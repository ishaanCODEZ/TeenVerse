@echo off
setlocal
title TeenVerse Platform Launcher

echo ====================================================
echo             TEENVERSE PLATFORM LAUNCHER
echo ====================================================
echo.

where node >nul 2>nul
if not errorlevel 1 (
    echo [*] Node.js detected. Launching high-performance TeenVerse Server...
    start http://localhost:4000
    node server.js
    goto :eof
)

where mvn >nul 2>nul
if not errorlevel 1 (
    echo [*] Maven detected. Launching Spring Boot Backend...
    start http://localhost:4000
    mvn spring-boot:run
    goto :eof
)

echo [!] Neither Node.js nor Maven was detected on your PATH.
echo     Please install Node.js (https://nodejs.org) or Apache Maven (https://maven.apache.org).
echo.
pause
