import type { Request, RequestHandler } from 'express';
import { HttpError } from '../errors.js';
import { findUserById } from '../services/users.service.js';
import { verifyToken } from '../services/tokens.service.js';
import type { Role, User } from '../types.js';

const currentUsers = new WeakMap<Request, User>();

/** Requires a valid token of a user that still exists. The role always comes from the database. */
export const requireUser: RequestHandler = async (req, _res, next) => {
  const [scheme, token] = (req.headers.authorization ?? '').split(' ');
  const userId = scheme === 'Bearer' && token ? verifyToken(token) : null;
  const user = userId === null ? null : await findUserById(userId);
  if (!user) throw new HttpError(401, 'Please log in to continue');
  currentUsers.set(req, user);
  next();
};

export function currentUser(req: Request): User {
  const user = currentUsers.get(req);
  if (!user) throw new HttpError(401, 'Please log in to continue');
  return user;
}

export function requireRole(role: Role): RequestHandler {
  return (req, _res, next) => {
    if (currentUser(req).role !== role) {
      throw new HttpError(403, role === 'admin' ? 'Only an administrator can do this' : 'Administrators cannot like vacations');
    }
    next();
  };
}
