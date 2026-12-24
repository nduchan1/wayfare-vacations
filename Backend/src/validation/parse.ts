import type { z } from 'zod';
import { HttpError, type FieldErrors } from '../errors.js';

/** Validates input and reports the first problem of every field. */
export function parse<T extends z.ZodType>(schema: T, input: unknown): z.output<T> {
  const result = schema.safeParse(input ?? {});
  if (result.success) return result.data;
  const fields: FieldErrors = {};
  for (const issue of result.error.issues) {
    const key = String(issue.path[0] ?? 'form');
    fields[key] ??= issue.message;
  }
  throw new HttpError(400, 'Validation failed', fields);
}
