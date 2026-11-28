@echo off
title Pena Cerdik - Moodle (Docker)
cd /d "%~dp0"

where docker >nul 2>&1
if errorlevel 1 goto nodocker

docker info >nul 2>&1
if not errorlevel 1 goto ready
echo Memulakan Docker Desktop...
start "" "C:\Program Files\Docker\Docker\Docker Desktop.exe"

:waitdocker
timeout /t 5 /nobreak >nul
docker info >nul 2>&1
if errorlevel 1 goto waitdocker

:ready
if not exist .env copy .env.example .env >nul
echo.
echo === Memuat turun imej dan menghidupkan Moodle + PostgreSQL ===
docker compose up -d
if errorlevel 1 goto failed
echo.
echo Pemasangan kali pertama ambil beberapa minit.
echo Bila log tunjuk nginx/php-fpm sudah berjalan, buka http://localhost:8080
echo (Tutup tetingkap ini tidak akan hentikan Moodle.)
echo.
docker compose logs -f --tail 40 moodle
goto end

:nodocker
echo Docker tidak dijumpai. Pasang dan buka Docker Desktop dahulu.
pause
goto end

:failed
echo docker compose gagal. Lihat mesej di atas.
pause

:end
