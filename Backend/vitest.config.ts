import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    include: ['tests/**/*.test.ts'],
    fileParallelism: false,
    // Uploaded test images go to a temporary folder, and the AI service is never called.
    env: { UPLOADS_DIR: mkdtempSync(path.join(tmpdir(), 'wayfare-')), PORT: '4099', MCP_URL: '', OPENAI_API_KEY: ' ' },
  },
});
