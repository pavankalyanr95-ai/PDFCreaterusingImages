import express from 'express';
import { audit, transaction } from './db.mjs';

export const MAX_FILE_BYTES = 16 * 1024 * 1024;
export const conversions = Object.freeze({
  'pdf-text': { accepts: ['application/pdf'], type: 'text/plain', extension: 'txt' },
  'ocr-text': { accepts: ['application/pdf', 'image/jpeg', 'image/png'], type: 'text/plain', extension: 'txt' },
  'image-pdf': { accepts: ['image/jpeg', 'image/png'], type: 'application/pdf', extension: 'pdf' },
  'image-png': { accepts: ['image/jpeg', 'image/png'], type: 'image/png', extension: 'png' }
});
const fileFields = 'id, name, mime_type AS "mimeType", size_bytes AS size, created_at AS "createdAt"';
const jobFields = `id, kind, status, progress, attempts, error, input_file_id AS "inputFileId",
  input_name AS "inputName", output_file_id AS "outputFileId", created_at AS "createdAt", updated_at AS "updatedAt"`;
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function httpError(status, message) {
  return Object.assign(new Error(message), { status });
}

function uuid(value) {
  if (typeof value !== 'string' || !uuidPattern.test(value)) throw httpError(400, 'Invalid file or job ID.');
  return value;
}

export function validateUpload(nameHeader, mime, body) {
  let name;
  try { name = decodeURIComponent(nameHeader || '').normalize('NFC').trim(); }
  catch { throw httpError(400, 'Invalid filename.'); }
  if (!name || [...name].length > 180 || /[/\\\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/u.test(name) || /^\.+$/.test(name)) {
    throw httpError(400, 'Choose a filename of 1–180 characters without path separators or control characters.');
  }
  if (!Buffer.isBuffer(body) || !body.length || body.length > MAX_FILE_BYTES) throw httpError(400, 'Invalid upload.');
  const header = body.subarray(0, 8);
  const valid = mime === 'application/pdf' && header.subarray(0, 5).toString() === '%PDF-'
    || mime === 'image/png' && header.equals(Buffer.from([137,80,78,71,13,10,26,10]))
    || mime === 'image/jpeg' && header.subarray(0, 3).equals(Buffer.from([255,216,255]));
  if (!valid) throw httpError(415, 'Choose a PDF, PNG or JPEG with matching content.');
  return name;
}

export async function lockAccount(client, userId) {
  const row = await client.query('SELECT id FROM users WHERE id=$1 FOR UPDATE', [userId]);
  if (!row.rowCount) throw httpError(401, 'Sign in to continue.');
}

export async function insertFile(client, userId, name, mime, content) {
  // The caller holds the account lock so concurrent uploads and job outputs share one quota.
  const quota = Number(process.env.MAX_STORAGE_MB || 256) * 1024 * 1024;
  if (!Number.isSafeInteger(quota) || quota < 1) throw new Error('Invalid MAX_STORAGE_MB.');
  const { rows } = await client.query('SELECT coalesce(sum(size_bytes),0) AS used FROM user_files WHERE user_id=$1', [userId]);
  if (Number(rows[0].used) + content.length > quota) throw httpError(409, 'Account storage limit reached.');
  return (await client.query(`INSERT INTO user_files(user_id,name,mime_type,content)
    VALUES ($1,$2,$3,$4) RETURNING ${fileFields}`, [userId, name, mime, content])).rows[0];
}

function offset(req) {
  const value = Number(req.query.offset || 0);
  if (!Number.isSafeInteger(value) || value < 0) throw httpError(400, 'Invalid page offset.');
  return value;
}

async function checkQueueLimit(client, owner) {
  const { rows } = await client.query("SELECT count(*) AS total FROM conversion_jobs WHERE user_id=$1 AND status IN ('queued','running')", [owner]);
  if (Number(rows[0].total) >= 10) throw httpError(429, 'Finish or cancel an active job before starting another.');
}

export function mountProcessing(app, {pool, requireSession, requireCsrf, requireSameOrigin, asyncRoute}) {
  const router = express.Router();
  router.use(requireSession);
  router.use((req, res, next) => {
    res.set('Cache-Control', 'private, no-store');
    next();
  });
  const write = [requireSameOrigin, requireCsrf];
  const raw = express.raw({type: ['application/pdf', 'image/png', 'image/jpeg'], limit: MAX_FILE_BYTES, inflate: false});
  router.post('/files', ...write, raw, asyncRoute(async (req, res) => {
    const owner = req.accountSession.id;
    const mime = req.get('content-type')?.split(';')[0].toLowerCase();
    const name = validateUpload(req.get('x-file-name'), mime, req.body);
    const file = await transaction(async client => {
      await lockAccount(client, owner);
      const stored = await insertFile(client, owner, name, mime, req.body);
      await client.query(`INSERT INTO usage_statistics(user_id,files_uploaded,bytes_uploaded) VALUES ($1,1,$2)
        ON CONFLICT(user_id) DO UPDATE SET files_uploaded=usage_statistics.files_uploaded+1,
        bytes_uploaded=usage_statistics.bytes_uploaded+excluded.bytes_uploaded`, [owner, req.body.length]);
      await audit(client, owner, 'file.upload');
      return stored;
    });
    res.status(201).json({file});
  }));
  router.get('/files', asyncRoute(async (req, res) => {
    const {rows} = await pool.query(`SELECT ${fileFields} FROM user_files WHERE user_id=$1
      ORDER BY created_at DESC,id DESC LIMIT 100 OFFSET $2`, [req.accountSession.id, offset(req)]);
    res.json({files: rows});
  }));
  router.get('/files/:id/download', asyncRoute(async (req, res) => {
    const {rows} = await pool.query('SELECT name,mime_type,content FROM user_files WHERE user_id=$1 AND id=$2',
      [req.accountSession.id, uuid(req.params.id)]);
    if (!rows.length) throw httpError(404, 'File not found.');
    const file = rows[0];
    res.set('Content-Security-Policy', "default-src 'none'; sandbox");
    res.attachment(file.name).type(file.mime_type).send(file.content);
  }));
  router.delete('/files/:id', ...write, asyncRoute(async (req, res) => {
    const owner = req.accountSession.id, id = uuid(req.params.id);
    await transaction(async client => {
      await lockAccount(client, owner);
      const active = await client.query("SELECT 1 FROM conversion_jobs WHERE input_file_id=$1 AND user_id=$2 AND status IN ('queued','running')", [id, owner]);
      if (active.rowCount) throw httpError(409, 'Cancel the active job before deleting this file.');
      const result = await client.query('DELETE FROM user_files WHERE user_id=$1 AND id=$2', [owner, id]);
      if (!result.rowCount) throw httpError(404, 'File not found.');
      await audit(client, owner, 'file.delete');
    });
    res.sendStatus(204);
  }));
  router.post('/jobs', ...write, asyncRoute(async (req, res) => {
    const owner = req.accountSession.id, kind = req.body?.kind, fileId = uuid(req.body?.fileId);
    if (typeof kind !== 'string' || !Object.hasOwn(conversions, kind)) throw httpError(400, 'Choose a supported conversion.');
    const job = await transaction(async client => {
      await lockAccount(client, owner);
      const {rows} = await client.query('SELECT name,mime_type FROM user_files WHERE id=$1 AND user_id=$2', [fileId,owner]);
      if (!rows.length) throw httpError(404, 'File not found.');
      if (!conversions[kind].accepts.includes(rows[0].mime_type)) throw httpError(400, 'Choose a compatible file.');
      await checkQueueLimit(client, owner);
      const result = await client.query(`INSERT INTO conversion_jobs(user_id,input_name,input_file_id,kind)
        VALUES($1,$2,$3,$4) RETURNING ${jobFields}`, [owner,rows[0].name,fileId,kind]);
      await audit(client, owner, 'job.create');
      return result.rows[0];
    });
    res.status(202).json({job});
  }));
  router.get('/jobs', asyncRoute(async (req, res) => {
    const {rows} = await pool.query(`SELECT ${jobFields} FROM conversion_jobs WHERE user_id=$1
      ORDER BY created_at DESC,id DESC LIMIT 100 OFFSET $2`, [req.accountSession.id,offset(req)]);
    res.json({jobs: rows});
  }));
  router.get('/jobs/:id', asyncRoute(async (req, res) => {
    const {rows} = await pool.query(`SELECT ${jobFields} FROM conversion_jobs WHERE user_id=$1 AND id=$2`, [req.accountSession.id,uuid(req.params.id)]);
    if (!rows.length) throw httpError(404, 'Job not found.');
    res.json({job: rows[0]});
  }));
  router.post('/jobs/:id/:action(cancel|retry)', ...write, asyncRoute(async (req, res) => {
    const owner = req.accountSession.id, id = uuid(req.params.id);
    const retry = req.params.action === 'retry';
    const job = await transaction(async client => {
      await lockAccount(client, owner);
      const current = (await client.query('SELECT status,input_file_id,attempts FROM conversion_jobs WHERE user_id=$1 AND id=$2 FOR UPDATE', [owner,id])).rows[0];
      if (!current) throw httpError(404, 'Job not found.');
      if (retry) {
        if (!['failed', 'cancelled'].includes(current.status) || !current.input_file_id || current.attempts >= 3) {
          throw httpError(409, 'This job cannot be retried.');
        }
        await checkQueueLimit(client, owner);
      } else if (!['queued','running'].includes(current.status)) {
        throw httpError(409, 'This job has already finished.');
      }
      const {rows} = await client.query(`UPDATE conversion_jobs SET status=$3, progress=CASE WHEN $3='queued' THEN 0 ELSE progress END,
        lease_token=NULL,error=NULL,updated_at=now() WHERE user_id=$1 AND id=$2 RETURNING ${jobFields}`,
        [owner,id,retry ? 'queued' : 'cancelled']);
      await audit(client, owner, retry ? 'job.retry' : 'job.cancel');
      return rows[0];
    });
    res.json({job});
  }));
  // Restrict the router middleware to file/job URLs to preserve public authentication routes.
  app.use(/^\/api(?=\/(?:files|jobs)(?:\/|$))/, router);
}
