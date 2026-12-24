import bcrypt from 'bcryptjs';
import type { ResultSetHeader, RowDataPacket } from 'mysql2/promise';
import { db } from '../db.js';
import { HttpError } from '../errors.js';
import type { User } from '../types.js';
import type { LoginInput, RegisterInput } from '../validation/auth.js';

const COLUMNS = 'user_id AS id, first_name AS firstName, last_name AS lastName, email, role';
const HASH_ROUNDS = 10;
// Compared against when the email is unknown, so both cases take the same time.
const DUMMY_HASH = bcrypt.hashSync('no-such-user', HASH_ROUNDS);

type UserRow = User & RowDataPacket;

export async function findUserById(id: number): Promise<User | null> {
  const [rows] = await db.execute<UserRow[]>(`SELECT ${COLUMNS} FROM users WHERE user_id = ?`, [id]);
  return rows[0] ?? null;
}

export async function registerUser(input: RegisterInput): Promise<User> {
  const hash = await bcrypt.hash(input.password, HASH_ROUNDS);
  try {
    const [result] = await db.execute<ResultSetHeader>(
      "INSERT INTO users (first_name, last_name, email, password_hash, role) VALUES (?, ?, ?, ?, 'user')",
      [input.firstName, input.lastName, input.email, hash],
    );
    return { id: result.insertId, firstName: input.firstName, lastName: input.lastName, email: input.email, role: 'user' };
  } catch (err) {
    if ((err as { code?: string }).code === 'ER_DUP_ENTRY') {
      const message = 'This email address is already registered';
      throw new HttpError(409, message, { email: message });
    }
    throw err;
  }
}

export async function checkCredentials(input: LoginInput): Promise<User> {
  const [rows] = await db.execute<(UserRow & { passwordHash: string })[]>(
    `SELECT ${COLUMNS}, password_hash AS passwordHash FROM users WHERE email = ?`,
    [input.email],
  );
  const row = rows[0];
  const matches = await bcrypt.compare(input.password, row?.passwordHash ?? DUMMY_HASH);
  if (!row || !matches) throw new HttpError(401, 'Incorrect email or password');
  const { passwordHash: _hash, ...user } = row;
  return user as User;
}
