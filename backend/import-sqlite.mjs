import { DatabaseSync } from 'node:sqlite';
import { pool, transaction, audit } from './db.mjs';

if (!process.argv[2]) throw new Error('Pass the path to a consistent legacy SQLite database or snapshot.');
const source = new DatabaseSync(process.argv[2], { readOnly: true });
try {
  source.exec('BEGIN');
  await transaction(async client => {
    // Abort on any identity or key conflict. Never merge identities or replace destination rows.
    for (const user of source.prepare('SELECT * FROM users').iterate()) {
      await client.query('INSERT INTO users(id,name,email,created_at) VALUES($1,$2,$3,$4)', [user.id, user.name, user.email, new Date(user.created_at)]);
      await client.query('INSERT INTO oauth_accounts(provider,subject,user_id) VALUES($1,$2,$3)', [user.provider, user.subject, user.id]);
      await client.query('INSERT INTO subscriptions(user_id) VALUES($1)', [user.id]);
      await audit(client, user.id, 'legacy.import');
    }
    for (const s of source.prepare('SELECT * FROM signatures').iterate()) {
      await client.query('INSERT INTO signatures(id,user_id,name,data_url,created_at) VALUES($1,$2,$3,$4,$5)', [s.id, s.user_id, s.name, s.data_url, new Date(s.created_at)]);
    }
    // Legacy sessions and authorization codes expire at cutover. Users sign in again.
  });
  console.log('Imported legacy accounts and signatures.');
} finally {
  source.close();
  await pool.end();
}
