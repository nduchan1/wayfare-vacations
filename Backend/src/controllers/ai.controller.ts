import type { RequestHandler } from 'express';
import { z } from 'zod';
import { currentUser } from '../middleware/auth.js';
import * as ai from '../services/ai.service.js';
import { parse } from '../validation/parse.js';

const recommendationSchema = z.object({
  destination: z.string('Destination is required').trim().min(1, 'Destination is required').max(100, 'Destination can have up to 100 characters'),
});
const questionSchema = z.object({
  question: z.string('Question is required').trim().min(1, 'Question is required').max(500, 'Question can have up to 500 characters'),
});

export const recommendation: RequestHandler = async (req, res) => {
  const { destination } = parse(recommendationSchema, req.body);
  res.json({ destination, recommendation: await ai.recommend(destination) });
};

export const question: RequestHandler = async (req, res) => {
  res.json(await ai.ask(parse(questionSchema, req.body).question, currentUser(req).id));
};
