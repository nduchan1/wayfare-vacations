import { randomUUID } from 'node:crypto';
import { existsSync, readdirSync } from 'node:fs';
import type { Server } from 'node:http';
import path from 'node:path';
import request from 'supertest';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { createApp } from '../src/app.js';
import { config } from '../src/config.js';
import { today } from '../src/dates.js';
import { db, readerDb } from '../src/db.js';
import { withMcpClient } from '../src/mcp/client.js';
import { likesCsv } from '../src/services/csv.js';

// These tests need the project's database: docker compose up -d database

const app = createApp();
const PNG = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64');
const email = `test-${randomUUID()}@wayfare.test`;
const created: number[] = [];
let server: Server;
let user = '';
let admin = '';

const bearer = (token: string) => ({ Authorization: `Bearer ${token}` });
const plusDays = (days: number) => new Date(Date.parse(today()) + days * 86_400_000).toISOString().slice(0, 10);
const valid = () => ({ destination: 'Testville', country: 'Nowhere', description: 'A test vacation', startDate: today(), endDate: plusDays(3), price: '100.5' });

function send(method: 'post' | 'put', url: string, fields: Record<string, string>, image?: Buffer) {
  const req = request(app)[method](url).set(bearer(admin));
  for (const [key, value] of Object.entries(fields)) req.field(key, value);
  return image ? req.attach('image', image, 'photo.png') : req;
}
async function addVacation(fields = valid()): Promise<{ id: number; imageName: string }> {
  const res = await send('post', '/api/vacations', fields, PNG);
  expect(res.status).toBe(201);
  created.push(res.body.id);
  return res.body;
}

beforeAll(async () => {
  server = app.listen(config.port);
  const registered = await request(app).post('/api/auth/register').send({ firstName: 'Test', lastName: 'User', email, password: 'pass' });
  expect(registered.status).toBe(201);
  user = registered.body.token;
  const login = await request(app).post('/api/auth/login').send({ email: 'admin@wayfare.test', password: 'admin1234' });
  expect(login.status).toBe(200);
  admin = login.body.token;
});

afterAll(async () => {
  if (created.length) await db.query('DELETE FROM vacations WHERE vacation_id IN (?)', [created]);
  await db.query('DELETE FROM users WHERE email = ?', [email]);
  await Promise.all([db.end(), readerDb.end()]);
  server.close();
});

describe('authentication', () => {
  it('requires every registration field, a valid email and 4 characters', async () => {
    const empty = await request(app).post('/api/auth/register').send({});
    expect(empty.status).toBe(400);
    expect(Object.keys(empty.body.fields).sort()).toEqual(['email', 'firstName', 'lastName', 'password']);
    const bad = await request(app).post('/api/auth/register').send({ firstName: 'A', lastName: 'B', email: 'nope', password: 'abc' });
    expect(Object.keys(bad.body.fields).sort()).toEqual(['email', 'password']);
  });
  it('rejects an email that is already registered, whatever its case', async () => {
    const res = await request(app).post('/api/auth/register').send({ firstName: 'A', lastName: 'B', email: email.toUpperCase(), password: 'pass' });
    expect(res.status).toBe(409);
    expect(res.body.fields.email).toMatch(/already registered/);
  });
  it('cannot be used to register an administrator', async () => {
    const res = await request(app).get('/api/auth/me').set(bearer(user));
    expect(res.body).toMatchObject({ email, role: 'user' });
    expect(res.body).not.toHaveProperty('passwordHash');
  });
  it('gives the same answer for a wrong password and an unknown email', async () => {
    const wrong = await request(app).post('/api/auth/login').send({ email, password: 'wrong' });
    const unknown = await request(app).post('/api/auth/login').send({ email: 'nobody@wayfare.test', password: 'wrong' });
    expect([wrong.status, unknown.status]).toEqual([401, 401]);
    expect(wrong.body).toEqual(unknown.body);
  });
  it('protects every route except login, registration and health', async () => {
    for (const url of ['/api/vacations', '/api/vacations/1', '/api/reports/likes', '/api/reports/likes.csv', '/api/auth/me']) {
      expect((await request(app).get(url)).status).toBe(401);
      expect((await request(app).get(url).set(bearer('bad.token.here'))).status).toBe(401);
    }
    expect((await request(app).post('/api/ai/question').send({ question: 'hi' })).status).toBe(401);
    expect((await request(app).get('/api/health')).status).toBe(200);
  });
});

describe('roles', () => {
  it('keeps users away from administration', async () => {
    const calls = [
      request(app).post('/api/vacations'),
      request(app).put('/api/vacations/1'),
      request(app).delete('/api/vacations/1'),
      request(app).get('/api/reports/likes'),
      request(app).get('/api/reports/likes.csv'),
    ];
    for (const call of calls) expect((await call.set(bearer(user))).status).toBe(403);
  });
  it('does not let an administrator like or unlike', async () => {
    expect((await request(app).put('/api/vacations/1/like').set(bearer(admin))).status).toBe(403);
    expect((await request(app).delete('/api/vacations/1/like').set(bearer(admin))).status).toBe(403);
  });
});

describe('vacations list', () => {
  const list = async (query: string) => (await request(app).get(`/api/vacations?${query}`).set(bearer(user))).body;

  it('returns nine per page in ascending start date', async () => {
    const first = await list('page=1');
    const second = await list('page=2');
    expect(first.items).toHaveLength(9);
    expect(first.totalPages).toBe(Math.ceil(first.totalItems / 9));
    const dates = [...first.items, ...second.items].map((v: { startDate: string }) => v.startDate);
    expect(dates).toEqual([...dates].sort());
  });
  it('moves to the last page when the page does not exist, and rejects bad input', async () => {
    const res = await list('page=999');
    expect(res.page).toBe(res.totalPages);
    for (const query of ['page=0', 'page=abc', 'filter=unknown']) {
      expect((await request(app).get(`/api/vacations?${query}`).set(bearer(user))).status).toBe(400);
    }
  });
  it('counts the first and last day as active, and only later starts as upcoming', async () => {
    const startsToday = await addVacation();
    const startsTomorrow = await addVacation({ ...valid(), startDate: plusDays(1) });
    const endsToday = await addVacation();
    const endedYesterday = await addVacation();
    await send('put', `/api/vacations/${endsToday.id}`, { ...valid(), startDate: plusDays(-5), endDate: today() }).expect(200);
    await send('put', `/api/vacations/${endedYesterday.id}`, { ...valid(), startDate: plusDays(-5), endDate: plusDays(-1) }).expect(200);

    const ids = async (filter: string) => {
      const found: number[] = [];
      for (let page = 1, total = 1; page <= total; page++) {
        const res = await list(`filter=${filter}&page=${page}`);
        total = res.totalPages;
        found.push(...res.items.map((v: { id: number }) => v.id));
      }
      return found.filter((id) => created.includes(id));
    };
    expect((await ids('active')).sort()).toEqual([startsToday.id, endsToday.id].sort());
    expect(await ids('upcoming')).toEqual([startsTomorrow.id]);

    const [rows] = await readerDb.query('SELECT status FROM vacation_overview WHERE vacation_id IN (?) ORDER BY vacation_id', [
      [startsToday.id, startsTomorrow.id, endsToday.id, endedYesterday.id],
    ]);
    expect((rows as { status: string }[]).map((r) => r.status)).toEqual(['active', 'upcoming', 'active', 'ended']);
  });
  it('likes once, shows it in the liked filter and unlikes', async () => {
    const { id } = await addVacation();
    const like = () => request(app).put(`/api/vacations/${id}/like`).set(bearer(user));
    await like();
    expect((await like()).body).toMatchObject({ likesCount: 1, likedByMe: true });
    expect((await list('filter=liked')).items.map((v: { id: number }) => v.id)).toEqual([id]);
    expect((await request(app).get(`/api/vacations/${id}`).set(bearer(admin))).body).toMatchObject({ likesCount: 1, likedByMe: false });
    expect((await request(app).delete(`/api/vacations/${id}/like`).set(bearer(user))).body).toMatchObject({ likesCount: 0, likedByMe: false });
    expect((await request(app).put('/api/vacations/99999999/like').set(bearer(user))).status).toBe(404);
  });
});

describe('managing vacations', () => {
  const file = (name: string) => path.join(config.uploadsDir, name);

  it('requires every field and an image for a new vacation', async () => {
    const res = await send('post', '/api/vacations', { destination: '  ' });
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields).sort()).toEqual(['country', 'description', 'destination', 'endDate', 'image', 'price', 'startDate']);
  });
  it.each([
    ['a negative price', { price: '-1' }, 'price'],
    ['a price above 10,000', { price: '10000.01' }, 'price'],
    ['a start date in the past', { startDate: plusDays(-1) }, 'startDate'],
    ['an end date before the start', { startDate: plusDays(5), endDate: plusDays(4) }, 'endDate'],
    ['a date that does not exist', { startDate: '2027-02-30', endDate: '2027-03-05' }, 'startDate'],
  ])('rejects %s', async (_name, change, field) => {
    const res = await send('post', '/api/vacations', { ...valid(), ...change }, PNG);
    expect(res.status).toBe(400);
    expect(Object.keys(res.body.fields)).toEqual([field]);
  });
  it('accepts the price limits and a one-day vacation', async () => {
    await addVacation({ ...valid(), price: '0', endDate: today() });
    await addVacation({ ...valid(), price: '10000' });
  });
  it('rejects a file that only pretends to be an image, and one over 5 MB', async () => {
    const fake = await send('post', '/api/vacations', valid(), Buffer.from('<script>alert(1)</script>'));
    expect(fake.body.fields.image).toMatch(/JPG, PNG or WebP/);
    const large = await send('post', '/api/vacations', valid(), Buffer.alloc(5 * 1024 * 1024 + 1));
    expect(large.body.fields.image).toMatch(/5 MB/);
  });
  it('stores only the file name, keeps or replaces the image, and deletes it with the vacation', async () => {
    const { id, imageName } = await addVacation();
    expect(imageName).toMatch(/^[0-9a-f-]{36}\.png$/);
    expect((await request(app).get(`/api/images/${imageName}`)).headers['content-type']).toBe('image/png');

    const kept = await send('put', `/api/vacations/${id}`, { ...valid(), destination: 'Changed', startDate: '2020-01-01', endDate: '2020-01-02' });
    expect(kept.body).toMatchObject({ destination: 'Changed', startDate: '2020-01-01', endDate: '2020-01-02', price: 100.5, imageName });

    const replaced = await send('put', `/api/vacations/${id}`, valid(), PNG);
    expect(replaced.body.imageName).not.toBe(imageName);
    expect(existsSync(file(imageName))).toBe(false);

    await request(app).put(`/api/vacations/${id}/like`).set(bearer(user)).expect(200);
    await request(app).delete(`/api/vacations/${id}`).set(bearer(admin)).expect(204);
    expect(existsSync(file(replaced.body.imageName))).toBe(false);
    await request(app).get(`/api/vacations/${id}`).set(bearer(admin)).expect(404);
  });
  it('counts a line break as one character', async () => {
    const description = `${'a'.repeat(1000)}\r\n${'b'.repeat(999)}`;
    const { id } = await addVacation({ ...valid(), description });
    const saved = await request(app).get(`/api/vacations/${id}`).set(bearer(user));
    expect(saved.body.description).toHaveLength(2000);
    await send('post', '/api/vacations', { ...valid(), description: 'a'.repeat(2001) }, PNG).expect(400);
  });
  it('keeps a valid image when two edits overlap', async () => {
    const { id } = await addVacation();
    await Promise.all([
      send('put', `/api/vacations/${id}`, valid(), PNG),
      ...['One', 'Two', 'Three'].map((destination) => send('put', `/api/vacations/${id}`, { ...valid(), destination })),
    ]);
    const { body } = await request(app).get(`/api/vacations/${id}`).set(bearer(user));
    await request(app).get(`/api/images/${body.imageName}`).expect(200);
  });
  it('reports a damaged upload as a bad request', async () => {
    const res = await request(app).post('/api/vacations').set(bearer(admin)).set('Content-Type', 'multipart/form-data; boundary=x').send('--x\r\nbroken');
    expect(res.status).toBe(400);
  });
  it('serves the sample photos', async () => {
    await request(app).get('/api/images/rome.jpg').expect(200);
    await request(app).get('/api/images/missing.jpg').expect(404);
  });
  it('does not leave files behind when an update is rejected', async () => {
    const { id } = await addVacation();
    const before = readdirSync(config.uploadsDir).length;
    await send('put', `/api/vacations/${id}`, { ...valid(), price: '-5' }, PNG).expect(400);
    expect(readdirSync(config.uploadsDir)).toHaveLength(before);
  });
});

describe('report', () => {
  it('lists every vacation and exports the same data as CSV', async () => {
    const report = await request(app).get('/api/reports/likes').set(bearer(admin));
    const csv = await request(app).get('/api/reports/likes.csv').set(bearer(admin));
    expect(csv.headers['content-type']).toMatch(/text\/csv/);
    expect(csv.headers['content-disposition']).toContain('Vacation Likes.csv');
    const lines = csv.text.replace(/^\uFEFF/, '').trim().split('\r\n');
    expect(lines[0]).toBe('Destination,Likes');
    expect(lines).toHaveLength(report.body.length + 1);
  });
  it('escapes commas, quotes and formulas', () => {
    const csv = likesCsv([
      { vacationId: 1, destination: 'Paris, "France"', likes: 2 },
      { vacationId: 2, destination: '=1+1', likes: 0 },
    ]);
    expect(csv).toBe('\uFEFFDestination,Likes\r\n"Paris, ""France""",2\r\n\'=1+1,0\r\n');
  });
});

describe('MCP server', () => {
  const call = (name: string, args: Record<string, unknown>, userId = 1) =>
    withMcpClient(userId, async (client) => {
      const result = await client.callTool({ name, arguments: args });
      const [content] = result.content as { text: string }[];
      return { isError: Boolean(result.isError), data: result.isError ? content!.text : JSON.parse(content!.text) };
    });

  it('needs its own token', async () => {
    expect((await request(app).post('/mcp').send({})).status).toBe(401);
    expect((await request(app).post('/mcp').set(bearer(user)).send({})).status).toBe(401);
  });
  it('offers the tools and answers from the database', async () => {
    const { tools } = await withMcpClient(1, (client) => client.listTools());
    expect(tools.map((t) => t.name).sort()).toEqual(['list_vacations', 'my_liked_vacations', 'query_vacations', 'user_statistics', 'vacation_statistics']);
    const [rows] = await db.query('SELECT COUNT(*) AS total, ROUND(AVG(price), 2) AS average FROM vacations');
    const expected = (rows as { total: number; average: number }[])[0]!;
    expect((await call('vacation_statistics', {})).data).toMatchObject({ total: expected.total, averagePrice: expected.average });
    const greece = await call('list_vacations', { countries: ['Greece'], maxPrice: 1000 });
    expect(greece.data.rows.map((r: { destination: string }) => r.destination)).toEqual(['Rhodes']);
    expect(greece.data.rows[0]).not.toHaveProperty('description');
    const swiss = await call('list_vacations', { countries: ['Switzerland'], includeDescriptions: true });
    expect(swiss.data.rows[0].description).toContain('Matterhorn');
    for (const sortBy of ['price', 'duration_days', 'likes_count']) {
      const values = async (descending: boolean) => (await call('list_vacations', { sortBy, descending })).data.rows.map((r: Record<string, number>) => r[sortBy]);
      const ascending = await values(false);
      expect(ascending).toEqual([...ascending].sort((a: number, b: number) => a - b));
      expect(await values(true)).toEqual([...ascending].reverse());
    }
    expect((await call('list_vacations', { sortBy: 'price; DROP TABLE users' })).isError).toBe(true);

    const [all] = await db.query('SELECT destination, country, price, likes_count FROM vacation_overview ORDER BY price');
    const vacations = all as { destination: string; country: string; price: number; likes_count: number }[];
    const fewest = Math.min(...vacations.map((v) => v.likes_count));
    const leastLiked = await call('list_vacations', { sortBy: 'likes_count' });
    expect(leastLiked.data.firstPlace.sort()).toEqual(vacations.filter((v) => v.likes_count === fewest).map((v) => `${v.destination}, ${v.country}`).sort());
    const middle = (vacations.length - 1) / 2;
    const median = (vacations[Math.floor(middle)]!.price + vacations[Math.ceil(middle)]!.price) / 2;
    expect((await call('vacation_statistics', {})).data.medianPrice).toBeCloseTo(median, 1);
    for (const [filter, status] of [['active', 'active'], ['upcoming', 'upcoming']]) {
      const page = await request(app).get(`/api/vacations?filter=${filter}`).set(bearer(user));
      expect((await call('list_vacations', { status })).data.rowCount).toBe(page.body.totalItems);
    }
  });
  it('shows users only their own likes', async () => {
    const { id } = await addVacation();
    const me = (await request(app).get('/api/auth/me').set(bearer(user))).body.id as number;
    await request(app).put(`/api/vacations/${id}/like`).set(bearer(user)).expect(200);
    const likedBy = async (userId: number, args = {}) =>
      (await call('my_liked_vacations', args, userId)).data.rows.map((r: { vacation_id: number }) => r.vacation_id);
    expect(await likedBy(me)).toEqual([id]);
    expect(await likedBy(1)).toEqual([]);
    // Arguments from the model cannot select another user.
    expect(await likedBy(1, { userId: me, user_id: me })).toEqual([]);
  });
  it('gives totals about users without personal details', async () => {
    const [rows] = await db.query("SELECT COUNT(*) AS total, SUM(role = 'admin') AS admins FROM users");
    const { total, admins } = (rows as { total: number; admins: number }[])[0]!;
    const { data } = await call('user_statistics', {});
    expect(data).toMatchObject({ total_users: total, administrators: admins });
    expect(JSON.stringify(data)).not.toContain('@');
  });
  it('can never read users or change data', async () => {
    const blocked = [
      'SELECT email, password_hash FROM users',
      'SELECT * FROM likes',
      'SELECT * FROM mysql.user',
      'DELETE FROM vacations',
      'SELECT 1; DELETE FROM vacations',
      "SELECT * FROM vacation_overview INTO OUTFILE '/tmp/x'",
      'WITH x AS (SELECT 1) DELETE FROM vacations',
    ];
    for (const sql of blocked) expect((await call('query_vacations', { sql })).isError, sql).toBe(true);
    expect((await call('query_vacations', { sql: 'SELECT MAX(price) AS m FROM vacation_overview;' })).data.rows).toHaveLength(1);
  });
});

describe('AI routes', () => {
  it('validates the text and explains a missing key', async () => {
    const post = (url: string, body: object) => request(app).post(url).set(bearer(user)).send(body);
    expect((await post('/api/ai/recommendation', { destination: ' ' })).body.fields.destination).toBe('Destination is required');
    expect((await post('/api/ai/question', {})).body.fields.question).toBe('Question is required');
    expect((await post('/api/ai/recommendation', { destination: 'Rome' })).status).toBe(503);
  });
});
