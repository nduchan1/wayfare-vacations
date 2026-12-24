import { createApp } from './app.js';
import { config } from './config.js';
import { db, readerDb } from './db.js';

const server = createApp().listen(config.port, (err) => {
  if (err) {
    console.error(`Could not start the server: ${err.message}`);
    process.exit(1);
  }
  console.log(`Wayfare API is listening on http://localhost:${config.port}`);
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    server.close(async () => {
      await Promise.all([db.end(), readerDb.end()]);
      process.exit(0);
    });
    server.closeIdleConnections();
  });
}
