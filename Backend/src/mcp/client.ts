import { Client } from '@modelcontextprotocol/sdk/client/index.js';
import { StreamableHTTPClientTransport } from '@modelcontextprotocol/sdk/client/streamableHttp.js';
import { config } from '../config.js';

/** Opens a connection to the MCP server, runs the callback and always closes the connection. */
export async function withMcpClient<T>(work: (client: Client) => Promise<T>): Promise<T> {
  const client = new Client({ name: 'wayfare-api', version: '1.0.0' });
  const transport = new StreamableHTTPClientTransport(new URL(config.mcp.url), {
    requestInit: { headers: { Authorization: `Bearer ${config.mcp.token}` } },
  });
  await client.connect(transport);
  try {
    return await work(client);
  } finally {
    await client.close();
  }
}
