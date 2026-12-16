import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import os from 'node:os';
import express from 'express';
import { publicAssets } from './public-assets.mjs';
import { pageRoutes } from './page-routes.mjs';
import { pool, transaction, audit, secret } from './backend/db.mjs';
import { migrationFiles } from './backend/migrate.mjs';
import { mountEmailAuth, nameInput } from './backend/email-auth.mjs';
import { mountOAuth, configuredProviders } from './backend/oauth.mjs';
import { mountSignatures } from './backend/signatures.mjs';
import { mountAi } from './backend/ai.mjs';
import { mountProcessing } from './backend/processing.mjs';
import { mountDocumentEdit } from './backend/document-edit.mjs';
import { asyncRoute, cookieOptions, cookieName, publicSession, requireSession, requireSameOrigin, requireCsrf, rateLimit, fail } from './backend/security.mjs';

const root = path.dirname(fileURLToPath(import.meta.url));
const browserFiles = new Set(['/', ...publicAssets.map(file => '/' + file)]);
const migrations = await migrationFiles();
async function ready() {
  const { rows } = await pool.query('SELECT name FROM schema_migrations');
  const applied = new Set(rows.map(r => r.name));
  return migrations.every(file => applied.has(file));
}

export function createApp({ deliverCode } = {}) {
  const app = express();
  app.disable('x-powered-by');
  app.set('trust proxy', process.env.TRUST_PROXY === 'true' ? 1 : false);
  app.use((req,res,next) => {
    res.set({
      'X-Content-Type-Options':'nosniff','X-Frame-Options':'DENY',
      'Referrer-Policy':'strict-origin-when-cross-origin','Permissions-Policy':'camera=(self), microphone=(self), geolocation=()'
    });
    const page = pageRoutes.get(req.path) || req.path.slice(1);
    if (['studio.html','policies.html','guide.html'].includes(page)) {
      res.set('Content-Security-Policy',"default-src 'self'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; object-src 'none'; frame-ancestors 'none'; base-uri 'none'; form-action 'self'");
    }
    next();
  });
  app.get('/signature-config.js', (_req,res) => {
    res.set('Cache-Control','no-store').type('application/javascript').send(
      'window.KAI_SIGNATURE_CONFIG = ' + JSON.stringify({enabled:true, providers:configuredProviders, apiBaseUrl:'/api'}) + ';');
  });
  app.use('/api', (_req,res,next) => { res.set('Cache-Control','no-store'); next(); });
  app.get('/api/health', async (_req,res) => {
    let ok = false;
    try { ok = await ready(); } catch { /* The database may still be starting. */ }
    res.status(ok ? 200 : 503).json({ok});
  });
  app.use('/api',rateLimit('api',600),express.json({limit:'2mb',strict:true}));
  const write = [requireSameOrigin, requireSession, requireCsrf];
  app.get('/api/auth/session',requireSession,(req,res) => res.json(publicSession(req.accountSession)));
  app.post('/api/auth/logout',...write, asyncRoute(async (req,res) => {
    await transaction(async client => {
      await client.query('DELETE FROM user_sessions WHERE token_hash=$1',[req.accountSession.token_hash]);
      await audit(client,req.accountSession.id,'session.revoked');
    });
    res.clearCookie(cookieName('session'),cookieOptions).status(204).end();
  }));
  mountEmailAuth(app,deliverCode);
  mountOAuth(app);
  mountSignatures(app);
  mountAi(app,{requireSameOrigin,rateLimit,asyncRoute});
  mountProcessing(app,{pool,requireSession,requireSameOrigin,requireCsrf,asyncRoute});
  mountDocumentEdit(app,{requireSession,requireSameOrigin,requireCsrf,rateLimit,asyncRoute,fail,secret});
  app.patch('/api/profile',...write, asyncRoute(async (req,res) => {
    const name = nameInput(req.body?.name);
    await transaction(async client => {
      await client.query('UPDATE users SET name=$2 WHERE id=$1',[req.accountSession.id,name]);
      await audit(client,req.accountSession.id,'profile.updated');
    });
    res.json(publicSession({...req.accountSession,name}));
  }));
  app.delete('/api/profile', ...write, asyncRoute(async (req,res) => {
    if (req.body?.confirmation !== 'DELETE') throw fail(400,'Type DELETE to confirm account deletion.');
    await transaction(async client => {
      await audit(client,req.accountSession.id,'account.deleted');
      await client.query('DELETE FROM users WHERE id=$1',[req.accountSession.id]);
    });
    res.clearCookie(cookieName('session'),cookieOptions).status(204).end();
  }));
  app.get('/api/admin/overview',requireSession,asyncRoute(async (req,res) => {
    if (req.accountSession.role !== 'ADMIN') throw fail(403,'Administrator access required.');
    const { rows } = await pool.query(`SELECT (SELECT count(*) FROM users)::int AS users,
      (SELECT count(*) FROM users WHERE created_at>=now()-interval '24 hours')::int AS "registrationsLast24Hours",
      (SELECT count(*) FROM user_sessions WHERE expires_at>now())::int AS "activeSessions",
      (SELECT count(*) FROM conversion_jobs WHERE status='failed')::int AS "failedJobs",
      (SELECT coalesce(sum(size_bytes),0) FROM user_files) AS "storageBytes"`);
    res.json({...rows[0],storageBytes:Number(rows[0].storageBytes),cpuLoad:os.loadavg()[0],
      memoryUsedBytes:os.totalmem()-os.freemem(),memoryTotalBytes:os.totalmem(),healthy:await ready()});
  }));
  app.use('/api', (_req,res) => res.status(404).json({message:'API route was not found.'}));
  app.get('/react-shell.js', (_req,res,next) => {
    res.sendFile(path.join(root,'dist','react-shell.js'), error => { if (error) next(error); });
  });
  app.get('/pdf-runtime.js', (_req,res,next) => {
    res.sendFile(path.join(root,'dist','pdf-runtime.js'), error => { if (error) next(error); });
  });
  app.get('/document-editor.js', (_req,res,next) => {
    res.sendFile(path.join(root,'dist','document-editor.js'), error => { if (error) next(error); });
  });
  app.use('/pdf-runtime', express.static(path.join(root,'dist','pdf-runtime'), {
    dotfiles: 'deny', fallthrough: false, index: false, redirect: false
  }));
  app.use((req,res,next) => {
    const page = pageRoutes.get(req.path);
    if (!page || !['GET','HEAD'].includes(req.method)) return next();
    res.sendFile(path.join(root,page));
  });
  app.use((req,res,next) => browserFiles.has(req.path) ? next() : res.status(404).end());
  app.use(express.static(root,{dotfiles:'deny',index:'index.html',extensions:false,redirect:false}));
  app.use((_req,res) => res.status(404).end());
  app.use((error,_req,res,next) => {
    if (res.headersSent) return next(error);
    const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600 ? error.status : 500;
    if (status >= 500) console.error('KAI request failed (%d)',status);
    const message = status >= 500 ? 'The service is temporarily unavailable.' :
      error.type === 'entity.parse.failed' ? 'Invalid JSON payload.' : error.message;
    res.status(status).json({message});
  });
  return app;
}

async function cleanExpired() {
  await transaction(async client => {
    for (const table of ['user_sessions','oauth_states','email_verifications','rate_limits']) {
      await client.query('DELETE FROM ' + table + ' WHERE expires_at<=now()');
    }
    await client.query("DELETE FROM users WHERE password_hash IS NOT NULL AND NOT email_verified AND created_at < now()-interval '1 day' AND NOT EXISTS (SELECT FROM email_verifications e WHERE e.user_id=users.id)");
  });
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  if (!await ready()) throw new Error('Run npm run migrate before starting KAI Studio.');
  const timer = setInterval(() => cleanExpired().catch(() => console.error('Account cleanup failed.')),600000);
  timer.unref();
  const port = Number(process.env.PORT || 8000);
  const server = createApp().listen(port,process.env.HOST || '127.0.0.1',() => console.log('KAI Studio listening on port',port));
  function stop() {
    clearInterval(timer);
    server.close(() => pool.end().catch(() => { process.exitCode=1; }));
  }
  process.once('SIGINT',stop);
  process.once('SIGTERM',stop);
}
