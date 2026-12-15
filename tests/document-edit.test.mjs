import assert from 'node:assert/strict';
import { once } from 'node:events';
import express from 'express';
import { SignJWT } from 'jose';
import test from 'node:test';
import { mountDocumentEdit } from '../backend/document-edit.mjs';

const sessionId = 'c0a80123-0000-4000-8000-000000000001';
const jwtSecret = 'test-only-document-edit-signing-secret-123456';
const docxBytes = Buffer.from('test-docx-package');

function response(body, status = 200, headers = {}) {
  return new Response(body, { status, headers });
}

async function signedJwt(payload) {
  return new SignJWT(payload).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
    .setIssuedAt().setExpirationTime('5m').sign(new TextEncoder().encode(jwtSecret));
}

test('document-edit API scopes private sessions, verifies callbacks, and exports latest DOCX', async (t) => {
  const previousEnvironment = {
    DOC_PROCESSOR_URL: process.env.DOC_PROCESSOR_URL,
    ONLYOFFICE_PUBLIC_URL: process.env.ONLYOFFICE_PUBLIC_URL,
    ONLYOFFICE_INTERNAL_URL: process.env.ONLYOFFICE_INTERNAL_URL,
    DOCUMENT_EDIT_INTERNAL_API_URL: process.env.DOCUMENT_EDIT_INTERNAL_API_URL
  };
  process.env.DOC_PROCESSOR_URL = 'http://docproc:8002';
  process.env.ONLYOFFICE_PUBLIC_URL = 'https://docs.example.test';
  process.env.ONLYOFFICE_INTERNAL_URL = 'http://document-server';
  process.env.DOCUMENT_EDIT_INTERNAL_API_URL = 'http://api:8000';
  t.after(() => {
    for (const [name, value] of Object.entries(previousEnvironment)) {
      if (value === undefined) delete process.env[name];
      else process.env[name] = value;
    }
  });
  const state = {
    owner: 'owner-a',
    revision: 1,
    editorKey: '',
    storedOwners: [],
    fetches: []
  };
  const app = express();
  app.use(express.json({ limit: '2mb' }));
  app.use((_req, _res, next) => {
    _req.accountSession = { id: state.owner, name: 'Test user' };
    next();
  });
  const fail = (status, message) => Object.assign(new Error(message), { status });
  const fetchImpl = async (input, options = {}) => {
    const url = new URL(input);
    state.fetches.push({ url: url.href, options });
    if (url.hostname === 'document-server' && url.pathname === '/command') {
      state.revision += 1;
      return response(JSON.stringify({ error: 0 }), 200, { 'Content-Type': 'application/json' });
    }
    if (url.hostname === 'document-server' && url.pathname === '/saved.docx') {
      return response(docxBytes);
    }
    if (url.hostname !== 'docproc') throw new Error(`Unexpected outbound URL: ${url.origin}`);
    const path = url.pathname;
    if (path === '/internal/sessions' && options.method === 'POST') {
      return response(JSON.stringify({
        id: sessionId,
        revision: state.revision,
        analysis: { pageCount: 1, fonts: [], warnings: [], reconstructionEngine: 'pdf2docx' }
      }), 201, { 'Content-Type': 'application/json' });
    }
    const match = path.match(/^\/internal\/sessions\/([^/]+)(.*)$/);
    if (!match || decodeURIComponent(match[1]) !== sessionId) return response('{}', 404);
    const owner = options.headers?.['X-Kai-Owner-Id'];
    if (owner !== 'owner-a') return response(JSON.stringify({ detail: 'Document session not found.' }), 404, { 'Content-Type': 'application/json' });
    state.storedOwners.push(owner);
    const suffix = match[2];
    if (!suffix && options.method !== 'DELETE') {
      return response(JSON.stringify({ id: sessionId, revision: state.revision, analysis: { pageCount: 1 } }), 200, { 'Content-Type': 'application/json' });
    }
    if (suffix === '/editor-key' && options.method === 'PUT') {
      state.editorKey = JSON.parse(options.body).key;
      return response('{"ok":true}', 200, { 'Content-Type': 'application/json' });
    }
    if (suffix === '/editor-key' && (!options.method || options.method === 'GET')) {
      return response(JSON.stringify({ key: state.editorKey }), 200, { 'Content-Type': 'application/json' });
    }
    if (suffix === '/docx' && (!options.method || options.method === 'GET')) return response(docxBytes);
    if (suffix === '/docx' && options.method === 'PUT') {
      state.revision += 1;
      return response(JSON.stringify({ revision: state.revision }), 200, { 'Content-Type': 'application/json' });
    }
    if (!suffix && options.method === 'DELETE') return response(null, 204);
    return response('{}', 404);
  };
  const passthrough = (_req, _res, next) => next();
  mountDocumentEdit(app, {
    requireSameOrigin: passthrough,
    requireSession: passthrough,
    requireCsrf: passthrough,
    rateLimit: () => passthrough,
    asyncRoute: (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next),
    fail,
    secret: (name) => ({
      DOC_PROCESSOR_TOKEN: 'internal-test-token',
      ONLYOFFICE_JWT_SECRET: jwtSecret
    })[name],
    fetchImpl
  });
  app.use((error, _req, res, _next) => {
    res.status(error.status || 500).json({ message: error.message });
  });
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const baseUrl = `http://127.0.0.1:${server.address().port}`;

  const availability = await fetch(`${baseUrl}/api/document-edit/availability`).then((res) => res.json());
  assert.equal(availability.processorEnabled, true);
  assert.equal(availability.editorEnabled, true);

  const create = await fetch(`${baseUrl}/api/document-edit/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/pdf' },
    body: Buffer.from('%PDF-1.7 synthetic test')
  });
  assert.equal(create.status, 201);

  const editorResponse = await fetch(`${baseUrl}/api/document-edit/sessions/${sessionId}/editor-config`);
  assert.equal(editorResponse.status, 200);
  const { config, apiUrl } = await editorResponse.json();
  assert.equal(new URL(apiUrl).origin, 'https://docs.example.test');
  assert.equal(config.document.key, `${sessionId}-1`);
  assert.equal(state.editorKey, config.document.key);

  const callbackUrl = new URL(config.editorConfig.callbackUrl);
  const callbackToken = await signedJwt({
    status: 2,
    key: config.document.key,
    url: 'http://document-server/saved.docx'
  });
  const callback = await fetch(`${baseUrl}${callbackUrl.pathname}${callbackUrl.search}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${callbackToken}` },
    body: JSON.stringify({ status: 2, key: config.document.key, url: 'http://document-server/saved.docx' })
  });
  assert.deepEqual(await callback.json(), { error: 0 });
  assert.ok(state.storedOwners.every((owner) => owner === 'owner-a'));

  const maliciousToken = await signedJwt({
    status: 2,
    key: config.document.key,
    url: 'http://127.0.0.1/private'
  });
  const rejectedCallback = await fetch(`${baseUrl}${callbackUrl.pathname}${callbackUrl.search}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${maliciousToken}` },
    body: JSON.stringify({ status: 2, key: config.document.key, url: 'http://127.0.0.1/private' })
  });
  assert.equal(rejectedCallback.status, 400);

  const exported = await fetch(`${baseUrl}/api/document-edit/sessions/${sessionId}/export`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ format: 'docx', editorKey: config.document.key, filename: 'sample.pdf' })
  });
  assert.equal(exported.status, 200, await exported.clone().text());
  assert.deepEqual(Buffer.from(await exported.arrayBuffer()), docxBytes);
  assert.equal(exported.headers.get('x-kai-document-revision'), String(state.revision));

  state.owner = 'owner-b';
  const isolated = await fetch(`${baseUrl}/api/document-edit/sessions/${sessionId}`);
  assert.equal(isolated.status, 404);
});

test('document-edit session creation rejects non-PDF content types', async (t) => {
  const app = express();
  app.use(express.json());
  app.use((_req, _res, next) => {
    _req.accountSession = { id: 'owner-a' };
    next();
  });
  const fail = (status, message) => Object.assign(new Error(message), { status });
  const passthrough = (_req, _res, next) => next();
  mountDocumentEdit(app, {
    requireSameOrigin: passthrough,
    requireSession: passthrough,
    requireCsrf: passthrough,
    rateLimit: () => passthrough,
    asyncRoute: (handler) => (req, res, next) => Promise.resolve(handler(req, res, next)).catch(next),
    fail,
    secret: (name) => name === 'DOC_PROCESSOR_TOKEN' ? 'internal-test-token' : '',
    fetchImpl: async () => { throw new Error('Processor must not be called for invalid content type.'); }
  });
  app.use((error, _req, res, _next) => res.status(error.status || 500).json({ message: error.message }));
  const server = app.listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => server.close(resolve)));
  const result = await fetch(`http://127.0.0.1:${server.address().port}/api/document-edit/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/octet-stream' },
    body: Buffer.from('%PDF-1.7 synthetic test')
  });
  assert.equal(result.status, 415);
});
