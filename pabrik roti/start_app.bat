@echo off
echo ===================================================
echo   NISA BAKERY SYSTEM - STARTUP SCRIPT
echo ===================================================
echo.
echo Sedang menyiapkan server...
echo Mohon jangan tutup jendela hitam ini selama aplikasi digunakan.
echo.
echo IP Address Anda (untuk akses dari HP):
ipconfig | findstr "IPv4"
echo.

:: Buka browser otomatis
start http://localhost:3000

:: Jalankan server Python
python server.py

pause
