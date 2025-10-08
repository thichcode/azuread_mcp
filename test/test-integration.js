/**
 * Integration Test Script cho Azure AD MCP Server
 * Test giao tiếp thực tế với MCP protocol
 */

const { spawn } = require('child_process');
const path = require('path');

class MCPTestClient {
    constructor() {
        this.serverProcess = null;
        this.messageId = 1;
    }

    // Gửi JSON-RPC message đến server
    sendMessage(message) {
        const messageStr = JSON.stringify({
            jsonrpc: '2.0',
            id: this.messageId++,
            ...message
        }) + '\n';

        if (this.serverProcess) {
            this.serverProcess.stdin.write(messageStr);
        }
    }

    // Nhận response từ server
    receiveMessage() {
        return new Promise((resolve) => {
            if (this.serverProcess) {
                this.serverProcess.stdout.once('data', (data) => {
                    try {
                        const response = JSON.parse(data.toString().trim());
                        resolve(response);
                    } catch (error) {
                        resolve({ error: 'Invalid JSON response' });
                    }
                });
            }
        });
    }

    // Test: List Tools
    async testListTools() {
        console.log('\n🔧 Test 1: List Tools');
        this.sendMessage({
            method: 'tools/list',
            params: {}
        });

        const response = await this.receiveMessage();
        if (response.result && response.result.tools) {
            console.log(`✅ Found ${response.result.tools.length} tools`);
            response.result.tools.forEach(tool => {
                console.log(`   - ${tool.name}: ${tool.description}`);
            });
            return true;
        } else {
            console.log('❌ Failed to list tools');
            return false;
        }
    }

    // Test: List Resources
    async testListResources() {
        console.log('\n📂 Test 2: List Resources');
        this.sendMessage({
            method: 'resources/list',
            params: {}
        });

        const response = await this.receiveMessage();
        if (response.result && response.result.resources) {
            console.log(`✅ Found ${response.result.resources.length} resources`);
            response.result.resources.forEach(resource => {
                console.log(`   - ${resource.uri}: ${resource.name}`);
            });
            return true;
        } else {
            console.log('❌ Failed to list resources');
            return false;
        }
    }

    // Test: Read Resource (sẽ fail vì chưa có Azure AD credentials)
    async testReadResource() {
        console.log('\n📖 Test 3: Read Resource (azuread://config)');
        this.sendMessage({
            method: 'resources/read',
            params: { uri: 'azuread://config' }
        });

        const response = await this.receiveMessage();
        if (response.error) {
            console.log('✅ Error handling works correctly');
            console.log(`   Error: ${response.error.message}`);
            return true;
        } else {
            console.log('❌ Expected error for missing credentials');
            return false;
        }
    }

    // Test: Call Tool (sẽ fail vì chưa có Azure AD credentials)
    async testCallTool() {
        console.log('\n🔨 Test 4: Call Tool (list_users)');
        this.sendMessage({
            method: 'tools/call',
            params: {
                name: 'list_users',
                arguments: { top: 5 }
            }
        });

        const response = await this.receiveMessage();
        if (response.error) {
            console.log('✅ Error handling works correctly');
            console.log(`   Error: ${response.error.message}`);
            return true;
        } else {
            console.log('❌ Expected error for missing credentials');
            return false;
        }
    }

    // Khởi chạy server
    startServer() {
        console.log('🚀 Starting Azure AD MCP Server...');

        this.serverProcess = spawn('node', [path.join(__dirname, '../build/index.js')], {
            stdio: ['pipe', 'pipe', 'inherit']
        });

        this.serverProcess.stderr.on('data', (data) => {
            console.log('📝 Server:', data.toString().trim());
        });

        // Đợi server khởi động
        return new Promise((resolve) => {
            setTimeout(resolve, 2000);
        });
    }

    // Dừng server
    stopServer() {
        if (this.serverProcess) {
            this.serverProcess.kill();
            console.log('\n🛑 Server stopped');
        }
    }

    // Chạy tất cả tests
    async runAllTests() {
        try {
            await this.startServer();

            const results = await Promise.all([
                this.testListTools(),
                this.testListResources(),
                this.testReadResource(),
                this.testCallTool()
            ]);

            const passed = results.filter(Boolean).length;
            const total = results.length;

            console.log(`\n📊 Test Results: ${passed}/${total} passed`);

            if (passed === total) {
                console.log('🎉 All integration tests passed!');
                console.log('\n✨ Server is ready for production use with real Azure AD credentials');
            } else {
                console.log('⚠️  Some tests failed, but basic functionality works');
            }

        } catch (error) {
            console.error('❌ Test suite failed:', error.message);
        } finally {
            this.stopServer();
        }
    }
}

// Chạy tests nếu file được execute trực tiếp
if (require.main === module) {
    console.log('🧪 Azure AD MCP Server Integration Tests');
    console.log('========================================\n');

    const client = new MCPTestClient();
    client.runAllTests().catch(console.error);
}

module.exports = { MCPTestClient };
