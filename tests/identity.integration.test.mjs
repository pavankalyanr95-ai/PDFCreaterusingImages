import test from 'node:test';
import assert from 'node:assert/strict';
import { randomBytes, randomUUID } from 'node:crypto';
import pg from 'pg';

test('PostgreSQL account lifecycle, permissions, provider state and legacy CRUD', {skip: !process.env.TEST_DATABASE_URL}, async t => {
  // Use a new schema for every run. All cleanup is scoped to the schema this test created.
  const dbUrl = new URL(process.env.TEST_DATABASE_URL);
  const schema = 'kai_test_' + randomBytes(12).toString('hex');
  const admin = new pg.Client({connectionString:dbUrl.toString()});
  await admin.connect();
  try { await admin.query('CREATE SCHEMA ' + schema); }
  catch (error) { await admin.end(); throw error; }
  t.after(async () => {
    await admin.query('DROP SCHEMA ' + schema + ' CASCADE');
    await admin.end();
  });
  dbUrl.searchParams.set('options','-c search_path=' + schema);
  process.env.DATABASE_URL = dbUrl.toString();
  delete process.env.DATABASE_URL_FILE;
  process.env.OTP_SECRET = randomBytes(32).toString('hex');
  delete process.env.OTP_SECRET_FILE;
  process.env.APP_ORIGIN = 'http://localhost:8000';
  process.env.NODE_ENV = 'test';
  process.env.GOOGLE_CLIENT_ID = 'integration-test.invalid';
  process.env.GOOGLE_CLIENT_SECRET = randomUUID();
  delete process.env.GOOGLE_CLIENT_SECRET_FILE;
  const {pool} = await import('../backend/db.mjs');
  const {migrate} = await import('../backend/migrate.mjs');
  const {createApp} = await import('../server.mjs');
  let server;
  try {
    assert.equal((await pool.query('SELECT current_schema() AS name')).rows[0].name,schema);
    await migrate();
    await migrate();
    const deliveries = new Map();
    const app = createApp({deliverCode:async ({email,code}) => {deliveries.set(email,code);}});
    server = await new Promise(resolve => {const s = app.listen(0,'127.0.0.1',() => resolve(s));});
    const base = 'http://127.0.0.1:' + server.address().port;
    async function request(path, {method='GET',body,session,origin=process.env.APP_ORIGIN,omitCsrf=false}={}) {
      const headers = {origin};
      if (session?.cookie) headers.cookie = session.cookie;
      if (session?.csrf && !omitCsrf) headers['X-CSRF-Token'] = session.csrf;
      if (body) headers['Content-Type'] = 'application/json';
      return fetch(base + path,{method,headers,body:body && JSON.stringify(body),redirect:'manual'});
    }
    const post = (path,body,session) => request('/api/auth/' + path,{method:'POST',body,session});
    const cookies = res => res.headers.getSetCookie().map(c => c.split(';')[0]);
    const password = 'unique-local-test-pass';
    async function register(email) {
      const registered = await post('register',{email,name:'Example',password});
      assert.equal(registered.status,202);
      const issued = deliveries.get(email);
      assert.match(issued,/^\d{6}$/);
      const verifyCookie = cookies(registered)[0];
      assert.equal((await post('verify',{email,code:issued})).status,400);
      const verified = await post('verify',{email,code:issued},{cookie:verifyCookie});
      assert.equal(verified.status,200);
      const {user,csrfToken} = await verified.json();
      assert.equal(user.role,'USER');
      assert.equal((await post('verify',{email,code:issued},{cookie:verifyCookie})).status,400);
      return {cookie:cookies(verified).find(c => c.startsWith('kai_session=')),csrf:csrfToken,id:user.id};
    }
    assert.equal((await request('/api/health')).status,200);
    assert.equal((await request('/server.mjs')).status,404);
    assert.equal((await request('/backend/db.mjs')).status,404);
    assert.equal((await request('/api/auth/session')).status,401);
    const a = await register('a@example.org');
    const b = await register('b@example.org');
    assert.equal((await request('/api/auth/session',{session:a})).status,200);
    assert.equal((await request('/api/admin/overview',{session:a})).status,403);
    const edit = {method:'PATCH',body:{name:'Updated',role:'ADMIN'},session:a};
    assert.equal((await request('/api/profile',{...edit,origin:'https://other.invalid'})).status,403);
    assert.equal((await request('/api/profile',{...edit,omitCsrf:true})).status,403);
    assert.equal((await (await request('/api/profile',edit)).json()).user.role,'USER');
    assert.equal((await post('login',{email:'a@example.org',password:'incorrect'})).status,401);
    const signedIn = await post('login',{email:'a@example.org',password});
    assert.equal(signedIn.status,200);
    assert.match(signedIn.headers.get('set-cookie'),/HttpOnly/i);
    const dataUrl = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mP8/x8AAwcCAO+aT7cAAAAASUVORK5CYII=';
    const signature = await request('/api/signatures',{method:'POST',body:{name:'Mark',dataUrl},session:a});
    assert.equal(signature.status,201);
    const sigId = (await signature.json()).id;
    assert.deepEqual((await (await request('/api/signatures',{session:b})).json()).signatures,[]);
    assert.equal((await request('/api/signatures/' + sigId,{method:'DELETE',session:b})).status,404);
    const oauth = await request('/api/auth/google?return_to=/studio.html');
    const authorization = new URL(oauth.headers.get('location'));
    assert.equal(authorization.searchParams.get('code_challenge_method'),'S256');
    const state = authorization.searchParams.get('state');
    const callback = '/api/auth/google/callback?error=access_denied&state=' + state;
    await request(callback);
    const flowCount = async () => (await pool.query('SELECT count(*)::int AS n FROM oauth_states WHERE state=$1',[state])).rows[0].n;
    assert.equal(await flowCount(),1);
    assert.equal((await request(callback,{session:{cookie:cookies(oauth)[0]}})).status,303);
    assert.equal(await flowCount(),0);
    await pool.query("UPDATE users SET role='ADMIN' WHERE id=$1",[b.id]);
    const overview = await request('/api/admin/overview',{session:b});
    const adminMetrics = await overview.json();
    assert.equal(adminMetrics.users,2);
    assert.equal(adminMetrics.registrationsLast24Hours,2);
    await post('forgot',{email:'a@example.org'});
    const resetCode = deliveries.get('a@example.org');
    assert.equal((await post('reset',{email:'a@example.org',code:resetCode,password:'new-long-password'})).status,204);
    assert.equal((await request('/api/auth/session',{session:a})).status,401);
    assert.equal((await post('reset',{email:'a@example.org',code:resetCode,password})).status,400);
    assert.equal((await post('login',{email:'a@example.org',password})).status,401);
    const fresh = await post('login',{email:'a@example.org',password:'new-long-password'});
    assert.equal(fresh.status,200);
    const freshSession = {cookie:cookies(fresh)[0],csrf:(await fresh.json()).csrfToken};
    assert.equal((await request('/api/profile',{method:'DELETE',body:{confirmation:'DELETE'},session:freshSession})).status,204);
    assert.equal((await pool.query('SELECT id FROM signatures WHERE id=$1',[sigId])).rowCount,0);
    assert.equal((await post('logout',{},b)).status,204);
    assert.equal((await request('/api/auth/session',{session:b})).status,401);
  } finally {
    if (server) await new Promise(resolve => server.close(resolve));
    await pool.end();
  }
});
