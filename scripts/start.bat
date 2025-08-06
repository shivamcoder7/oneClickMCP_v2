@echo off
echo Starting OneClick MCP Builder...
echo.

REM Check if Node.js is installed
node --version >nul 2>&1
if errorlevel 1 (
    echo Error: Node.js is not installed or not in PATH
    echo Please install Node.js from https://nodejs.org/
    pause
    exit /b 1
)

REM Check if dependencies are installed
if not exist "node_modules" (
    echo Installing dependencies...
    npm install
)

REM Start both frontend and backend
echo Starting development servers...
echo Frontend: http://localhost:3000
echo Backend API: http://localhost:3001
echo.
npm start