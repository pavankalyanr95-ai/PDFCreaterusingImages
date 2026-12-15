import express from 'express';
import { SignJWT, jwtVerify } from 'jose';

const MAX_FILE_BYTES = 100 * 1024 * 1024;
const DOCX_MIME = 'application/vnd.openxmlformats-officedocument.wordprocessingml.document';

function documentSecret(value, name) {
  if (!value || value.length < 32) throw new Error(`${name} must contain at least 32 characters.`);
  return new TextEncoder().encode(value);
}

function safeFilename(value, extension) {
  const base = String(value || 'edited-document')
    .replace(/\.[^.]+$/, '')
    .replace(/[<>:"/\\|?*\u0000-\u001f]/g, '-')
    .replace(/[. ]+$/g, '')
    .slice(0, 80)
    .trim();
  return `${base || 'edited-document'}.${extension}`;
}

async function readBoundedBody(response, limit) {
  const reader = response.body?.getReader();
  if (!reader) throw new Error('Document service returned an empty response.');
  const chunks = [];
  let total = 0;
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    total += value.byteLength;
    if (total > limit) {
      await reader.cancel();
      throw new Error('Document service output exceeds the 100 MiB processing limit.');
    }
    chunks.push(Buffer.from(value));
  }
  return Buffer.concat(chunks, total);
}

export function mountDocumentEdit(app, {
  requireSameOrigin,
  requireSession,
  requireCsrf,
  rateLimit,
  asyncRoute,
  fail,
  secret,
  fetchImpl = fetch
}) {
  const processorUrl = (process.env.DOC_PROCESSOR_URL || 'http://127.0.0.1:8002').replace(/\/+$/, '');
  const processorToken = secret('DOC_PROCESSOR_TOKEN');
  const editorSecretValue = secret('ONLYOFFICE_JWT_SECRET');
  const editorSecret = editorSecretValue ? documentSecret(editorSecretValue, 'ONLYOFFICE_JWT_SECRET') : null;
  const editorPublicUrl = (process.env.ONLYOFFICE_PUBLIC_URL || '').replace(/\/+$/, '');
  const editorInternalUrl = (process.env.ONLYOFFICE_INTERNAL_URL || 'http://document-server').replace(/\/+$/, '');
  const apiInternalUrl = (process.env.DOCUMENT_EDIT_INTERNAL_API_URL || 'http://api:8000').replace(/\/+$/, '');
  const processorEnabled = Boolean(processorToken);
  const editorEnabled = Boolean(processorEnabled && editorSecret && editorPublicUrl);
  const parsePdfBody = express.raw({ type: 'application/pdf', limit: MAX_FILE_BYTES, inflate: false });

  async function processorRequest(path, { ownerId, timeoutMs = 300_000, ...options } = {}) {
    if (!processorToken) throw fail(503, 'Document processing is not configured on this KAI installation.');
    let response;
    try {
      response = await fetchImpl(`${processorUrl}${path}`, {
        ...options,
        headers: {
          Authorization: `Bearer ${processorToken}`,
          ...(ownerId ? { 'X-Kai-Owner-Id': String(ownerId) } : {}),
          ...options?.headers
        },
        signal: AbortSignal.timeout(timeoutMs),
        redirect: 'error'
      });
    } catch (error) {
      if (error.name === 'TimeoutError') throw fail(504, 'Document processing timed out. Try a smaller document.');
      throw fail(503, 'The private document processor is unavailable.');
    }
    if (!response.ok) {
      const payload = await response.json().catch(() => ({}));
      const status = response.status >= 400 && response.status < 500 ? response.status : 503;
      throw fail(status, typeof payload.detail === 'string' ? payload.detail : 'Document processing failed.');
    }
    return response;
  }

  async function signServiceToken(payload, expiresIn = '10m') {
    if (!editorSecret) throw fail(503, 'ONLYOFFICE is not configured on this KAI installation.');
    return new SignJWT(payload).setProtectedHeader({ alg: 'HS256', typ: 'JWT' })
      .setIssuedAt().setExpirationTime(expiresIn).sign(editorSecret);
  }

  async function verifyServiceToken(token, purpose, sessionId) {
    if (!editorSecret || !token) throw fail(401, 'Document service authorization was not accepted.');
    try {
      const { payload } = await jwtVerify(token, editorSecret, { algorithms: ['HS256'] });
      if (payload.purpose !== purpose || payload.sid !== sessionId || typeof payload.owner !== 'string') {
        throw new Error('Token scope did not match.');
      }
      return payload;
    } catch {
      throw fail(401, 'Document service authorization was not accepted.');
    }
  }

  app.get('/api/document-edit/availability', (_req, res) => {
    res.set('Cache-Control', 'no-store').json({
      enabled: editorEnabled,
      processorEnabled,
      editorEnabled,
      editor: editorEnabled ? 'ONLYOFFICE Docs Community' : null,
      message: editorEnabled ? undefined : 'Self-hosted document editing is not configured.'
    });
  });

  app.post('/api/document-edit/sessions',
    requireSameOrigin,
    requireSession,
    requireCsrf,
    rateLimit('document-edit-create', 5),
    parsePdfBody,
    (req, _res, next) => Buffer.isBuffer(req.body)
      ? next()
      : next(fail(415, 'Upload the source as an application/pdf file.')),
    asyncRoute(async (req, res) => {
      if (!req.body?.length) throw fail(400, 'Upload a PDF to start document editing.');
      const response = await processorRequest('/internal/sessions', {
        ownerId: req.accountSession.id,
        method: 'POST',
        headers: { 'Content-Type': 'application/pdf' },
        body: req.body
      });
      res.status(201).json(await response.json());
    }));

  app.get('/api/document-edit/sessions/:sessionId',
    requireSameOrigin,
    requireSession,
    asyncRoute(async (req, res) => {
      const response = await processorRequest(`/internal/sessions/${encodeURIComponent(req.params.sessionId)}`, {
        ownerId: req.accountSession.id
      });
      res.json(await response.json());
    }));

  app.delete('/api/document-edit/sessions/:sessionId',
    requireSameOrigin,
    requireSession,
    requireCsrf,
    asyncRoute(async (req, res) => {
      await processorRequest(`/internal/sessions/${encodeURIComponent(req.params.sessionId)}`, {
        ownerId: req.accountSession.id,
        method: 'DELETE'
      });
      res.status(204).end();
    }));

  app.post('/api/document-edit/sessions/:sessionId/ocr',
    requireSameOrigin,
    requireSession,
    requireCsrf,
    rateLimit('document-edit-ocr', 5),
    asyncRoute(async (req, res) => {
      const response = await processorRequest(
        `/internal/sessions/${encodeURIComponent(req.params.sessionId)}/ocr`,
        { ownerId: req.accountSession.id, method: 'POST', timeoutMs: 600_000 }
      );
      res.json(await response.json());
    }));

  app.post('/api/document-edit/sessions/:sessionId/layout',
    requireSameOrigin,
    requireSession,
    requireCsrf,
    asyncRoute(async (req, res) => {
      const { paperSize, orientation } = req.body ?? {};
      if (!['original', 'a3', 'a4', 'a5', 'letter', 'legal'].includes(paperSize)
        || !['portrait', 'landscape'].includes(orientation)) {
        throw fail(400, 'Choose a supported paper size and orientation.');
      }
      const response = await processorRequest(
        `/internal/sessions/${encodeURIComponent(req.params.sessionId)}/layout`,
        {
          ownerId: req.accountSession.id,
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ paper_size: paperSize, orientation })
        }
      );
      res.json(await response.json());
    }));

  app.get('/api/document-edit/sessions/:sessionId/editor-config',
    requireSameOrigin,
    requireSession,
    asyncRoute(async (req, res) => {
      if (!editorEnabled) throw fail(503, 'ONLYOFFICE is not configured on this KAI installation.');
      const sessionId = req.params.sessionId;
      const response = await processorRequest(`/internal/sessions/${encodeURIComponent(sessionId)}`, {
        ownerId: req.accountSession.id
      });
      const session = await response.json();
      const editorKey = `${sessionId}-${session.revision}`.slice(0, 128);
      await processorRequest(`/internal/sessions/${encodeURIComponent(sessionId)}/editor-key`, {
        ownerId: req.accountSession.id,
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ key: editorKey })
      });
      const fileToken = await signServiceToken({ purpose: 'docx', sid: sessionId, owner: req.accountSession.id }, '30m');
      const callbackToken = await signServiceToken({ purpose: 'callback', sid: sessionId, owner: req.accountSession.id }, '30m');
      const callbackUrl = new URL(`/api/document-edit/sessions/${sessionId}/callback`, apiInternalUrl);
      callbackUrl.searchParams.set('token', callbackToken);
      const config = {
        documentType: 'word',
        document: {
          fileType: 'docx',
          key: editorKey,
          title: 'Edited PDF.docx',
          url: `${apiInternalUrl}/api/document-edit/engine/${sessionId}/docx?token=${encodeURIComponent(fileToken)}`,
          permissions: { edit: true, download: false, print: false }
        },
        editorConfig: {
          mode: 'edit',
          callbackUrl: callbackUrl.href,
          user: { id: String(req.accountSession.id), name: req.accountSession.name || 'KAI Studio user' },
          customization: { forcesave: true, compactHeader: false, hideRightMenu: false }
        }
      };
      config.token = await signServiceToken(config, '30m');
      res.set('Cache-Control', 'no-store').json({
        apiUrl: `${editorPublicUrl}/web-apps/apps/api/documents/api.js`,
        config,
        revision: session.revision,
        analysis: session.analysis
      });
    }));

  app.get('/api/document-edit/engine/:sessionId/docx',
    asyncRoute(async (req, res) => {
      const claims = await verifyServiceToken(req.query.token, 'docx', req.params.sessionId);
      const response = await processorRequest(
        `/internal/sessions/${encodeURIComponent(req.params.sessionId)}/docx`,
        { ownerId: claims.owner }
      );
      res.set('Cache-Control', 'no-store')
        .type(DOCX_MIME)
        .send(await readBoundedBody(response, MAX_FILE_BYTES));
    }));

  app.post('/api/document-edit/sessions/:sessionId/callback',
    asyncRoute(async (req, res) => {
      const sessionId = req.params.sessionId;
      const token = req.get('authorization')?.replace(/^Bearer\s+/i, '') || req.body?.token;
      const queryClaims = await verifyServiceToken(req.query.token, 'callback', sessionId);
      if (!editorSecret || !token) throw fail(401, 'Document callback authorization was not accepted.');
      let callbackPayload;
      try {
        callbackPayload = (await jwtVerify(token, editorSecret, { algorithms: ['HS256'] })).payload;
      } catch {
        throw fail(401, 'Document callback authorization was not accepted.');
      }
      if (String(callbackPayload.status) !== String(req.body?.status)
        || (callbackPayload.url && callbackPayload.url !== req.body?.url)) {
        throw fail(401, 'Document callback authorization did not match its payload.');
      }
      const status = Number(req.body?.status);
      if (![2, 6].includes(status)) return res.json({ error: 0 });
      if (typeof req.body?.url !== 'string') throw fail(400, 'Document callback did not include a saved file.');
      const fileUrl = new URL(req.body.url);
      if (fileUrl.origin !== editorInternalUrl || fileUrl.username || fileUrl.password) {
        throw fail(400, 'Document callback URL was not accepted.');
      }
      let fileResponse;
      try {
        fileResponse = await fetchImpl(fileUrl, {
          signal: AbortSignal.timeout(120_000),
          redirect: 'error'
        });
      } catch {
        throw fail(503, 'Could not retrieve the saved document from ONLYOFFICE.');
      }
      if (!fileResponse.ok) throw fail(503, 'ONLYOFFICE could not provide the saved document.');
      const bytes = await readBoundedBody(fileResponse, MAX_FILE_BYTES);
      await processorRequest(`/internal/sessions/${encodeURIComponent(sessionId)}/docx`, {
        ownerId: queryClaims.owner,
        method: 'PUT',
        headers: { 'Content-Type': DOCX_MIME },
        body: bytes
      });
      res.json({ error: 0 });
    }));

  app.post('/api/document-edit/sessions/:sessionId/export',
    requireSameOrigin,
    requireSession,
    requireCsrf,
    asyncRoute(async (req, res) => {
      if (!editorEnabled) throw fail(503, 'ONLYOFFICE is not configured on this KAI installation.');
      const { format, filename, targetBytes } = req.body ?? {};
      if (!['pdf', 'docx'].includes(format)) throw fail(400, 'Choose PDF or DOCX export.');
      if (targetBytes !== undefined
        && (!Number.isSafeInteger(targetBytes) || targetBytes < 0 || targetBytes > MAX_FILE_BYTES)) {
        throw fail(400, 'Target PDF size must be between 0 and 100 MiB.');
      }
      const sessionId = req.params.sessionId;
      let sessionResponse = await processorRequest(`/internal/sessions/${encodeURIComponent(sessionId)}`, {
        ownerId: req.accountSession.id
      });
      let session = await sessionResponse.json();
      const { editorKey } = req.body ?? {};
      if (typeof editorKey !== 'string' || !editorKey.startsWith(`${sessionId}-`) || editorKey.length > 128) {
        throw fail(400, 'The active editor document key is invalid. Reload the editor and retry.');
      }
      const activeKeyResponse = await processorRequest(
        `/internal/sessions/${encodeURIComponent(sessionId)}/editor-key`,
        { ownerId: req.accountSession.id }
      );
      if ((await activeKeyResponse.json()).key !== editorKey) {
        throw fail(409, 'This editor session has changed. Reload the document before exporting.');
      }
      const documentKey = editorKey;
      const forceSaveCommand = { c: 'forcesave', key: documentKey };
      const forceSaveToken = await signServiceToken(forceSaveCommand, '2m');
      let forceSaveResponse;
      try {
        forceSaveResponse = await fetchImpl(`${editorInternalUrl}/command`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ ...forceSaveCommand, token: forceSaveToken }),
          signal: AbortSignal.timeout(10_000),
          redirect: 'error'
        });
      } catch {
        throw fail(503, 'ONLYOFFICE could not save the latest document revision.');
      }
      const forceSaveResult = await forceSaveResponse.json().catch(() => ({}));
      if (!forceSaveResponse.ok || forceSaveResult.error) {
        throw fail(409, 'ONLYOFFICE did not confirm the latest document revision. Save the document and retry.');
      }
      const previousRevision = session.revision;
      const saveDeadline = Date.now() + 15_000;
      while (Date.now() < saveDeadline) {
        await new Promise((resolve) => setTimeout(resolve, 300));
        sessionResponse = await processorRequest(`/internal/sessions/${encodeURIComponent(sessionId)}`, {
          ownerId: req.accountSession.id
        });
        session = await sessionResponse.json();
        if (session.revision > previousRevision) break;
      }
      if (session.revision <= previousRevision) {
        throw fail(409, 'The latest editor changes were not saved yet. Wait for save to finish and retry.');
      }
      let output;
      let contentType;
      if (format === 'docx') {
        const docxResponse = await processorRequest(
          `/internal/sessions/${encodeURIComponent(sessionId)}/docx`,
          { ownerId: req.accountSession.id }
        );
        output = await readBoundedBody(docxResponse, MAX_FILE_BYTES);
        contentType = DOCX_MIME;
      } else {
        const fileToken = await signServiceToken({ purpose: 'docx', sid: sessionId, owner: req.accountSession.id }, '30m');
        const conversion = {
          async: false,
          filetype: 'docx',
          key: `${sessionId}-${session.revision}`.slice(0, 128),
          outputtype: 'pdf',
          title: safeFilename(filename, 'docx'),
          url: `${apiInternalUrl}/api/document-edit/engine/${sessionId}/docx?token=${encodeURIComponent(fileToken)}`
        };
        const conversionToken = await signServiceToken(conversion, '10m');
        let conversionResponse;
        try {
          conversionResponse = await fetchImpl(`${editorInternalUrl}/converter`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${conversionToken}` },
            body: JSON.stringify({ ...conversion, token: conversionToken }),
            signal: AbortSignal.timeout(300_000),
            redirect: 'error'
          });
        } catch {
          throw fail(503, 'ONLYOFFICE PDF conversion is unavailable.');
        }
        const result = await conversionResponse.json().catch(() => ({}));
        if (!conversionResponse.ok || result.error || typeof result.fileUrl !== 'string') {
          throw fail(503, 'ONLYOFFICE could not export the latest DOCX to PDF.');
        }
        const convertedUrl = new URL(result.fileUrl);
        if (convertedUrl.origin !== editorInternalUrl || convertedUrl.username || convertedUrl.password) {
          throw fail(503, 'ONLYOFFICE returned an unexpected PDF download URL.');
        }
        const convertedResponse = await fetchImpl(convertedUrl, {
          signal: AbortSignal.timeout(300_000),
          redirect: 'error'
        });
        if (!convertedResponse.ok) throw fail(503, 'Could not retrieve the converted PDF.');
        const convertedBytes = await readBoundedBody(convertedResponse, MAX_FILE_BYTES);
        const optimizedResponse = await processorRequest('/internal/optimize', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/pdf',
            ...(Number.isSafeInteger(targetBytes) && targetBytes > 0
              ? { 'X-Kai-Target-Bytes': String(targetBytes) }
              : {})
          },
          body: convertedBytes
        });
        output = await readBoundedBody(optimizedResponse, MAX_FILE_BYTES);
        contentType = 'application/pdf';
        res.set('X-KAI-Original-Bytes', optimizedResponse.headers.get('x-kai-original-bytes') || String(convertedBytes.length));
        res.set('X-KAI-Optimized-Bytes', String(output.length));
        res.set('X-KAI-Target-Met', Number.isSafeInteger(targetBytes) && targetBytes > 0
          ? String(output.length <= targetBytes)
          : 'not-requested');
        res.set('X-KAI-Quality-Policy', 'lossless-only');
      }
      res.set('Content-Type', contentType)
        .set('Content-Length', String(output.length))
        .set('Content-Disposition', `attachment; filename="${safeFilename(filename, format)}"`)
        .set('X-KAI-Document-Revision', String(session.revision))
        .set('Cache-Control', 'no-store')
        .send(output);
    }));
}
