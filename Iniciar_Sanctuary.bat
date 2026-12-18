@echo off
chcp 65001 >nul
title Sanctuary - Portal do Despertar
color 0C

cd /d "%~dp0PaginaInicial"

echo ========================================================
echo          SANCTUARY - ASHES OF THE FIRST FLAME
echo ========================================================
echo.

if not exist "node_modules" (
    echo [INFO] Dependencias nao encontradas. Instalando pacotes...
    call npm.cmd install
    if errorlevel 1 (
        echo [ERRO] Falha ao instalar dependencias do Node.js.
        pause
        exit /b 1
    )
    echo.
)

echo Escolha como deseja iniciar o jogo:
echo   [1] Abrir no Navegador (Rapido - Servidor Vite)
echo   [2] Abrir App Desktop (Janela Nativa Tauri + SQLite)
echo   [3] Compilar Executavel (.exe) Final (Tauri Build)
echo.
set /p MODO="Digite a opcao (Enter = 1): "

if "%MODO%"=="" set "MODO=1"

if "%MODO%"=="2" (
    echo.
    echo [INFO] Iniciando Sanctuary via Tauri Desktop...
    call npm.cmd run tauri dev
    pause
    exit /b 0
)

if "%MODO%"=="3" (
    echo.
    echo [INFO] Gerando executavel do jogo...
    call npm.cmd run tauri build
    pause
    exit /b 0
)

echo.
echo [INFO] Iniciando servidor local em http://localhost:3000/MenuPrincipal.html ...
start "" "http://localhost:3000/MenuPrincipal.html"
call npm.cmd run dev
pause
