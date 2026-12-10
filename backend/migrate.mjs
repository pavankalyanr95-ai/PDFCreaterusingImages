import { createHash } from 'node:crypto';
import { readdir, readFile } from 'node:fs/promises';
import { pathToFileURL } from 'node:url';
import { pool, transaction } from './db.mjs';

const directory = new URL('../migrations/', import.meta.url);
export async function migrationFiles() {
  return (await readdir(directory)).filter(n => /^\d+_[a-z_]+\.sql$/.test(n)).sort();
}

export async function migrate() {
  const files = await migrationFiles();
  await transaction(async client => {
    await client.query('SELECT pg_advisory_xact_lock(124579388)');
    await client.query('CREATE TABLE IF NOT EXISTS schema_migrations (name text PRIMARY KEY, checksum text NOT NULL, applied_at timestamptz NOT NULL DEFAULT now())');
    for (const file of files) {
      const sql = await readFile(new URL(file, directory), 'utf8');
      const checksum = createHash('sha256').update(sql).digest('hex');
      const { rows } = await client.query('SELECT checksum FROM schema_migrations WHERE name=$1', [file]);
      if (rows[0]) {
        if (rows[0].checksum !== checksum) throw new Error('Applied migration has changed: ' + file);
        continue;
      }
      await client.query(sql);
      await client.query('INSERT INTO schema_migrations(name,checksum) VALUES ($1,$2)', [file, checksum]);
      console.log('Applied', file);
    }
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { await migrate(); } finally { await pool.end(); }
}
