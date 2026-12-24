import cors from 'cors';
import express, { type Express } from 'express';
import helmet from 'helmet';
import { config } from './config.js';
import { errorHandler, notFoundHandler } from './middleware/error-handler.js';
import { apiRouter } from './routes/api.routes.js';
import { mcpRouter } from './routes/mcp.routes.js';

export function createApp(): Express {
  const app = express();

  app.set('trust proxy', 'loopback, uniquelocal');
  // Images are shown by the client, which runs on a different port during development.
  app.use(helmet({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
  app.use(cors({ origin: config.corsOrigins, exposedHeaders: ['Content-Disposition'] }));
  app.use(express.json({ limit: '100kb' }));

  const imageOptions = { index: false, maxAge: '1d' } as const;
  app.use('/api/images', express.static(config.uploadsDir, imageOptions), express.static(config.sampleImagesDir, imageOptions), notFoundHandler);
  app.use('/api', apiRouter);
  app.use('/mcp', mcpRouter);

  app.use(notFoundHandler);
  app.use(errorHandler);

  return app;
}
