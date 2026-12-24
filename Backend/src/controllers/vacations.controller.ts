import type { RequestHandler } from 'express';
import { HttpError } from '../errors.js';
import { currentUser } from '../middleware/auth.js';
import { assertImage } from '../services/images.service.js';
import * as vacations from '../services/vacations.service.js';
import { parse } from '../validation/parse.js';
import { listQuerySchema, parseId, parseVacation } from '../validation/vacation.js';

export const list: RequestHandler = async (req, res) => {
  const { filter, page } = parse(listQuerySchema, req.query);
  res.json(await vacations.listVacations(currentUser(req).id, filter, page));
};

export const getOne: RequestHandler = async (req, res) => {
  res.json(await vacations.getVacation(parseId(req.params.id), currentUser(req).id));
};

export const create: RequestHandler = async (req, res) => {
  const input = parseVacation(req.body, { hasImage: Boolean(req.file), isNew: true });
  assertImage(req.file);
  if (!req.file) throw new HttpError(400, 'Validation failed', { image: 'Cover image is required' });
  const id = await vacations.createVacation(input, req.file);
  res.status(201).json(await vacations.getVacation(id, currentUser(req).id));
};

export const update: RequestHandler = async (req, res) => {
  const current = await vacations.getVacation(parseId(req.params.id), currentUser(req).id);
  const input = parseVacation(req.body, { hasImage: Boolean(req.file), isNew: false });
  assertImage(req.file);
  await vacations.updateVacation(current, input, req.file);
  res.json(await vacations.getVacation(current.id, currentUser(req).id));
};

export const remove: RequestHandler = async (req, res) => {
  await vacations.deleteVacation(await vacations.getVacation(parseId(req.params.id), currentUser(req).id));
  res.status(204).end();
};

const changeLike =
  (liked: boolean): RequestHandler =>
  async (req, res) => {
    res.json(await vacations.setLike(parseId(req.params.id), currentUser(req).id, liked));
  };

export const like = changeLike(true);
export const unlike = changeLike(false);
