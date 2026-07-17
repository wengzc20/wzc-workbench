set "PROJ=%~dp0"
set "PYTHON=python"

REM If python not on PATH, try common install locations
where python >nul 2>&1
if %errorlevel% neq 0 (
    if exist "C:\Users\Administrator\AppData\Local\Programs\Python\Python312\python.exe" (
        set "PYTHON=C:\Users\Administrator\AppData\Local\Programs\Python\Python312\python.exe"
    ) else if exist "C:\Users\Administrator\AppData\Local\Programs\Python\Python313\python.exe" (
        set "PYTHON=C:\Users\Administrator\AppData\Local\Programs\Python\Python313\python.exe"
    ) else (
        echo [WARN] Python not found. Opening existing workbench.html directly...
        start "" "workbench.html"
        pause
        exit /b 0
    )
)

cd /d "%PROJ%"
if %errorlevel% neq 0 (
    echo [ERR] cd failed: %PROJ%
    pause
    exit /b 1
)

echo [1/2] Scanning...
"%PYTHON%" scan.py
if %errorlevel% neq 0 (
    echo [ERR] scan failed: %errorlevel%
    pause
    exit /b 1
)

echo [2/2] Building...
"%PYTHON%" build.py
if %errorlevel% neq 0 (
    echo [ERR] build failed: %errorlevel%
    pause
    exit /b 1
)

echo Done. Opening browser...
start "" "workbench.html"
pause
