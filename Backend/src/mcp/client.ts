import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { config } from '../config.js';

export const USER_ID_HEADER = 'X-User-Id';

/** Connects to the MCP server on behalf of a user, runs the callback and always closes the connection. */
export async function withMcpClient<T>(userId: number, work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ name: 'wayfare-api', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(config.mcp.url), {
    requestInit: { headers: { Authorization: `Bearer ${config.mcp.token}`, [USER_ID_HEADER]: String(userId) } },
  });
  await client.connect(transport);
  try {
    return await work(client);
  } finally {
    await client.close();
  }
}
