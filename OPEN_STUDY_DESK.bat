@echo off
powershell -NoProfile -ExecutionPolicy Bypass -File "%~dp0open-study-desk.ps1"
if errorlevel 1 pause
