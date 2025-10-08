import { Server } from '@modelcontextprotocol/sdk/server/index.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import {
  CallToolRequestSchema,
  ErrorCode,
  ListResourcesRequestSchema,
  ListToolsRequestSchema,
  McpError,
  ReadResourceRequestSchema,
} from '@modelcontextprotocol/sdk/types.js';
import * as msal from '@azure/msal-node';
import { Client } from '@microsoft/microsoft-graph-client';
import { TokenCredentialAuthenticationProvider } from '@microsoft/microsoft-graph-client/authProviders/azureTokenCredentials/index.js';
import { ClientSecretCredential } from '@azure/identity';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

interface AzureADConfig {
  tenantId: string;
  clientId: string;
  clientSecret: string;
  scopes: string[];
}

export class AzureADMCPServer {
  private server: Server;
  private graphClient: Client | null = null;
  private config: AzureADConfig;

  constructor() {
    this.config = {
      tenantId: process.env.AZURE_TENANT_ID || '',
      clientId: process.env.AZURE_CLIENT_ID || '',
      clientSecret: process.env.AZURE_CLIENT_SECRET || '',
      scopes: ['https://graph.microsoft.com/.default']
    };

    this.server = new Server(
      {
        name: 'azuread-mcp-server',
        version: '1.0.0',
      },
      {
        capabilities: {
          tools: {},
          resources: {},
        },
      }
    );

    this.setupHandlers();
  }

  private async initializeGraphClient(): Promise<void> {
    if (!this.config.tenantId || !this.config.clientId || !this.config.clientSecret) {
      throw new Error('Azure AD configuration is incomplete. Please set AZURE_TENANT_ID, AZURE_CLIENT_ID, and AZURE_CLIENT_SECRET environment variables.');
    }

    const credential = new ClientSecretCredential(
      this.config.tenantId,
      this.config.clientId,
      this.config.clientSecret
    );

    this.graphClient = Client.initWithMiddleware({
      authProvider: new TokenCredentialAuthenticationProvider(credential, {
        scopes: this.config.scopes
      })
    });
  }

  // Check if specific permission is available for testing
  private hasPermission(requiredScopes: string[]): boolean {
    // This is a simple check - in production you might want more sophisticated permission checking
    return this.graphClient !== null;
  }

  private setupHandlers(): void {
    // List available tools
    this.server.setRequestHandler(ListToolsRequestSchema, async () => {
      return {
        tools: [
          {
            name: 'get_user',
            description: 'Get user information by user ID or email',
            inputSchema: {
              type: 'object',
              properties: {
                userId: {
                  type: 'string',
                  description: 'User ID or email address'
                }
              },
              required: ['userId']
            }
          },
          {
            name: 'list_users',
            description: 'List users in the organization',
            inputSchema: {
              type: 'object',
              properties: {
                filter: {
                  type: 'string',
                  description: 'Filter expression (optional)'
                },
                top: {
                  type: 'number',
                  description: 'Number of users to return (default: 100)'
                }
              }
            }
          },
          {
            name: 'create_user',
            description: 'Create a new user',
            inputSchema: {
              type: 'object',
              properties: {
                displayName: {
                  type: 'string',
                  description: 'Display name for the user'
                },
                userPrincipalName: {
                  type: 'string',
                  description: 'User principal name (email)'
                },
                password: {
                  type: 'string',
                  description: 'Password for the user'
                },
                givenName: {
                  type: 'string',
                  description: 'First name (optional)'
                },
                surname: {
                  type: 'string',
                  description: 'Last name (optional)'
                }
              },
              required: ['displayName', 'userPrincipalName', 'password']
            }
          },
          {
            name: 'update_user',
            description: 'Update user information',
            inputSchema: {
              type: 'object',
              properties: {
                userId: {
                  type: 'string',
                  description: 'User ID to update'
                },
                displayName: {
                  type: 'string',
                  description: 'New display name (optional)'
                },
                givenName: {
                  type: 'string',
                  description: 'New first name (optional)'
                },
                surname: {
                  type: 'string',
                  description: 'New last name (optional)'
                }
              },
              required: ['userId']
            }
          },
          {
            name: 'delete_user',
            description: 'Delete a user',
            inputSchema: {
              type: 'object',
              properties: {
                userId: {
                  type: 'string',
                  description: 'User ID to delete'
                }
              },
              required: ['userId']
            }
          },
          {
            name: 'list_groups',
            description: 'List groups in the organization',
            inputSchema: {
              type: 'object',
              properties: {
                filter: {
                  type: 'string',
                  description: 'Filter expression (optional)'
                },
                top: {
                  type: 'number',
                  description: 'Number of groups to return (default: 100)'
                }
              }
            }
          },
          {
            name: 'get_group',
            description: 'Get group information by group ID',
            inputSchema: {
              type: 'object',
              properties: {
                groupId: {
                  type: 'string',
                  description: 'Group ID'
                }
              },
              required: ['groupId']
            }
          },
          {
            name: 'add_user_to_group',
            description: 'Add a user to a group',
            inputSchema: {
              type: 'object',
              properties: {
                groupId: {
                  type: 'string',
                  description: 'Group ID'
                },
                userId: {
                  type: 'string',
                  description: 'User ID to add'
                }
              },
              required: ['groupId', 'userId']
            }
          },
          {
            name: 'remove_user_from_group',
            description: 'Remove a user from a group',
            inputSchema: {
              type: 'object',
              properties: {
                groupId: {
                  type: 'string',
                  description: 'Group ID'
                },
                userId: {
                  type: 'string',
                  description: 'User ID to remove'
                }
              },
              required: ['groupId', 'userId']
            }
          },
          {
            name: 'get_user_groups',
            description: 'Get groups for a specific user',
            inputSchema: {
              type: 'object',
              properties: {
                userId: {
                  type: 'string',
                  description: 'User ID'
                }
              },
              required: ['userId']
            }
          },
          {
            name: 'invite_guest_user',
            description: 'Invite a guest user to the organization',
            inputSchema: {
              type: 'object',
              properties: {
                email: {
                  type: 'string',
                  description: 'Email address of the guest user'
                },
                displayName: {
                  type: 'string',
                  description: 'Display name for the guest user'
                },
                redirectUrl: {
                  type: 'string',
                  description: 'Redirect URL after invitation acceptance (optional)'
                },
                message: {
                  type: 'string',
                  description: 'Custom invitation message (optional)'
                },
                sendInvitationMessage: {
                  type: 'boolean',
                  description: 'Whether to send invitation email (default: true)'
                }
              },
              required: ['email', 'displayName']
            }
          },
          {
            name: 'list_pending_invitations',
            description: 'List pending guest user invitations',
            inputSchema: {
              type: 'object',
              properties: {
                top: {
                  type: 'number',
                  description: 'Number of invitations to return (default: 100)'
                }
              }
            }
          },
          {
            name: 'remove_invitation',
            description: 'Remove a pending guest user invitation',
            inputSchema: {
              type: 'object',
              properties: {
                invitationId: {
                  type: 'string',
                  description: 'Invitation ID to remove'
                }
              },
              required: ['invitationId']
            }
          }
        ]
      };
    });

    // Handle tool calls
    this.server.setRequestHandler(CallToolRequestSchema, async (request) => {
      try {
        await this.initializeGraphClient();

        const { name, arguments: args } = request.params;

        if (!args || typeof args !== 'object') {
          throw new McpError(ErrorCode.InvalidRequest, 'Invalid arguments provided');
        }

        switch (name) {
          case 'get_user':
            return await this.getUser((args as any).userId);

          case 'list_users':
            return await this.listUsers((args as any).filter, (args as any).top);

          case 'create_user':
            return await this.createUser(args as any);

          case 'update_user':
            return await this.updateUser(args as any);

          case 'delete_user':
            return await this.deleteUser((args as any).userId);

          case 'list_groups':
            return await this.listGroups((args as any).filter, (args as any).top);

          case 'get_group':
            return await this.getGroup((args as any).groupId);

          case 'add_user_to_group':
            return await this.addUserToGroup((args as any).groupId, (args as any).userId);

          case 'remove_user_from_group':
            return await this.removeUserFromGroup((args as any).groupId, (args as any).userId);

          case 'get_user_groups':
            return await this.getUserGroups((args as any).userId);

          case 'invite_guest_user':
            return await this.inviteGuestUser(args as any);

          case 'list_pending_invitations':
            return await this.listPendingInvitations((args as any).top);

          case 'remove_invitation':
            return await this.removeInvitation((args as any).invitationId);

          default:
            throw new McpError(ErrorCode.MethodNotFound, `Unknown tool: ${name}`);
        }
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          `Error executing tool: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });

    // List available resources
    this.server.setRequestHandler(ListResourcesRequestSchema, async () => {
      return {
        resources: [
          {
            uri: 'azuread://users',
            name: 'Azure AD Users',
            description: 'List of users in Azure Active Directory',
            mimeType: 'application/json'
          },
          {
            uri: 'azuread://groups',
            name: 'Azure AD Groups',
            description: 'List of groups in Azure Active Directory',
            mimeType: 'application/json'
          },
          {
            uri: 'azuread://config',
            name: 'Azure AD Configuration',
            description: 'Current Azure AD configuration status',
            mimeType: 'application/json'
          }
        ]
      };
    });

    // Read resources
    this.server.setRequestHandler(ReadResourceRequestSchema, async (request) => {
      try {
        await this.initializeGraphClient();

        const { uri } = request.params;

        switch (uri) {
          case 'azuread://users':
            return await this.getUsersResource();

          case 'azuread://groups':
            return await this.getGroupsResource();

          case 'azuread://config':
            return await this.getConfigResource();

          default:
            throw new McpError(ErrorCode.InvalidRequest, `Unknown resource: ${uri}`);
        }
      } catch (error) {
        throw new McpError(
          ErrorCode.InternalError,
          `Error reading resource: ${error instanceof Error ? error.message : String(error)}`
        );
      }
    });
  }

  // User operations
  private async getUser(userId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const user = await this.graphClient.api(`/users/${userId}`).get();
    return {
      content: [{ type: 'text', text: JSON.stringify(user, null, 2) }]
    };
  }

  private async listUsers(filter?: string, top = 100) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    let query = this.graphClient.api('/users').top(top);
    if (filter) {
      query = query.filter(filter);
    }

    const users = await query.get();
    return {
      content: [{ type: 'text', text: JSON.stringify(users, null, 2) }]
    };
  }

  private async createUser(userData: any) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const user = {
      displayName: userData.displayName,
      userPrincipalName: userData.userPrincipalName,
      passwordProfile: {
        password: userData.password,
        forceChangePasswordNextSignIn: false
      },
      accountEnabled: true,
      ...(userData.givenName && { givenName: userData.givenName }),
      ...(userData.surname && { surname: userData.surname })
    };

    const result = await this.graphClient.api('/users').post(user);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }

  private async updateUser(userData: any) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const updateData: any = {};
    if (userData.displayName) updateData.displayName = userData.displayName;
    if (userData.givenName) updateData.givenName = userData.givenName;
    if (userData.surname) updateData.surname = userData.surname;

    const result = await this.graphClient.api(`/users/${userData.userId}`).patch(updateData);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }

  private async deleteUser(userId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    await this.graphClient.api(`/users/${userId}`).delete();
    return {
      content: [{ type: 'text', text: `User ${userId} deleted successfully` }]
    };
  }

  // Group operations
  private async listGroups(filter?: string, top = 100) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    let query = this.graphClient.api('/groups').top(top);
    if (filter) {
      query = query.filter(filter);
    }

    const groups = await query.get();
    return {
      content: [{ type: 'text', text: JSON.stringify(groups, null, 2) }]
    };
  }

  private async getGroup(groupId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const group = await this.graphClient.api(`/groups/${groupId}`).get();
    return {
      content: [{ type: 'text', text: JSON.stringify(group, null, 2) }]
    };
  }

  private async addUserToGroup(groupId: string, userId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const result = await this.graphClient.api(`/groups/${groupId}/members/$ref`).post({
      '@odata.id': `https://graph.microsoft.com/v1.0/users/${userId}`
    });

    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }

  private async removeUserFromGroup(groupId: string, userId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    await this.graphClient.api(`/groups/${groupId}/members/${userId}/$ref`).delete();
    return {
      content: [{ type: 'text', text: `User ${userId} removed from group ${groupId}` }]
    };
  }

  private async getUserGroups(userId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const groups = await this.graphClient.api(`/users/${userId}/memberOf`).get();
    return {
      content: [{ type: 'text', text: JSON.stringify(groups, null, 2) }]
    };
  }

  // Resource operations
  private async getUsersResource() {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const users = await this.graphClient.api('/users').top(50).get();
    return {
      contents: [{ uri: 'azuread://users', mimeType: 'application/json', text: JSON.stringify(users, null, 2) }]
    };
  }

  private async getGroupsResource() {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const groups = await this.graphClient.api('/groups').top(50).get();
    return {
      contents: [{ uri: 'azuread://groups', mimeType: 'application/json', text: JSON.stringify(groups, null, 2) }]
    };
  }

  private async getConfigResource() {
    const config = {
      tenantId: this.config.tenantId,
      clientId: this.config.clientId,
      scopes: this.config.scopes,
      initialized: this.graphClient !== null
    };

    return {
      contents: [{ uri: 'azuread://config', mimeType: 'application/json', text: JSON.stringify(config, null, 2) }]
    };
  }

  // Guest user invitation operations
  private async inviteGuestUser(invitationData: any) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const invitation = {
      invitedUserEmailAddress: invitationData.email,
      invitedUserDisplayName: invitationData.displayName,
      inviteRedirectUrl: invitationData.redirectUrl || `https://myapplications.microsoft.com/?tenantid=${this.config.tenantId}`,
      sendInvitationMessage: invitationData.sendInvitationMessage !== undefined ? invitationData.sendInvitationMessage : true,
      ...(invitationData.message && { customizedMessageBody: invitationData.message })
    };

    const result = await this.graphClient.api('/invitations').post(invitation);
    return {
      content: [{ type: 'text', text: JSON.stringify(result, null, 2) }]
    };
  }

  private async listPendingInvitations(top = 100) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    const invitations = await this.graphClient.api('/invitations').top(top).get();
    return {
      content: [{ type: 'text', text: JSON.stringify(invitations, null, 2) }]
    };
  }

  private async removeInvitation(invitationId: string) {
    if (!this.graphClient) throw new Error('Graph client not initialized');

    await this.graphClient.api(`/invitations/${invitationId}`).delete();
    return {
      content: [{ type: 'text', text: `Invitation ${invitationId} removed successfully` }]
    };
  }

  async run(): Promise<void> {
    const transport = new StdioServerTransport();
    await this.server.connect(transport);
    console.error('Azure AD MCP Server running on stdio');
  }
}

// Start the server
const server = new AzureADMCPServer();
server.run().catch(console.error);
