@echo off
echo Menghentikan server JJS Manage di port 3000...
for /f "tokens=5" %%a in ('netstat -aon ^| findstr :3000 ^| findstr LISTENING') do (
    taskkill /F /PID %%a >nul 2>&1
)
echo Server berhasil dihentikan.
timeout /t 3 >nul

