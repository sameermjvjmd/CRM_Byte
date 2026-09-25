@echo off
echo Sending 120 requests...
for /L %%i in (1,1,120) do (
   curl -s -o NUL -w "%%{http_code} " http://localhost:5000/api/audit-logs
)
echo.
echo Done.
