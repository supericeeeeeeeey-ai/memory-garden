@echo off
chcp 65001 >nul
cd /d "%~dp0"
set "PYTHON_CMD="
where py >nul 2>nul
if not errorlevel 1 (
  py -3 -c "import sys" >nul 2>nul
  if not errorlevel 1 set "PYTHON_CMD=py -3"
)
if not defined PYTHON_CMD (
  where python >nul 2>nul
  if not errorlevel 1 set "PYTHON_CMD=python"
)
if not defined PYTHON_CMD (
  echo.
  echo 没有找到 Python 3，暂时无法打开花园。
  echo 请先到 https://www.python.org/downloads/ 安装 Python 3，再双击本文件。
  echo.
  pause
  exit /b 1
)
%PYTHON_CMD% serve.py
pause
