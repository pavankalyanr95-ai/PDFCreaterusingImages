import { pool, transaction, audit } from './db.mjs';

try {
  await transaction(async client => {
    const { rows } = await client.query("UPDATE users SET role='ADMIN' WHERE id=$1 RETURNING id", [process.argv[2]]);
    if (!rows.length) throw new Error('User id was not found.');
    await client.query('DELETE FROM user_sessions WHERE user_id=$1', [rows[0].id]);
    await audit(client, rows[0].id, 'admin.granted_by_operator');
  });
  console.log('Administrator access granted. Sign in again.');
} finally { await pool.end(); }
