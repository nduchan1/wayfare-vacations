import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { today } from '../dates.js';
import { db } from '../db.js';
import { HttpError } from '../errors.js';
import type { ReportRow, Vacation, VacationFilter, VacationPage } from '../types.js';
import type { VacationInput } from '../validation/vacation.js';
import { deleteImage, saveImage } from './images.service.js';

export const PAGE_SIZE = 9;

const SELECT_VACATION = `
  SELECT v.vacation_id AS id, v.destination, v.country, v.description,
         v.start_date AS startDate, v.end_date AS endDate, v.price, v.image_name AS imageName,
         (SELECT COUNT(*) FROM likes l WHERE l.vacation_id = v.vacation_id) AS likesCount,
         EXISTS (SELECT 1 FROM likes l WHERE l.vacation_id = v.vacation_id AND l.user_id = ?) AS likedByMe
  FROM vacations v`;

type VacationRow = Omit<Vacation, 'likedByMe'> & { likedByMe: number } & RowDataPacket;

const toVacation = (row: VacationRow): Vacation => ({ ...row, likedByMe: Boolean(row.likedByMe) });

function filterClause(filter: VacationFilter, userId: number): { where: string; params: (string | number)[] } {
  switch (filter) {
    case 'liked':
      return { where: 'WHERE EXISTS (SELECT 1 FROM likes f WHERE f.vacation_id = v.vacation_id AND f.user_id = ?)', params: [userId] };
    case 'active':
      return { where: 'WHERE v.start_date <= ? AND v.end_date >= ?', params: [today(), today()] };
    case 'upcoming':
      return { where: 'WHERE v.start_date > ?', params: [today()] };
    case 'all':
      return { where: '', params: [] };
  }
}

export async function listVacations(userId: number, filter: VacationFilter, requestedPage: number): Promise<VacationPage> {
  const { where, params } = filterClause(filter, userId);
  const [counts] = await db.query<({ total: number } & RowDataPacket)[]>(`SELECT COUNT(*) AS total FROM vacations v ${where}`, params);
  const totalItems = counts[0]?.total ?? 0;
  const totalPages = Math.max(1, Math.ceil(totalItems / PAGE_SIZE));
  const page = Math.min(requestedPage, totalPages);
  const [rows] = await db.query<VacationRow[]>(
    `${SELECT_VACATION} ${where} ORDER BY v.start_date, v.vacation_id LIMIT ? OFFSET ?`,
    [userId, ...params, PAGE_SIZE, (page - 1) * PAGE_SIZE],
  );
  return { items: rows.map(toVacation), page, pageSize: PAGE_SIZE, totalItems, totalPages };
}

export async function getVacation(id: number, userId: number): Promise<Vacation> {
  const [rows] = await db.query<VacationRow[]>(`${SELECT_VACATION} WHERE v.vacation_id = ?`, [userId, id]);
  if (!rows[0]) throw new HttpError(404, 'Vacation not found');
  return toVacation(rows[0]);
}

export async function createVacation(input: VacationInput, image: Express.Multer.File): Promise<number> {
  const imageName = await saveImage(image);
  try {
    const [result] = await db.execute<ResultSetHeader>(
      `INSERT INTO vacations (destination, country, description, start_date, end_date, price, image_name)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [input.destination, input.country, input.description, input.startDate, input.endDate, input.price, imageName],
    );
    return result.insertId;
  } catch (err) {
    await deleteImage(imageName);
    throw err;
  }
}

export async function updateVacation(current: Vacation, input: VacationInput, image: Express.Multer.File | undefined): Promise<void> {
  const newImage = image ? await saveImage(image) : null;
  try {
    const [result] = await db.execute<ResultSetHeader>(
      `UPDATE vacations
       SET destination = ?, country = ?, description = ?, start_date = ?, end_date = ?, price = ?, image_name = COALESCE(?, image_name)
       WHERE vacation_id = ?`,
      [input.destination, input.country, input.description, input.startDate, input.endDate, input.price, newImage, current.id],
    );
    if (result.affectedRows === 0) throw new HttpError(404, 'Vacation not found');
  } catch (err) {
    if (newImage) await deleteImage(newImage);
    throw err;
  }
  if (newImage) await deleteImage(current.imageName);
}

export async function deleteVacation(vacation: Vacation): Promise<void> {
  const [result] = await db.execute<ResultSetHeader>('DELETE FROM vacations WHERE vacation_id = ?', [vacation.id]);
  if (result.affectedRows === 0) throw new HttpError(404, 'Vacation not found');
  await deleteImage(vacation.imageName);
}

export async function setLike(vacationId: number, userId: number, liked: boolean): Promise<Vacation> {
  await getVacation(vacationId, userId);
  if (liked) await db.execute('INSERT IGNORE INTO likes (user_id, vacation_id) VALUES (?, ?)', [userId, vacationId]);
  else await db.execute('DELETE FROM likes WHERE user_id = ? AND vacation_id = ?', [userId, vacationId]);
  return getVacation(vacationId, userId);
}

export async function likesReport(): Promise<ReportRow[]> {
  const [rows] = await db.query<(ReportRow & RowDataPacket)[]>(
    `SELECT v.vacation_id AS vacationId, v.destination, COUNT(l.user_id) AS likes
     FROM vacations v LEFT JOIN likes l ON l.vacation_id = v.vacation_id
     GROUP BY v.vacation_id ORDER BY v.start_date, v.vacation_id`,
  );
  return rows;
}
