import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import type { RowDataPacket } from 'mysql2/promise';
import { z } from 'zod';
import { today, utcOffset } from '../dates.js';
import { db, readerDb } from '../db.js';

const MAX_ROWS = 100;
const QUERY_TIMEOUT_MS = 3000;

const COLUMNS = `vacation_overview columns:
vacation_id INT, destination VARCHAR (city or island), country VARCHAR (English name), description VARCHAR,
start_date DATE, end_date DATE, duration_days INT, price DECIMAL (US dollars),
status ('active' = already started and not ended, 'upcoming' = not started yet, 'ended'), likes_count INT.
user_statistics has one row: total_users, regular_users, administrators, users_with_likes, total_likes,
average_likes_per_regular_user.`;

type Row = Record<string, unknown> & RowDataPacket;

async function read(sql: string, params: (string | number)[] = []): Promise<Row[]> {
  const connection = await readerDb.getConnection();
  try {
    await connection.query(`SET SESSION time_zone = '${utcOffset()}', max_execution_time = ${QUERY_TIMEOUT_MS}, sql_select_limit = ${MAX_ROWS + 1}`);
    const [rows] = await connection.query<Row[]>(sql, params);
    return rows;
  } finally {
    connection.release();
  }
}

const reply = (data: unknown) => ({ content: [{ type: 'text' as const, text: JSON.stringify(data) }] });
const failure = (message: string) => ({ ...reply({ error: message }), isError: true });

const rowsReply = (rows: Row[], extra = {}) =>
  reply({ today: today(), ...extra, rowCount: Math.min(rows.length, MAX_ROWS), truncated: rows.length > MAX_ROWS, rows: rows.slice(0, MAX_ROWS) });

/**
 * MCP server with read-only access to the vacations data. It connects with a database
 * account that can only read two views, so users' personal details are out of reach.
 * The one exception is my_liked_vacations: a fixed query about the user who is asking.
 * The user id comes from the backend, so the language model cannot choose another user.
 */
export function createMcpServer(userId: number | null): McpServer {
  const server = new McpServer({ name: 'wayfare-vacations', version: '1.0.0' });
  const annotations = { readOnlyHint: true, openWorldHint: false };

  server.registerTool(
    'list_vacations',
    {
      title: 'List vacations',
      description:
        'Lists vacations, optionally filtered by status, countries and price, and sorted by any of the sortBy values. firstPlace names every vacation that shares the first value of the sort. Set includeDescriptions to read what each vacation offers.',
      inputSchema: {
        status: z.enum(['active', 'upcoming', 'ended']).optional().describe('Leave out to include every vacation. Set it only when the question names a status'),
        countries: z.array(z.string().max(60)).max(80).optional().describe('English country names, for example ["Italy", "Greece"]'),
        minPrice: z.number().optional(),
        maxPrice: z.number().optional(),
        sortBy: z.enum(['start_date', 'price', 'duration_days', 'likes_count']).optional().describe('Default: start_date'),
        descending: z.boolean().optional().describe('true puts the highest, longest or latest first'),
        includeDescriptions: z.boolean().optional().describe('Needed for questions about activities, sights, food or anything else in the text'),
      },
      annotations,
    },
    async ({ status, countries, minPrice, maxPrice, sortBy = 'start_date', descending, includeDescriptions }) => {
      const conditions: string[] = [];
      const params: (string | number)[] = [];
      if (status) {
        conditions.push('status = ?');
        params.push(status);
      }
      if (countries?.length) {
        conditions.push(`country IN (${countries.map(() => '?').join(', ')})`);
        params.push(...countries);
      }
      if (minPrice !== undefined) {
        conditions.push('price >= ?');
        params.push(minPrice);
      }
      if (maxPrice !== undefined) {
        conditions.push('price <= ?');
        params.push(maxPrice);
      }
      const where = conditions.length ? `WHERE ${conditions.join(' AND ')}` : '';
      const rows = await read(
        `SELECT vacation_id, destination, country, start_date, end_date, duration_days, price, status, likes_count
                ${includeDescriptions ? ', description' : ''}
         FROM vacation_overview ${where} ORDER BY ${sortBy} ${descending ? 'DESC' : 'ASC'}, vacation_id`,
        params,
      );
      const first = rows.filter((row) => row[sortBy] === rows[0]?.[sortBy]).map((row) => `${row.destination}, ${row.country}`);
      return rowsReply(rows, { firstPlace: first });
    },
  );

  server.registerTool(
    'vacation_statistics',
    {
      title: 'Vacation statistics',
      description: 'Counts by status, the list of countries, the average, median, lowest and highest price, and total likes over all vacations.',
      inputSchema: {},
      annotations,
    },
    async () => {
      const [totals] = await read(
        `SELECT COUNT(*) AS total, COALESCE(SUM(status = 'active'), 0) AS active, COALESCE(SUM(status = 'upcoming'), 0) AS upcoming,
                COALESCE(SUM(status = 'ended'), 0) AS ended, ROUND(AVG(price), 2) AS averagePrice, MIN(price) AS lowestPrice,
                MAX(price) AS highestPrice, COALESCE(SUM(likes_count), 0) AS totalLikes
         FROM vacation_overview`,
      );
      const [median] = await read(
        `SELECT ROUND(AVG(price), 2) AS medianPrice
         FROM (SELECT price, ROW_NUMBER() OVER (ORDER BY price) AS position, COUNT(*) OVER () AS total FROM vacation_overview) AS sorted
         WHERE position IN (FLOOR((total + 1) / 2), CEIL((total + 1) / 2))`,
      );
      const countries = await read('SELECT country, COUNT(*) AS vacations FROM vacation_overview GROUP BY country ORDER BY country');
      return reply({ today: today(), currency: 'USD', ...totals, ...median, countries });
    },
  );

  server.registerTool(
    'user_statistics',
    {
      title: 'User statistics',
      description: 'Totals about users: registered users, regular users, administrators, users who liked something and average likes per user.',
      inputSchema: {},
      annotations,
    },
    async () => reply((await read('SELECT * FROM user_statistics'))[0]),
  );

  if (userId !== null) {
    server.registerTool(
      'my_liked_vacations',
      {
        title: 'My liked vacations',
        description: 'Lists the vacations liked by the person who is asking, and only by them. It cannot answer what any other user liked.',
        inputSchema: {},
        annotations,
      },
      async () => {
        const [rows] = await db.query<Row[]>(
          `SELECT v.vacation_id, v.destination, v.country, v.start_date, v.end_date, v.duration_days, v.price, v.status, v.likes_count
           FROM likes l JOIN vacation_overview v ON v.vacation_id = l.vacation_id
           WHERE l.user_id = ? ORDER BY v.start_date, v.vacation_id LIMIT ${MAX_ROWS + 1}`,
          [userId],
        );
        return rowsReply(rows);
      },
    );
  }

  server.registerTool(
    'query_vacations',
    {
      title: 'Query vacations',
      description: `Runs one read-only MySQL SELECT for questions the other tools cannot answer. Only the views vacation_overview and user_statistics are available.\n${COLUMNS}`,
      inputSchema: { sql: z.string().min(1).max(2000).describe('A single SELECT statement without a semicolon') },
      annotations,
    },
    async ({ sql }) => {
      const statement = sql.trim().replace(/;\s*$/, '');
      if (!/^(select|with)\b/i.test(statement)) return failure('Only SELECT statements are allowed');
      try {
        return rowsReply(await read(statement));
      } catch (err) {
        return failure(err instanceof Error ? err.message : 'The query failed');
      }
    },
  );

  return server;
}
