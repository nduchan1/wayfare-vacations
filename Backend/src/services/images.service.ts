import { randomUUID } from 'node:crypto';
import { mkdir, unlink, writeFile } from 'node:fs/promises';
import path from 'node:path';
import type { RequestHandler } from 'express';
import multer from 'multer';
import { config } from '../config.js';
import { HttpError } from '../errors.js';

const readImage = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024, files: 1 },
}).single('image');

export const uploadImage: RequestHandler = (req, res, next) => {
  readImage(req, res, (err?: unknown) => {
    // Anything else means that the form data itself was damaged.
    next(!err || err instanceof multer.MulterError ? err : new HttpError(400, 'The upload could not be read'));
  });
};

/** Detects the type from the file's first bytes, because its name and declared type can be wrong. */
function detectExtension(data: Buffer): string | null {
  if (data.subarray(0, 3).equals(Buffer.from([0xff, 0xd8, 0xff]))) return '.jpg';
  if (data.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return '.png';
  if (data.toString('latin1', 0, 4) === 'RIFF' && data.toString('latin1', 8, 12) === 'WEBP') return '.webp';
  return null;
}

export function assertImage(file: Express.Multer.File | undefined): void {
  if (file && !detectExtension(file.buffer)) {
    throw new HttpError(400, 'Validation failed', { image: 'The image must be a JPG, PNG or WebP file' });
  }
}

/** Saves the file in the uploads folder and returns its name, which is all the database stores. */
export async function saveImage(file: Express.Multer.File): Promise<string> {
  const imageName = `${randomUUID()}${detectExtension(file.buffer) ?? ''}`;
  await mkdir(config.uploadsDir, { recursive: true });
  await writeFile(path.join(config.uploadsDir, imageName), file.buffer);
  return imageName;
}

export async function deleteImage(imageName: string): Promise<void> {
  try {
    await unlink(path.join(config.uploadsDir, path.basename(imageName)));
  } catch (err) {
    if ((err as NodeJS.ErrnoException).code !== 'ENOENT') console.error(`Could not delete image ${imageName}`, err);
  }
}
