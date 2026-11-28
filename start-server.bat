@echo off
title JJS Manage - Server Production
cd /d "%~dp0"
echo Memeriksa dan menjalankan server JJS Manage di background...
wscript.exe "%~dp0start-background.vbs"
timeout /t 3 >nul

netstat -ano | findstr :3000 | findstr LISTENING >nul
if %errorlevel% equ 0 (
    echo ==========================================================
    echo  SERVER BERHASIL AKTIF (ONLINE) DI PORT 3000!
    echo  - Local URL   : http://localhost:3000
    echo  - Network LAN : http://192.168.100.11:3000
    echo  - Public URL  : https://jjsmanage.toserbaselamat.id
    echo ==========================================================
) else (
    echo Sedang memproses... Server akan aktif dalam beberapa detik.
)
timeout /t 3 >nul
