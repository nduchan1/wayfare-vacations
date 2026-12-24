import mysql, { type Pool, type PoolOptions } from 'mysql2/promise';
import { config } from './config.js';
import { utcOffset } from './dates.js';

const common: PoolOptions = {
  host: config.db.host,
  port: config.db.port,
  database: config.db.database,
  // Same collation as the tables and the view.
  charset: 'UTF8MB4_0900_AI_CI',
  // MySQL 8 sends its public key for the first login. The database is only reachable locally.
  allowPublicKeyRetrieval: true,
  dateStrings: true,
  decimalNumbers: true,
};

/** Used by the REST API. */
export const db: Pool = mysql.createPool({
  ...common,
  user: config.db.user,
  password: config.db.password,
  connectionLimit: 10,
});

/** Used by the MCP server. This account may only read two views, without personal details. */
export const readerDb: Pool = mysql.createPool({
  ...common,
  user: config.db.readerUser,
  password: config.db.readerPassword,
  connectionLimit: 4,
});

// Keeps CURRENT_DATE in the database equal to today() in the application.
for (const pool of [db, readerDb]) {
  pool.on('connection', (connection) => {
    connection.query(`SET time_zone = '${utcOffset()}'`);
  });
}
