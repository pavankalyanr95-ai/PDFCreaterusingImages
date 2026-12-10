import { createHmac, randomInt } from 'node:crypto';
import bcrypt from 'bcryptjs';
import nodemailer from 'nodemailer';
import { pool, transaction, secret, audit } from './db.mjs';
import {
  asyncRoute, fail, cookieName, cookieOptions, readCookie, randomToken, rateLimit, equalSecret,
  requireSameOrigin, newSession, sendSession
} from './security.mjs';

const emailPattern = /^[^@\s\x00-\x1f<>(),:;\\"]+@[^@\s\x00-\x1f<>(),:;\\"]+\.[^@\s\x00-\x1f<>(),:;\\"]+$/;
export function emailInput(value) {
  if (typeof value !== 'string' || value.length > 320 || !emailPattern.test(value.trim())) throw fail(400, 'Enter a valid email address.');
  return value.trim().toLowerCase();
}
export function nameInput(value) {
  if (typeof value !== 'string' || !value.trim() || Array.from(value.trim()).length > 120 || /[\x00-\x1f\x7f]/.test(value)) throw fail(400, 'Enter a name of 1–120 characters.');
  return value.trim();
}
export function passwordInput(value) {
  if (typeof value !== 'string' || Array.from(value).length < 12 || Buffer.byteLength(value) > 72) throw fail(400, 'Use at least 12 characters and at most 72 UTF-8 bytes for your password.');
  return value;
}
const otpSecret = secret('OTP_SECRET');
const smtpUrl = secret('SMTP_URL');
const from = process.env.SMTP_FROM;
const transport = smtpUrl ? nodemailer.createTransport(smtpUrl) : null;
async function sendEmail({ email, code, purpose }) {
  await transport.sendMail({ from, to: { address: email }, subject: purpose === 'reset' ? 'Reset your KAI Studio password' : 'Verify your KAI Studio email',
    text: 'Your KAI Studio code is ' + code + '. It expires in 10 minutes. If you did not request this, you can ignore this email.' });
}
const dummyHash = bcrypt.hashSync(randomToken(), 12);
const codeMessage = 'If your address is eligible, a verification code will arrive by email.';
function digest(userId, purpose, code, binding) {
  return createHmac('sha256', otpSecret).update([userId,purpose,code,binding].join(':')).digest('hex');
}
async function issue(client, userId, purpose, binding) {
  const code = String(randomInt(1000000)).padStart(6,'0');
  await client.query(`INSERT INTO email_verifications(user_id,purpose,digest,expires_at)
    VALUES($1,$2,$3,now()+interval '10 minutes') ON CONFLICT(user_id,purpose) DO UPDATE
    SET digest=EXCLUDED.digest,attempts=0,expires_at=EXCLUDED.expires_at`, [userId,purpose,digest(userId,purpose,code,binding)]);
  return code;
}
// The user row serializes generation, attempts, verification and password changes.
async function consume(client, user, purpose, code, binding) {
  if (!user || typeof code !== 'string' || !/^\d{6}$/.test(code)) return false;
  const { rows } = await client.query(`UPDATE email_verifications SET attempts=attempts+1
    WHERE user_id=$1 AND purpose=$2 AND expires_at>now() AND attempts<5 RETURNING digest`, [user.id,purpose]);
  if (!equalSecret(rows[0]?.digest,digest(user.id,purpose,code,binding))) return false;
  await client.query('DELETE FROM email_verifications WHERE user_id=$1 AND purpose=$2', [user.id,purpose]);
  return true;
}
const passwordUserSql = 'SELECT * FROM users WHERE lower(email)=$1 AND password_hash IS NOT NULL';

export function mountEmailAuth(app, deliver = sendEmail) {
  const limited = [requireSameOrigin,rateLimit('auth:ip',30)];
  const emailService = (req,res,next) => {
    if (!otpSecret || Buffer.byteLength(otpSecret) < 32 || (deliver === sendEmail && (!transport || !from))) {
      return res.status(503).json({message:'Email authentication is not configured. Contact the server operator.'});
    }
    next();
  };
  app.post('/api/auth/register', ...limited, rateLimit('register:email',3,true), emailService, asyncRoute(async (req,res) => {
    const email = emailInput(req.body?.email);
    const name = nameInput(req.body?.name);
    const password = await bcrypt.hash(passwordInput(req.body?.password),12);
    const binding = randomToken();
    const code = await transaction(async client => {
      const { rows } = await client.query(`INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3)
        ON CONFLICT(lower(email)) WHERE password_hash IS NOT NULL DO UPDATE
        SET password_hash=EXCLUDED.password_hash,name=EXCLUDED.name WHERE NOT users.email_verified RETURNING id`, [name,email,password]);
      if (!rows[0]) return null;
      const userId = rows[0].id;
      await audit(client, userId, 'registration.requested');
      return issue(client, userId, 'verify', binding);
    });
    if (code) await deliver({email,code,purpose:'verify'});
    res.cookie(cookieName('verify'), binding, { ...cookieOptions, maxAge:600000 });
    res.status(202).json({message:codeMessage});
  }));
  app.post('/api/auth/verify', ...limited, rateLimit('verify:email',10,true), emailService, asyncRoute(async (req,res) => {
    const email = emailInput(req.body?.email);
    const binding = readCookie(req,'verify');
    const session = await transaction(async client => {
      const user = (await client.query(passwordUserSql + ' FOR UPDATE', [email])).rows[0];
      if (!binding || user?.email_verified || !await consume(client,user,'verify',req.body?.code,binding)) return null;
      await client.query('UPDATE users SET email_verified=true WHERE id=$1', [user.id]);
      await client.query('INSERT INTO subscriptions(user_id) VALUES($1) ON CONFLICT DO NOTHING', [user.id]);
      await audit(client,user.id,'email.verified');
      return newSession(client,req,user);
    });
    if (!session) throw fail(400,'Code is invalid or expired. Use the browser where you registered.');
    res.clearCookie(cookieName('verify'),cookieOptions);
    sendSession(res,session);
    res.json(session.body);
  }));
  app.post('/api/auth/login', ...limited, rateLimit('login:email',10,true), asyncRoute(async (req,res) => {
    const email = emailInput(req.body?.email);
    const password = req.body?.password;
    if (typeof password !== 'string' || Buffer.byteLength(password) > 72) throw fail(401,'Email or password was not accepted.');
    const user = (await pool.query(passwordUserSql,[email])).rows[0];
    const valid = await bcrypt.compare(password,user?.password_hash || dummyHash);
    if (!valid || !user?.email_verified) {
      await audit(pool,user?.id || null,'login.failed');
      throw fail(401,'Email or password was not accepted.');
    }
    const session = await transaction(async client => {
      const current = (await client.query('SELECT * FROM users WHERE id=$1 AND password_hash=$2 FOR UPDATE',[user.id,user.password_hash])).rows[0];
      if (!current) throw fail(401,'Sign in again with your current password.');
      return newSession(client,req,current);
    });
    sendSession(res,session);
    res.json(session.body);
  }));
  app.post('/api/auth/forgot', ...limited, rateLimit('forgot:email',3,true), emailService, asyncRoute(async (req,res) => {
    const email = emailInput(req.body?.email);
    const code = await transaction(async client => {
      const user = (await client.query(passwordUserSql + ' AND email_verified FOR UPDATE',[email])).rows[0];
      if (!user) return null;
      await audit(client,user.id,'reset.requested');
      return issue(client,user.id,'reset','');
    });
    if (code) await deliver({email,code,purpose:'reset'});
    res.status(202).json({message:codeMessage});
  }));
  app.post('/api/auth/reset', ...limited, rateLimit('reset:email',10,true), emailService, asyncRoute(async (req,res) => {
    const email = emailInput(req.body?.email);
    const password = passwordInput(req.body?.password);
    const ok = await transaction(async client => {
      const user = (await client.query(passwordUserSql + ' AND email_verified FOR UPDATE',[email])).rows[0];
      if (!await consume(client,user,'reset',req.body?.code,'')) return false;
      await client.query('UPDATE users SET password_hash=$2 WHERE id=$1',[user.id,await bcrypt.hash(password,12)]);
      await client.query('DELETE FROM user_sessions WHERE user_id=$1',[user.id]);
      await audit(client,user.id,'password.reset');
      return true;
    });
    if (!ok) throw fail(400,'Code is invalid or expired.');
    res.clearCookie(cookieName('session'),cookieOptions).status(204).end();
  }));
}
