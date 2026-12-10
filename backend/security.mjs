import { createHash, randomBytes, timingSafeEqual } from 'node:crypto';
import { pool, audit } from './db.mjs';

const originUrl = new URL(process.env.APP_ORIGIN || 'http://localhost:8000');
export const production = process.env.NODE_ENV === 'production';
if (!['http:','https:'].includes(originUrl.protocol) || originUrl.pathname !== '/' ||
    originUrl.search || originUrl.hash || originUrl.username || originUrl.password ||
    (production && originUrl.protocol !== 'https:')) throw new Error('Set APP_ORIGIN to the public origin (HTTPS in production).');
export const origin = originUrl.origin;
export const hash = value => createHash('sha256').update(value).digest('hex');
export const randomToken = () => randomBytes(32).toString('base64url');
export const cookieName = key => (production ? '__Host-kai_' : 'kai_') + key;
export const cookieOptions = { httpOnly: true, secure: production, sameSite: 'lax', path: '/' };
export function readCookie(req, key) {
  const name = cookieName(key) + '=';
  return (req.headers.cookie || '').split(';').map(c => c.trim()).find(c => c.startsWith(name))?.slice(name.length);
}
export function equalSecret(a, b) {
  if (!a || !b || typeof a !== 'string' || typeof b !== 'string') return false;
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}
export function fail(status, message) { return Object.assign(new Error(message), { status }); }
export const asyncRoute = fn => (req, res, next) => Promise.resolve(fn(req, res, next)).catch(next);
export function requireSameOrigin(req, res, next) {
  if (req.get('origin') !== origin || req.get('sec-fetch-site') === 'cross-site') {
    return res.status(403).json({ message: 'Request origin was not accepted.' });
  }
  next();
}
export const requireSession = asyncRoute(async (req, res, next) => {
  const token = readCookie(req, 'session');
  if (token && /^[A-Za-z0-9_-]{43}$/.test(token)) {
    const { rows } = await pool.query(`SELECT s.token_hash,s.csrf_token,u.id,u.name,u.email,u.role
      FROM user_sessions s JOIN users u ON u.id=s.user_id WHERE s.token_hash=$1 AND s.expires_at>now()`, [hash(token)]);
    req.accountSession = rows[0];
  }
  if (!req.accountSession) return res.status(401).json({ message: 'Sign in to access your account.' });
  next();
});
export function requireCsrf(req, res, next) {
  if (!equalSecret(req.get('x-csrf-token'), req.accountSession?.csrf_token)) {
    return res.status(403).json({ message: 'Request verification failed. Refresh your session and try again.' });
  }
  next();
}
export function publicSession(session) {
  const { id, name, email, role, csrf_token: csrfToken } = session;
  return { user: { id, name, email, role }, csrfToken };
}
export async function newSession(client, req, user) {
  const token = randomToken();
  const csrfToken = randomToken();
  const old = readCookie(req, 'session');
  if (old) await client.query('DELETE FROM user_sessions WHERE token_hash=$1', [hash(old)]);
  await client.query(`INSERT INTO user_sessions(token_hash,user_id,csrf_token,expires_at)
    VALUES($1,$2,$3,now()+interval '7 days')`, [hash(token), user.id, csrfToken]);
  await audit(client, user.id, 'session.created');
  return { token, body: publicSession({ ...user, csrf_token: csrfToken }) };
}
export function sendSession(res, session) {
  res.cookie(cookieName('session'), session.token, { ...cookieOptions, maxAge: 604800000 });
}
export function rateLimit(group, max, byEmail = false) {
  return asyncRoute(async (req, res, next) => {
    const key = byEmail ? String(req.body?.email || '').trim().toLowerCase().slice(0,320) : req.ip;
    const bucket = hash(group + ':' + key);
    const { rows } = await pool.query(`INSERT INTO rate_limits(bucket,hits,expires_at)
      VALUES($1,1,now()+interval '1 minute') ON CONFLICT(bucket) DO UPDATE
      SET hits = CASE WHEN rate_limits.expires_at<=now() THEN 1 ELSE rate_limits.hits+1 END,
          expires_at = CASE WHEN rate_limits.expires_at<=now() THEN EXCLUDED.expires_at ELSE rate_limits.expires_at END
      RETURNING hits,expires_at`, [bucket]);
    if (rows[0].hits > max) {
      return res.set('Retry-After', String(Math.max(1, Math.ceil((rows[0].expires_at - Date.now()) / 1000))))
        .status(429).json({ message: 'Too many requests. Try again shortly.' });
    }
    next();
  });
}
export function safeReturnPath(value) {
  if (typeof value !== 'string' || !value.startsWith('/') || value.startsWith('//') ||
    value.includes('\\') || /[\u0000-\u001f]/.test(value) || value.length > 2048) return '/';
  const parsed = new URL(value, origin);
  return parsed.origin === origin && !parsed.pathname.startsWith('//') ? parsed.pathname + parsed.search + parsed.hash : '/';
}
