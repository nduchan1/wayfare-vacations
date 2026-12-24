import { z } from 'zod';

const name = (label: string) =>
  z.string(`${label} is required`).trim().min(1, `${label} is required`).max(50, `${label} can have up to 50 characters`);

const email = z
  .string('Email is required')
  .trim()
  .toLowerCase()
  .min(1, 'Email is required')
  .max(254, 'Email is too long')
  .pipe(z.email('Enter a valid email address'));

// bcrypt only reads the first 72 bytes of a password.
const password = z
  .string('Password is required')
  .min(1, 'Password is required')
  .min(4, 'Password must have at least 4 characters')
  .refine((value) => Buffer.byteLength(value) <= 72, 'Password is too long');

export const loginSchema = z.object({ email, password });
export const registerSchema = z.object({ firstName: name('First name'), lastName: name('Last name'), email, password });

export type LoginInput = z.infer<typeof loginSchema>;
export type RegisterInput = z.infer<typeof registerSchema>;
