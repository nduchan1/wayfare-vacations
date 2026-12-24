import 'dotenv/config';
import { randomBytes } from 'node:crypto';
import path from 'node:path';

function required(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) throw new Error(`Missing environment variable: ${name}`);
  return value;
}

function numberOr(name: string, fallback: number): number {
  const value = Number(process.env[name]);
  return Number.isInteger(value) && value > 0 ? value : fallback;
}

/** Uses the configured secret, or a random one that lasts until the server restarts. */
function secret(name: string): string {
  return process.env[name]?.trim() || randomBytes(32).toString('hex');
}

const port = numberOr('PORT', 4000);

export const config = {
  port,
  // Decides which day is "today". The client uses the same one, in src/lib/format.ts.
  timeZone: 'Asia/Jerusalem',
  corsOrigins: [/^http:\/\/localhost(:\d+)?$/],
  // Photos that come with the sample data. They are never changed.
  sampleImagesDir: path.resolve('images'),
  uploadsDir: path.resolve(process.env.UPLOADS_DIR?.trim() || 'uploads'),
  db: {
    host: process.env.DB_HOST?.trim() || 'localhost',
    port: numberOr('DB_PORT', 3306),
    database: process.env.DB_NAME?.trim() || 'wayfare',
    user: required('DB_USER'),
    password: required('DB_PASSWORD'),
    readerUser: required('DB_READER_USER'),
    readerPassword: required('DB_READER_PASSWORD'),
  },
  jwtSecret: secret('JWT_SECRET'),
  mcp: {
    url: process.env.MCP_URL?.trim() || `http://127.0.0.1:${port}/mcp`,
    token: secret('MCP_TOKEN'),
  },
  openai: {
    apiKey: process.env.OPENAI_API_KEY?.trim() ?? '',
    model: process.env.OPENAI_MODEL?.trim() || 'gpt-4o-mini',
  },
};
