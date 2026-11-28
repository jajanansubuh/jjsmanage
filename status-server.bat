@echo off
title JJS Manage - Server & Access Monitor
cd /d "%~dp0"
powershell.exe -NoProfile -ExecutionPolicy Bypass -File "%~dp0monitor.ps1"
