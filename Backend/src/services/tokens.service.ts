import jwt from 'jsonwebtoken';
import { config } from '../config.js';

export function createToken(userId: number): string {
  return jwt.sign({}, config.jwtSecret, { algorithm: 'HS256', subject: String(userId), expiresIn: '12h' });
}

/** Returns the user id, or null when the token is invalid or has expired. */
export function verifyToken(token: string): number | null {
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    const id = Number(typeof payload === 'string' ? NaN : payload.sub);
    return Number.isInteger(id) ? id : null;
  } catch {
    return null;
  }
}
