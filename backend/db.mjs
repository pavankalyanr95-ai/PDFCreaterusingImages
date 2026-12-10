import 'dotenv/config';
import { readFileSync } from 'node:fs';
import pg from 'pg';

export function secret(name) {
  const file = process.env[name + '_FILE'];
  if (file && process.env[name]) throw new Error('Configure only one source for ' + name);
  return file ? readFileSync(file, 'utf8').trimEnd() : process.env[name];
}

export const pool = new pg.Pool({
  connectionString: secret('DATABASE_URL'),
  database: process.env.PGDATABASE || 'kai_studio',
  password: secret('PGPASSWORD'),
  max: Number(process.env.PGPOOL_MAX || 10),
  connectionTimeoutMillis: 5000,
  idleTimeoutMillis: 30000
});
pool.on('error', () => console.error('Idle PostgreSQL connection closed unexpectedly.'));

export async function transaction(fn) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await fn(client);
    await client.query('COMMIT');
    return result;
  } catch (err) {
    await client.query('ROLLBACK');
    throw err;
  } finally {
    client.release();
  }
}

export function audit(client, userId, action) {
  return client.query('INSERT INTO audit_logs(user_id,action) VALUES ($1,$2)', [userId, action]);
}
