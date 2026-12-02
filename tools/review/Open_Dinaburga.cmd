@echo off
setlocal DisableDelayedExpansion
set "FORTRESS_PYTHON=%LOCALAPPDATA%\Programs\Python\Python313\python.exe"
if not exist "%FORTRESS_PYTHON%" set "FORTRESS_PYTHON=%USERPROFILE%\AppData\Local\Programs\Python\Python313\python.exe"
if not exist "%FORTRESS_PYTHON%" (
    echo Python 3.13 was not found at "%FORTRESS_PYTHON%".
    pause
    exit /b 1
)
set "FORTRESS_PREVIEW_OPTION="
if /I "%~1"=="--no-browser" set "FORTRESS_PREVIEW_OPTION=--no-browser"
"%FORTRESS_PYTHON%" "%~dp0serve_preview.py" %FORTRESS_PREVIEW_OPTION%
if errorlevel 1 (
    pause
    exit /b 1
)
