import { pool, transaction, audit } from "./db.mjs";
import { asyncRoute, fail, rateLimit, requireSameOrigin, requireCsrf, requireSession } from "./security.mjs";
const maxSignatureBytes = 1_000_000;
export function validateSignature(request) {
  const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
  const dataUrl = typeof request.body?.dataUrl === "string" ? request.body.dataUrl : "";
  if (!name || Array.from(name).length > 60 || /[\u0000-\u001f]/.test(name)) {
    throw fail(400, "Enter a signature name of 1–60 characters.");
  }
  const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
  if (!match) {
    throw fail(400, "Only PNG signature images are accepted.");
  }
  const bytes = Buffer.from(match[1], "base64");
  const validPng = bytes.length >= 24
    && bytes.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
    && bytes.subarray(12, 16).toString("ascii") === "IHDR"
    && bytes.toString("base64") === match[1]
    && bytes.length <= maxSignatureBytes;
  const width = validPng ? bytes.readUInt32BE(16) : 0;
  const height = validPng ? bytes.readUInt32BE(20) : 0;
  if (!validPng || width < 1 || height < 1 || width > 4096 || height > 4096
    || width * height > 16_000_000) {
    throw fail(400, "Signature PNG is invalid or exceeds the supported size.");
  }

  return { name, dataUrl };
}
export function mountSignatures(app) {
  app.get('/api/signatures', requireSession, asyncRoute(async (req,res) => {
    const {rows} = await pool.query('SELECT id,name,data_url AS "dataUrl" FROM signatures WHERE user_id=$1 ORDER BY created_at DESC LIMIT 200', [req.accountSession.id]);
    res.json({signatures:rows});
  }));
  const write = [requireSameOrigin,requireSession,requireCsrf];
  app.post('/api/signatures', ...write, rateLimit('signatures:save',20), asyncRoute(async (req,res) => {
    const { name, dataUrl } = validateSignature(req);
    const userId = req.accountSession.id;
    const id = await transaction(async client => {
      await client.query('SELECT id FROM users WHERE id=$1 FOR UPDATE',[userId]);
      const count = (await client.query('SELECT count(*)::int AS count FROM signatures WHERE user_id=$1',[userId])).rows[0].count;
      if (count >= 100) throw fail(413,'A maximum of 100 saved signatures is allowed per account.');
      const {rows} = await client.query('INSERT INTO signatures(user_id,name,data_url) VALUES($1,$2,$3) RETURNING id',[userId,name,dataUrl]);
      await audit(client,userId,'signature.created');
      return rows[0].id;
    });
    res.status(201).json({id});
  }));
  app.delete('/api/signatures/:id', ...write, asyncRoute(async (req,res) => {
    const {id} = req.params;
    if (!/^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i.test(id)) throw fail(404,'Saved signature was not found.');
    await transaction(async client => {
      const deleted = await client.query('DELETE FROM signatures WHERE id=$1 AND user_id=$2',[id,req.accountSession.id]);
      if (!deleted.rowCount) throw fail(404,'Saved signature was not found.');
      await audit(client,req.accountSession.id,'signature.deleted');
    });
    res.status(204).end();
  }));
}
