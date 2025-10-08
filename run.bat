@echo off
REM Azure AD MCP Server Runner Script for Windows
REM Cach su dung bao mat nhat de chay server

echo 🔐 Azure AD MCP Server - Secure Runner
echo ======================================
echo.

REM Kiem tra bien moi truong
if "%AZURE_TENANT_ID%"=="" (
    echo ⚠️  Cac bien moi truong chua duoc thiet lap!
    echo.
    echo Vui long thiet lap cac bien moi truong truoc khi chay:
    echo set AZURE_TENANT_ID=your-tenant-id
    echo set AZURE_CLIENT_ID=your-client-id
    echo set AZURE_CLIENT_SECRET=your-client-secret
    echo.
    echo Hoac chay script voi tham so:
    echo run.bat "your-tenant-id" "your-client-id" "your-client-secret"
    echo.
    pause
    exit /b 1
)

if "%AZURE_CLIENT_ID%"=="" (
    echo ⚠️  Cac bien moi truong chua duoc thiet lap!
    echo.
    echo Vui long thiet lap cac bien moi truong truoc khi chay:
    echo set AZURE_TENANT_ID=your-tenant-id
    echo set AZURE_CLIENT_ID=your-client-id
    echo set AZURE_CLIENT_SECRET=your-client-secret
    echo.
    echo Hoac chay script voi tham so:
    echo run.bat "your-tenant-id" "your-client-id" "your-client-secret"
    echo.
    pause
    exit /b 1
)

if "%AZURE_CLIENT_SECRET%"=="" (
    echo ⚠️  Cac bien moi truong chua duoc thiet lap!
    echo.
    echo Vui long thiet lap cac bien moi truong truoc khi chay:
    echo set AZURE_TENANT_ID=your-tenant-id
    echo set AZURE_CLIENT_ID=your-client-id
    echo set AZURE_CLIENT_SECRET=your-client-secret
    echo.
    echo Hoac chay script voi tham so:
    echo run.bat "your-tenant-id" "your-client-id" "your-client-secret"
    echo.
    pause
    exit /b 1
)

echo ✅ Da tim thay cau hinh Azure AD
echo 🔒 Chay server voi bien moi truong he thong (bao mat)
echo.

REM Kiem tra neu build chua co, thi build truoc
if not exist "build" (
    echo 🏗️  Building project...
    npm run build
    if errorlevel 1 (
        echo ❌ Build that bai!
        pause
        exit /b 1
    )
)

echo 🚀 Khoi chay Azure AD MCP Server...
echo 📝 Server se chay tren stdio
echo ⏹️  Nhan Ctrl+C de dung server
echo.

REM Chay server
npm start
