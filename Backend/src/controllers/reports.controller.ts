import type { RequestHandler } from 'express';
import { likesCsv } from '../services/csv.js';
import { likesReport } from '../services/vacations.service.js';

export const report: RequestHandler = async (_req, res) => {
  res.json(await likesReport());
};

export const reportCsv: RequestHandler = async (_req, res) => {
  const csv = likesCsv(await likesReport());
  res.attachment('Vacation Likes.csv').type('text/csv; charset=utf-8').send(csv);
};
