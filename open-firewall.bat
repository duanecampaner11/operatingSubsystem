@echo off
:: Right-click -> "Run as administrator". Allows other devices on the LAN to open the system.
cd /d "%~dp0"
set PORT=5050
:: Read PORT from the .env file so the firewall always matches the server
if exist .env (
  for /f "usebackq tokens=1,* delims==" %%a in (".env") do (
    if /i "%%a"=="PORT" set PORT=%%b
  )
)
:: remove any spaces
set PORT=%PORT: =%
netsh advfirewall firewall delete rule name="SurgiSchedule OR (TCP %PORT%)" >nul 2>&1
netsh advfirewall firewall add rule name="SurgiSchedule OR (TCP %PORT%)" dir=in action=allow protocol=TCP localport=%PORT% profile=private,domain
echo.
echo Firewall rule added for port %PORT% (Private/Domain networks).
echo Other devices open:  http://YOUR-PC-IP:%PORT%/
echo (find YOUR-PC-IP with the command: ipconfig  -> IPv4 Address)
echo If your LAN shows as "Public" network in Windows, change it to Private in Settings > Network.
pause
