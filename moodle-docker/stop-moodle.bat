@echo off
cd /d "%~dp0"
docker compose down
echo Moodle dihentikan (data disimpan). Guna "docker compose down -v" untuk padam semua data.
pause
