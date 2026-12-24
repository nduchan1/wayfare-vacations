import { createHash, timingSafeEqual } from 'node:crypto';
import { StreamableHTTPServerTransport } from '@modelcontextprotocol/sdk/server/streamableHttp.js';
import { Router, type RequestHandler } from 'express';
import { config } from '../config.js';
import { HttpError } from '../errors.js';
import { createMcpServer } from '../mcp/server.js';

const digest = (value: string) => createHash('sha256').update(value).digest();

const requireMcpToken: RequestHandler = (req, _res, next) => {
  if (!timingSafeEqual(digest(req.headers.authorization ?? ''), digest(`Bearer ${config.mcp.token}`))) {
    throw new HttpError(401, 'A valid MCP token is required');
  }
  next();
};

export const mcpRouter = Router();

mcpRouter.use(requireMcpToken);

// Stateless mode: every request gets its own server and transport.
mcpRouter.post('/', async (req, res) => {
  const server = createMcpServer();
  const transport = new StreamableHTTPServerTransport({ sessionIdGenerator: undefined, enableJsonResponse: true });
  res.on('close', () => {
    void transport.close();
    void server.close();
  });
  await server.connect(transport as Parameters<typeof server.connect>[0]);
  await transport.handleRequest(req, res, req.body);
});

mcpRouter.all('/', (_req, res) => {
  res.status(405).set('Allow', 'POST').json({ jsonrpc: '2.0', error: { code: -32000, message: 'Method not allowed' }, id: null });
});
