@echo off
cd /d "%~dp0"
if not exist dist\index.html call npm run build
start "" cmd /c "timeout /t 3 /nobreak >nul & start http://127.0.0.1:5173"
call npm start
pause
