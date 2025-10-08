#!/bin/bash

# Azure AD MCP Server Runner Script
# Cách sử dụng bảo mật nhất để chạy server

echo "🔐 Azure AD MCP Server - Secure Runner"
echo "======================================"

# Kiểm tra nếu các biến môi trường đã được set
if [ -z "$AZURE_TENANT_ID" ] || [ -z "$AZURE_CLIENT_ID" ] || [ -z "$AZURE_CLIENT_SECRET" ]; then
    echo ""
    echo "⚠️  Các biến môi trường chưa được thiết lập!"
    echo ""
    echo "Vui lòng thiết lập các biến môi trường trước khi chạy:"
    echo "export AZURE_TENANT_ID=\"your-tenant-id\""
    echo "export AZURE_CLIENT_ID=\"your-client-id\""
    echo "export AZURE_CLIENT_SECRET=\"your-client-secret\""
    echo ""
    echo "Hoặc chạy script với tham số:"
    echo "./run.sh 'your-tenant-id' 'your-client-id' 'your-client-secret'"
    echo ""
    exit 1
fi

echo "✅ Đã tìm thấy cấu hình Azure AD"
echo "🔒 Chạy server với biến môi trường hệ thống (bảo mật)"
echo ""

# Kiểm tra nếu build chưa có, thì build trước
if [ ! -d "build" ]; then
    echo "🏗️  Building project..."
    npm run build
    if [ $? -ne 0 ]; then
        echo "❌ Build thất bại!"
        exit 1
    fi
fi

echo "🚀 Khởi chạy Azure AD MCP Server..."
echo "📝 Server sẽ chạy trên stdio"
echo "⏹️  Nhấn Ctrl+C để dừng server"
echo ""

# Chạy server
npm start
