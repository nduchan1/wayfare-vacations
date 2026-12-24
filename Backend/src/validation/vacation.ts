import { z } from 'zod';
import { today } from '../dates.js';
import { HttpError, type FieldErrors } from '../errors.js';
import { parse } from './parse.js';

const MAX_PRICE = 10_000;

const text = (label: string, max: number) =>
  z
    .string(`${label} is required`)
    .trim()
    // Forms send line breaks as two characters, but the browser counts one.
    .overwrite((value) => value.replaceAll('\r\n', '\n'))
    .min(1, `${label} is required`)
    .max(max, `${label} can have up to ${max} characters`);

const date = (label: string) => z.string(`${label} is required`).min(1, `${label} is required`).pipe(z.iso.date(`${label} is not a valid date`));

const vacationSchema = z.object({
  destination: text('Destination', 100),
  country: text('Country', 60),
  description: text('Description', 2000),
  startDate: date('Start date'),
  endDate: date('End date'),
  // Arrives as text because the form is sent as multipart/form-data.
  price: z
    .string('Price is required')
    .trim()
    .min(1, 'Price is required')
    .regex(/^-?\d+(\.\d{1,2})?$/, 'Price must be a number with up to 2 decimals')
    .transform(Number)
    .refine((value) => value >= 0, 'Price cannot be negative')
    .refine((value) => value <= MAX_PRICE, 'Price cannot be higher than 10,000'),
});

export type VacationInput = z.infer<typeof vacationSchema>;

export function parseVacation(body: unknown, options: { hasImage: boolean; isNew: boolean }): VacationInput {
  const fields: FieldErrors = {};
  let input: VacationInput | null = null;
  try {
    input = parse(vacationSchema, body);
  } catch (err) {
    if (!(err instanceof HttpError) || !err.fields) throw err;
    Object.assign(fields, err.fields);
  }

  // Checked separately so that date problems are reported together with the other fields.
  const raw = (body ?? {}) as Partial<Record<string, unknown>>;
  const start = typeof raw.startDate === 'string' ? raw.startDate : '';
  const end = typeof raw.endDate === 'string' ? raw.endDate : '';
  if (options.isNew) {
    if (!fields.startDate && start < today()) fields.startDate = 'Start date cannot be in the past';
    if (!fields.endDate && end < today()) fields.endDate = 'End date cannot be in the past';
    if (!options.hasImage) fields.image = 'Cover image is required';
  }
  if (!fields.startDate && !fields.endDate && end < start) fields.endDate = 'End date cannot be before the start date';

  if (!input || Object.keys(fields).length > 0) throw new HttpError(400, 'Validation failed', fields);
  return input;
}

export const listQuerySchema = z.object({
  filter: z.enum(['all', 'liked', 'active', 'upcoming'], 'Unknown filter').default('all'),
  page: z.coerce.number('Page must be a positive number').int().min(1, 'Page must be a positive number').max(1_000_000).default(1),
});

const idSchema = z.coerce.number().int().positive().max(4_294_967_295);

export function parseId(value: unknown): number {
  const result = idSchema.safeParse(value);
  if (!result.success) throw new HttpError(404, 'Vacation not found');
  return result.data;
}
