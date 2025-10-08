# Azure AD MCP Server

Azure AD MCP Server là một MCP (Model Context Protocol) server được thiết kế để thao tác với Azure Active Directory một cách dễ dàng thông qua các công cụ và tài nguyên được định nghĩa sẵn.

## Tính năng

### Công cụ (Tools) có sẵn:

1. **Quản lý User:**
   - `get_user` - Lấy thông tin user theo ID hoặc email
   - `list_users` - Liệt kê users trong tổ chức
   - `create_user` - Tạo user mới
   - `update_user` - Cập nhật thông tin user
   - `delete_user` - Xóa user

2. **Quản lý Group:**
   - `list_groups` - Liệt kê groups trong tổ chức
   - `get_group` - Lấy thông tin group theo ID
   - `add_user_to_group` - Thêm user vào group
   - `remove_user_from_group` - Xóa user khỏi group
   - `get_user_groups` - Lấy danh sách groups của user

3. **Quản lý Guest Users:**
   - `invite_guest_user` - Mời guest user vào tổ chức
   - `list_pending_invitations` - Liệt kê các lời mời đang chờ
   - `remove_invitation` - Xóa lời mời guest user

### Tài nguyên (Resources) có sẵn:

- `azuread://users` - Danh sách users trong Azure AD
- `azuread://groups` - Danh sách groups trong Azure AD
- `azuread://config` - Thông tin cấu hình hiện tại

## Cài đặt

### 1. Chuẩn bị Azure AD Application

Trước khi sử dụng server này, bạn cần tạo một Azure AD Application:

1. Đăng nhập vào [Azure Portal](https://portal.azure.com)
2. Điều hướng đến **Azure Active Directory** > **App registrations**
3. Chọn **New registration**
4. Điền thông tin cần thiết và đăng ký ứng dụng
5. Sau khi tạo, ghi lại:
   - **Application (client) ID**
   - **Directory (tenant) ID**
6. Tạo **Client Secret**:
   - Trong ứng dụng đã tạo, chọn **Certificates & secrets**
   - Chọn **New client secret**
   - Ghi lại giá trị secret (chỉ hiển thị một lần)

### 2. Cấu hình quyền (Permissions)

Ứng dụng cần các quyền Graph API sau:

## 🚀 Test với quyền tối thiểu (Chỉ Guest User):

**Để test chức năng invite guest user:**
- **`User.Invite.All`** - Chỉ cần quyền này để mời guest users

**Để test đầy đủ tính năng:**
- `User.Read.All` - Đọc thông tin users
- `User.ReadWrite.All` - Đọc và ghi thông tin users
- `Group.Read.All` - Đọc thông tin groups
- `Group.ReadWrite.All` - Đọc và ghi thông tin groups
- `Directory.Read.All` - Đọc dữ liệu directory
- `Directory.ReadWrite.All` - Đọc và ghi dữ liệu directory
- `User.Invite.All` - Mời guest users

**Lưu ý quan trọng:** Bạn cần cấp quyền **Admin Consent** cho các quyền này.

### 3. Cài đặt và cấu hình server

```bash
# Clone hoặc tải project
cd azuread_mcp

# Cài đặt dependencies
npm install

# Build project
npm run build
```

### 4. Cấu hình bảo mật (Khuyến nghị)

**⚠️ Quan trọng về bảo mật:**

Để bảo mật thông tin credentials, bạn có **3 cách** sau theo thứ tự bảo mật giảm dần:

#### Cách 1: Sử dụng biến môi trường hệ thống (Khuyến nghị nhất)
```bash
# Set các biến môi trường trong hệ thống/shell
export AZURE_TENANT_ID="your-tenant-id"
export AZURE_CLIENT_ID="your-client-id"
export AZURE_CLIENT_SECRET="your-client-secret"

# Chạy server
npm start
```

#### Cách 2: Tạo file .env nhưng KHÔNG commit vào git
```bash
# Copy file cấu hình mẫu
cp .env.example .env

# Chỉnh sửa file .env với thông tin Azure AD của bạn
# NHỚ: Không commit file .env vào git!
```

#### Cách 3: Sử dụng Azure Key Vault (Doanh nghiệp)
```bash
# Sử dụng Azure Key Vault để quản lý secrets
# Tham khảo: https://docs.microsoft.com/en-us/azure/key-vault/
```

## Sử dụng

### Khởi chạy server

#### Cách bảo mật nhất (Khuyến nghị):

**Linux/Mac:**
```bash
# Set biến môi trường và chạy server
export AZURE_TENANT_ID="your-tenant-id"
export AZURE_CLIENT_ID="your-client-id"
export AZURE_CLIENT_SECRET="your-client-secret"
./run.sh
```

**Windows:**
```cmd
REM Set biến môi trường và chạy server
set AZURE_TENANT_ID=your-tenant-id
set AZURE_CLIENT_ID=your-client-id
set AZURE_CLIENT_SECRET=your-client-secret
run.bat
```

#### Các cách khác:

```bash
# Chạy server trong môi trường production (cần biến môi trường)
npm start

# Chạy trong môi trường development với auto-reload (cần biến môi trường)
npm run dev

# Chạy với Docker (bảo mật cao)
export AZURE_TENANT_ID="your-tenant-id"
export AZURE_CLIENT_ID="your-client-id"
export AZURE_CLIENT_SECRET="your-client-secret"
docker-compose up --build

# Chạy với file .env (ít bảo mật hơn)
# Chỉ nên dùng trong development và KHÔNG commit file .env
npm start
```

### Ví dụ sử dụng với các công cụ

#### 1. Lấy thông tin user

```typescript
// Lấy thông tin user theo ID
await use_mcp_tool("azuread-mcp-server", "get_user", {
  userId: "user-id-or-email@domain.com"
});
```

#### 2. Liệt kê users

```typescript
// Liệt kê 50 users đầu tiên
await use_mcp_tool("azuread-mcp-server", "list_users", {
  top: 50
});

// Lọc users theo điều kiện
await use_mcp_tool("azuread-mcp-server", "list_users", {
  filter: "startswith(displayName,'John')"
});
```

#### 3. Tạo user mới

```typescript
await use_mcp_tool("azuread-mcp-server", "create_user", {
  displayName: "Nguyễn Văn A",
  userPrincipalName: "nguyenvana@yourdomain.com",
  password: "SecurePassword123!",
  givenName: "Văn A",
  surname: "Nguyễn"
});
```

#### 4. Cập nhật thông tin user

```typescript
await use_mcp_tool("azuread-mcp-server", "update_user", {
  userId: "user-id",
  displayName: "Nguyễn Văn B"
});
```

#### 5. Quản lý groups

```typescript
// Liệt kê groups
await use_mcp_tool("azuread-mcp-server", "list_groups", {
  top: 20
});

// Thêm user vào group
await use_mcp_tool("azuread-mcp-server", "add_user_to_group", {
  groupId: "group-id",
  userId: "user-id"
});

// Lấy danh sách groups của user
await use_mcp_tool("azuread-mcp-server", "get_user_groups", {
  userId: "user-id"
});
```

#### 6. Mời guest users

```typescript
// Mời guest user vào tổ chức
await use_mcp_tool("azuread-mcp-server", "invite_guest_user", {
  email: "partner@externalcompany.com",
  displayName: "External Partner",
  redirectUrl: "https://myapp.company.com",
  message: "Welcome! Please join our collaboration space.",
  sendInvitationMessage: true
});

// Liệt kê các lời mời đang chờ
await use_mcp_tool("azuread-mcp-server", "list_pending_invitations", {
  top: 10
});

// Xóa lời mời nếu cần
await use_mcp_tool("azuread-mcp-server", "remove_invitation", {
  invitationId: "invitation-id"
});
```

### Ví dụ sử dụng với tài nguyên

#### Đọc danh sách users

```typescript
const users = await access_mcp_resource("azuread-mcp-server", "azuread://users");
console.log(users.text); // JSON string chứa danh sách users
```

#### Đọc danh sách groups

```typescript
const groups = await access_mcp_resource("azuread-mcp-server", "azuread://groups");
console.log(groups.text); // JSON string chứa danh sách groups
```

## Cấu trúc project

```
azuread_mcp/
├── src/
│   └── index.ts          # Main server file
├── test/
│   ├── test-mock.ts      # Mock tests (không cần Azure AD)
│   └── test-integration.js # Integration tests (test giao tiếp MCP)
├── build/                # Compiled JavaScript (auto-generated)
├── package.json          # Dependencies và scripts
├── tsconfig.json         # TypeScript configuration
├── .env.example          # Environment variables template
└── README.md            # Tài liệu này
```

## Kiểm tra và Test

### Test nhanh (không cần Azure AD credentials)

```bash
# Test cấu trúc cơ bản
npm run test:mock

# Test giao tiếp MCP protocol
npm run test:integration

# Chạy tất cả tests
npm run test:all
```

### Test với Azure AD thực tế

#### Test với quyền tối thiểu (Chỉ Guest User):

```bash
# 1. Tạo Azure AD App với chỉ quyền User.Invite.All
# 2. Set credentials với quyền tối thiểu
export AZURE_TENANT_ID="your-tenant-id"
export AZURE_CLIENT_ID="your-client-id"
export AZURE_CLIENT_SECRET="your-client-secret"

# 3. Chạy server
npm start

# 4. Test chức năng invite guest
# Chỉ chức năng invite guest sẽ hoạt động
# Các chức năng khác sẽ báo lỗi "insufficient privileges"
```

#### Test với đầy đủ quyền:

```bash
# 1. Set credentials với đầy đủ quyền
export AZURE_TENANT_ID="your-tenant-id"
export AZURE_CLIENT_ID="your-client-id"
export AZURE_CLIENT_SECRET="your-client-secret"

# 2. Chạy server
npm start

# 3. Test tất cả chức năng
# Tất cả user/group management sẽ hoạt động
```

**Lưu ý:** Server sẽ chạy ổn với bất kỳ quyền nào, chỉ có chức năng tương ứng với quyền bị thiếu sẽ báo lỗi "insufficient privileges".

## Lưu ý quan trọng

1. **🔒 Bảo mật (Rất quan trọng):**
   - **KHÔNG BAO GIỜ** commit file `.env` vào git hoặc chia sẻ với người khác
   - Sử dụng biến môi trường hệ thống thay vì file .env khi có thể
   - Xóa file `.env` sau khi sử dụng nếu không cần thiết
   - Trong môi trường production, sử dụng Azure Key Vault hoặc secret management tools

2. **🔑 Quyền hạn:** Đảm bảo ứng dụng Azure AD có đủ quyền để thực hiện các thao tác cần thiết

3. **⚡ Rate Limits:** Microsoft Graph API có giới hạn rate, chú ý khi thực hiện các thao tác hàng loạt

4. **🛠️ Error Handling:** Server sẽ trả về lỗi chi tiết nếu có vấn đề về authentication hoặc authorization

## Troubleshooting

### Lỗi thường gặp:

1. **"Azure AD configuration is incomplete"**
   - Kiểm tra các biến môi trường đã được set chính xác
   - Nếu dùng file .env, đảm bảo file tồn tại và có đủ thông tin
   - Nếu dùng biến môi trường hệ thống, kiểm tra bằng lệnh `echo $AZURE_TENANT_ID`

2. **"Insufficient privileges" hoặc "Access denied"**
   - Kiểm tra ứng dụng Azure AD đã được cấp đủ quyền trong Azure Portal
   - Đảm bảo Admin Consent đã được cấp cho các quyền cần thiết
   - Kiểm tra user chạy ứng dụng có đủ quyền trong Azure AD

3. **"Request failed với status code 404"**
   - Kiểm tra User ID hoặc Group ID có tồn tại không
   - Đảm bảo quyền truy cập vào resource đó

4. **"Authentication failed" hoặc "Invalid client secret"**
   - Kiểm tra Client Secret còn hiệu lực (chúng có thể hết hạn sau 1-2 năm)
   - Tạo Client Secret mới nếu cần thiết
   - Đảm bảo thông tin Tenant ID và Client ID chính xác

5. **"File .env not found" (Chỉ khi dùng file .env)**
   - Copy `.env.example` thành `.env` và điền thông tin
   - Đảm bảo file .env ở cùng thư mục với file chạy server

## Đóng góp

Mọi đóng góp đều được chào đón! Vui lòng tạo issue hoặc pull request trên repository.

## License

MIT License - xem file LICENSE để biết thêm chi tiết.
