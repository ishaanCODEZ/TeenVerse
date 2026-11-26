$ErrorActionPreference = 'SilentlyContinue'

Write-Host "====================================================" -ForegroundColor Cyan
Write-Host "            TEENVERSE PLATFORM LAUNCHER" -ForegroundColor Cyan
Write-Host "====================================================" -ForegroundColor Cyan
Write-Host ""

if (Get-Command node -ErrorAction SilentlyContinue) {
    Write-Host "[*] Node.js detected. Launching TeenVerse Server on http://localhost:4000..." -ForegroundColor Green
    Start-Process "http://localhost:4000"
    node server.js
    exit 0
}

if (Get-Command mvn -ErrorAction SilentlyContinue) {
    Write-Host "[*] Maven detected. Launching Spring Boot on http://localhost:4000..." -ForegroundColor Green
    Start-Process "http://localhost:4000"
    mvn spring-boot:run
    exit 0
}

Write-Host "[!] Neither Node.js nor Maven was found on your system." -ForegroundColor Red
Write-Host "    Install Node.js (https://nodejs.org) or Apache Maven." -ForegroundColor Yellow
pause
