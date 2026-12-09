@echo off
setlocal
cd /d "%~dp0"

echo =============================================
echo       MIKO ANIMATED CHARACTER STUDIO
echo =============================================
echo.
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js was not found. Install Node.js 22 LTS from https://nodejs.org/ and reopen this file.
  pause
  exit /b 1
)
where npm >nul 2>nul
if errorlevel 1 (
  echo npm was not found. Reinstall Node.js 22 LTS and try again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\package.json" goto install_deps
if not exist "node_modules\vitest\package.json" goto install_deps
if not exist "node_modules\@mediapipe\tasks-vision\package.json" goto install_deps
goto deps_ready

:install_deps
echo Installing ALL dependencies, including development dependencies. Internet is required...
call npm install --include=dev
if errorlevel 1 goto failed

:deps_ready
echo.
echo Preparing local face + pose models and MediaPipe WASM assets...
call npm run setup:assets
if errorlevel 1 goto failed
echo.
echo Checking local assets...
call npm run check:assets
if errorlevel 1 goto failed
echo.
echo Starting MIKO. Open http://localhost:5173 in Chrome or Edge.
call npm run dev
if errorlevel 1 goto failed
exit /b 0
:failed
echo.
echo MIKO could not start. Read the error above and check README.md.
pause
exit /b 1
