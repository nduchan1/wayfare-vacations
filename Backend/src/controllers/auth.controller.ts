import type { RequestHandler } from 'express';
import { currentUser } from '../middleware/auth.js';
import { createToken } from '../services/tokens.service.js';
import { checkCredentials, registerUser } from '../services/users.service.js';
import { loginSchema, registerSchema } from '../validation/auth.js';
import { parse } from '../validation/parse.js';

export const register: RequestHandler = async (req, res) => {
  const user = await registerUser(parse(registerSchema, req.body));
  res.status(201).json({ token: createToken(user.id), user });
};

export const login: RequestHandler = async (req, res) => {
  const user = await checkCredentials(parse(loginSchema, req.body));
  res.json({ token: createToken(user.id), user });
};

export const me: RequestHandler = (req, res) => {
  res.json(currentUser(req));
};
