import { Router } from 'express';
import { rateLimit } from 'express-rate-limit';
import * as ai from '../controllers/ai.controller.js';
import * as auth from '../controllers/auth.controller.js';
import * as reports from '../controllers/reports.controller.js';
import * as vacations from '../controllers/vacations.controller.js';
import { db } from '../db.js';
import { currentUser, requireRole, requireUser } from '../middleware/auth.js';
import { uploadImage } from '../services/images.service.js';

const tooMany = (error: string) => ({ standardHeaders: 'draft-8' as const, legacyHeaders: false, message: { error } });

const loginLimiter = rateLimit({
  ...tooMany('Too many failed attempts. Please try again in a few minutes'),
  windowMs: 10 * 60_000,
  limit: 30,
  skipSuccessfulRequests: true,
});
const registerLimiter = rateLimit({
  ...tooMany('Too many registrations. Please try again in a few minutes'),
  windowMs: 10 * 60_000,
  limit: 50,
});
const aiLimiter = rateLimit({
  ...tooMany('Too many AI requests. Please wait a minute and try again'),
  windowMs: 60_000,
  limit: 15,
  keyGenerator: (req) => String(currentUser(req).id),
});

export const apiRouter = Router();

apiRouter.get('/health', async (_req, res) => {
  await db.query('SELECT 1');
  res.json({ status: 'ok' });
});

apiRouter.post('/auth/register', registerLimiter, auth.register);
apiRouter.post('/auth/login', loginLimiter, auth.login);

// Everything below is for logged-in users only.
apiRouter.use(requireUser);
const user = requireRole('user');
const admin = requireRole('admin');

apiRouter.get('/auth/me', auth.me);

apiRouter.get('/vacations', vacations.list);
apiRouter.get('/vacations/:id', vacations.getOne);
apiRouter.post('/vacations', admin, uploadImage, vacations.create);
apiRouter.put('/vacations/:id', admin, uploadImage, vacations.update);
apiRouter.delete('/vacations/:id', admin, vacations.remove);
apiRouter.put('/vacations/:id/like', user, vacations.like);
apiRouter.delete('/vacations/:id/like', user, vacations.unlike);

apiRouter.get('/reports/likes', admin, reports.report);
apiRouter.get('/reports/likes.csv', admin, reports.reportCsv);

apiRouter.post('/ai/recommendation', aiLimiter, ai.recommendation);
apiRouter.post('/ai/question', aiLimiter, ai.question);
