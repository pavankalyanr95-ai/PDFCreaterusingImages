import "dotenv/config";

import { createHash, randomBytes, randomUUID, timingSafeEqual } from "node:crypto";
import { mkdirSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Database from "better-sqlite3";
import express from "express";
import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose";

const root = path.dirname(fileURLToPath(import.meta.url));
const app = express();
const configuredOrigin = new URL(process.env.APP_ORIGIN || "http://localhost:8000");
if (configuredOrigin.pathname !== "/" || configuredOrigin.search || configuredOrigin.hash
  || configuredOrigin.username || configuredOrigin.password) {
  throw new Error("APP_ORIGIN must be the public origin only, without a path or credentials.");
}
const appOrigin = configuredOrigin.origin;
const isProduction = process.env.NODE_ENV === "production";
if (isProduction && configuredOrigin.protocol !== "https:") {
  throw new Error("APP_ORIGIN must use HTTPS in production.");
}
const port = Number(process.env.PORT || 8000);
const sessionCookie = isProduction ? "__Host-kai_session" : "kai_session";
const sessionLifetimeMs = 7 * 24 * 60 * 60 * 1000;
const oauthStateLifetimeMs = 10 * 60 * 1000;
const maxSignatureBytes = 1_000_000;

const providers = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID?.trim(),
    clientSecret: process.env.GOOGLE_CLIENT_SECRET,
    authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenEndpoint: "https://oauth2.googleapis.com/token",
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    jwks: createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
  },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID?.trim(),
    teamId: process.env.APPLE_TEAM_ID?.trim(),
    keyId: process.env.APPLE_KEY_ID?.trim(),
    privateKey: process.env.APPLE_PRIVATE_KEY?.replace(/\\n/g, "\n"),
    authorizationEndpoint: "https://appleid.apple.com/auth/authorize",
    tokenEndpoint: "https://appleid.apple.com/auth/token",
    issuer: "https://appleid.apple.com",
    jwks: createRemoteJWKSet(new URL("https://appleid.apple.com/auth/keys"))
  }
};

function providerIsConfigured(provider) {
  return provider === "google"
    ? Boolean(providers.google.clientId && providers.google.clientSecret)
    : Boolean(providers.apple.clientId && providers.apple.teamId
      && providers.apple.keyId && providers.apple.privateKey);
}

const configuredProviders = Object.keys(providers).filter(providerIsConfigured);
const databasePath = process.env.DB_PATH || path.join(root, "data", "kai-signatures.sqlite");
if (databasePath !== ":memory:") mkdirSync(path.dirname(path.resolve(databasePath)), { recursive: true });
const database = new Database(databasePath);
database.pragma("journal_mode = WAL");
database.pragma("foreign_keys = ON");
database.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    subject TEXT NOT NULL,
    name TEXT NOT NULL,
    email TEXT,
    created_at INTEGER NOT NULL,
    UNIQUE(provider, subject)
  );
  CREATE TABLE IF NOT EXISTS sessions (
    token_hash TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    csrf_token TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS oauth_states (
    state TEXT PRIMARY KEY,
    provider TEXT NOT NULL,
    nonce TEXT NOT NULL,
    code_verifier TEXT NOT NULL,
    return_to TEXT NOT NULL,
    expires_at INTEGER NOT NULL
  );
  CREATE TABLE IF NOT EXISTS signatures (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    data_url TEXT NOT NULL,
    created_at INTEGER NOT NULL
  );
  CREATE INDEX IF NOT EXISTS sessions_expiry ON sessions(expires_at);
  CREATE INDEX IF NOT EXISTS oauth_states_expiry ON oauth_states(expires_at);
  CREATE INDEX IF NOT EXISTS signatures_owner ON signatures(user_id, created_at);
`);

app.disable("x-powered-by");
app.set("trust proxy", process.env.TRUST_PROXY === "true" ? 1 : false);
app.use((request, response, next) => {
  response.set({
    "X-Content-Type-Options": "nosniff",
    "X-Frame-Options": "DENY",
    "Referrer-Policy": "strict-origin-when-cross-origin",
    "Permissions-Policy": "camera=(self), microphone=(self), geolocation=()"
  });
  next();
});
app.use("/api", express.json({ limit: "2mb", strict: true }));

function hash(value) {
  return createHash("sha256").update(value).digest("hex");
}

function randomToken() {
  return randomBytes(32).toString("base64url");
}

function parseCookies(header = "") {
  const cookies = new Map();
  for (const part of header.split(";")) {
    const separator = part.indexOf("=");
    if (separator < 0) continue;
    const name = part.slice(0, separator).trim();
    const value = part.slice(separator + 1).trim();
    try {
      cookies.set(name, decodeURIComponent(value));
    } catch {
      continue;
    }
  }
  return cookies;
}

function sessionFromRequest(request) {
  const token = parseCookies(request.headers.cookie).get(sessionCookie);
  if (!token || !/^[A-Za-z0-9_-]{43}$/.test(token)) return undefined;
  return database.prepare(`
    SELECT sessions.token_hash, sessions.csrf_token, sessions.expires_at,
      users.id, users.name, users.email
    FROM sessions JOIN users ON users.id = sessions.user_id
    WHERE sessions.token_hash = ? AND sessions.expires_at > ?
  `).get(hash(token), Date.now());
}

function setSessionCookie(response, token) {
  response.cookie(sessionCookie, token, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: sessionLifetimeMs
  });
}

function clearSessionCookie(response) {
  response.clearCookie(sessionCookie, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/"
  });
}

function oauthCookie(providerName) {
  return isProduction ? `__Host-kai_oauth_${providerName}` : `kai_oauth_${providerName}`;
}

function setOAuthStateCookie(response, providerName, state) {
  response.cookie(oauthCookie(providerName), state, {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/",
    maxAge: oauthStateLifetimeMs
  });
}

function clearOAuthStateCookie(response, providerName) {
  response.clearCookie(oauthCookie(providerName), {
    httpOnly: true,
    secure: isProduction,
    sameSite: "lax",
    path: "/"
  });
}

function requireSameOrigin(request, response, next) {
  const origin = request.get("origin");
  if (!origin || origin !== appOrigin || request.get("sec-fetch-site") === "cross-site") {
    response.status(403).json({ message: "Request origin was not accepted." });
    return;
  }
  next();
}

function requireSession(request, response, next) {
  try {
    request.accountSession = sessionFromRequest(request);
  } catch (error) {
    next(error);
    return;
  }
  if (!request.accountSession) {
    response.status(401).json({ message: "Sign in to access saved signatures." });
    return;
  }
  next();
}

function requireCsrf(request, response, next) {
  const supplied = request.get("x-csrf-token") || "";
  const expected = request.accountSession?.csrf_token || "";
  const suppliedBytes = Buffer.from(supplied);
  const expectedBytes = Buffer.from(expected);
  if (!expected || suppliedBytes.length !== expectedBytes.length
    || !timingSafeEqual(suppliedBytes, expectedBytes)) {
    response.status(403).json({ message: "Request verification failed. Refresh your session and try again." });
    return;
  }
  next();
}

const rateBuckets = new Map();
function rateLimit({ windowMs, max }) {
  return (request, response, next) => {
    const now = Date.now();
    const key = `${request.ip}:${request.path}`;
    let bucket = rateBuckets.get(key);
    if (!bucket || bucket.until <= now) {
      bucket = { count: 0, until: now + windowMs };
      rateBuckets.set(key, bucket);
    }
    bucket.count += 1;
    if (rateBuckets.size > 5000) {
      for (const [bucketKey, value] of rateBuckets) {
        if (value.until <= now) rateBuckets.delete(bucketKey);
      }
    }
    if (bucket.count > max) {
      response.set("Retry-After", String(Math.ceil((bucket.until - now) / 1000)));
      response.status(429).json({ message: "Too many requests. Try again shortly." });
      return;
    }
    next();
  };
}

function asyncRoute(handler) {
  return (request, response, next) => {
    Promise.resolve(handler(request, response, next)).catch(next);
  };
}

function getProvider(providerName) {
  if (!Object.hasOwn(providers, providerName) || !providerIsConfigured(providerName)) {
    const error = new Error("This sign-in provider is not configured on the server.");
    error.status = 503;
    throw error;
  }
  return providers[providerName];
}

function callbackUrl(providerName) {
  return `${appOrigin}/api/auth/${providerName}/callback`;
}

function safeReturnPath(value) {
  if (typeof value !== "string" || !value.startsWith("/")
    || value.length > 2048 || value.startsWith("//")
    || value.includes("\\") || /[\u0000-\u001f]/.test(value)) {
    return "/";
  }
  const parsed = new URL(value, appOrigin);
  return parsed.origin === appOrigin ? `${parsed.pathname}${parsed.search}${parsed.hash}` : "/";
}

async function appleClientSecret(provider) {
  const key = await importPKCS8(provider.privateKey, "ES256");
  return new SignJWT({})
    .setProtectedHeader({ alg: "ES256", kid: provider.keyId })
    .setIssuer(provider.teamId)
    .setSubject(provider.clientId)
    .setAudience("https://appleid.apple.com")
    .setIssuedAt()
    .setExpirationTime("5m")
    .sign(key);
}

async function exchangeAuthorizationCode(providerName, provider, code, flow) {
  const form = new URLSearchParams({
    grant_type: "authorization_code",
    code,
    client_id: provider.clientId,
    redirect_uri: callbackUrl(providerName)
  });
  if (flow.code_verifier) form.set("code_verifier", flow.code_verifier);
  if (providerName === "apple") {
    form.set("client_secret", await appleClientSecret(provider));
  } else {
    form.set("client_secret", provider.clientSecret);
  }

  const response = await fetch(provider.tokenEndpoint, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Accept: "application/json" },
    body: form,
    signal: AbortSignal.timeout(10_000)
  });
  if (!response.ok) {
    throw new Error(`The ${providerName} token exchange was rejected.`);
  }
  const result = await response.json();
  if (typeof result.id_token !== "string") {
    throw new Error(`The ${providerName} response did not contain an identity token.`);
  }
  const { payload } = await jwtVerify(result.id_token, provider.jwks, {
    issuer: provider.issuer,
    audience: provider.clientId,
    clockTolerance: 5
  });
  if (typeof payload.sub !== "string" || !payload.sub
    || payload.nonce !== flow.nonce
    || typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
    throw new Error(`The ${providerName} identity token was invalid.`);
  }
  const email = typeof payload.email === "string" ? payload.email.slice(0, 320) : null;
  const name = typeof payload.name === "string" && payload.name.trim()
    ? payload.name.trim().slice(0, 120)
    : email || `${providerName} account`;
  return { subject: payload.sub, email, name };
}

function createAccountSession(userId, response, oldTokenHash) {
  const token = randomToken();
  const csrfToken = randomToken();
  const expiresAt = Date.now() + sessionLifetimeMs;
  const transaction = database.transaction(() => {
    if (oldTokenHash) database.prepare("DELETE FROM sessions WHERE token_hash = ?").run(oldTokenHash);
    database.prepare(`
      INSERT INTO sessions (token_hash, user_id, csrf_token, expires_at) VALUES (?, ?, ?, ?)
    `).run(hash(token), userId, csrfToken, expiresAt);
  });
  transaction();
  setSessionCookie(response, token);
}

app.get("/signature-config.js", (_request, response) => {
  response.set({
    "Cache-Control": "no-store",
    "Content-Type": "application/javascript; charset=utf-8"
  });
  response.send(`window.KAI_SIGNATURE_CONFIG = ${JSON.stringify({
    enabled: configuredProviders.length > 0,
    providers: configuredProviders,
    apiBaseUrl: "/api"
  })};`);
});

app.get("/api/health", (_request, response) => {
  response.set("Cache-Control", "no-store").json({ ok: true });
});

app.get("/api/auth/session", (request, response, next) => {
  try {
    const session = sessionFromRequest(request);
    if (!session) {
      response.status(401).json({ message: "You are signed out." });
      return;
    }
    response.set("Cache-Control", "no-store").json({
      user: { id: session.id, name: session.name, email: session.email },
      csrfToken: session.csrf_token
    });
  } catch (error) {
    next(error);
  }
});

app.get("/api/auth/:provider", rateLimit({ windowMs: 60_000, max: 10 }), asyncRoute(async (request, response) => {
  const { provider: providerName } = request.params;
  const provider = getProvider(providerName);
  const state = randomToken();
  const nonce = randomToken();
  const codeVerifier = providerName === "google" ? randomToken() : "";
  const returnTo = safeReturnPath(request.query.return_to);
  const expiresAt = Date.now() + oauthStateLifetimeMs;
  database.prepare("DELETE FROM oauth_states WHERE expires_at <= ?").run(Date.now());
  database.prepare(`
    INSERT INTO oauth_states (state, provider, nonce, code_verifier, return_to, expires_at)
    VALUES (?, ?, ?, ?, ?, ?)
  `).run(state, providerName, nonce, codeVerifier, returnTo, expiresAt);
  setOAuthStateCookie(response, providerName, state);

  const authorization = new URL(provider.authorizationEndpoint);
  const parameters = {
    client_id: provider.clientId,
    redirect_uri: callbackUrl(providerName),
    response_type: "code",
    scope: providerName === "apple" ? "openid email name" : "openid email profile",
    state,
    nonce,
    ...(providerName === "apple" ? { response_mode: "query" } : {})
  };
  if (codeVerifier) {
    parameters.code_challenge = createHash("sha256").update(codeVerifier).digest("base64url");
    parameters.code_challenge_method = "S256";
  }
  authorization.search = new URLSearchParams(parameters).toString();
  response.redirect(302, authorization.toString());
}));

app.get("/api/auth/:provider/callback", rateLimit({ windowMs: 60_000, max: 20 }), asyncRoute(async (request, response) => {
  const { provider: providerName } = request.params;
  const provider = getProvider(providerName);
  const state = typeof request.query.state === "string" ? request.query.state : "";
  const browserState = parseCookies(request.headers.cookie).get(oauthCookie(providerName));
  const flow = state
    ? database.prepare("SELECT * FROM oauth_states WHERE state = ?").get(state)
    : undefined;
  if (flow) database.prepare("DELETE FROM oauth_states WHERE state = ?").run(state);
  clearOAuthStateCookie(response, providerName);
  const errorDestination = new URL(flow?.return_to || "/", appOrigin);
  errorDestination.searchParams.set("signature_auth", "error");
  if (!flow || flow.provider !== providerName || flow.expires_at <= Date.now()
    || browserState !== state || request.query.error || typeof request.query.code !== "string") {
    response.redirect(303, errorDestination.toString());
    return;
  }

  let identity;
  try {
    identity = await exchangeAuthorizationCode(providerName, provider, request.query.code, flow);
  } catch (error) {
    console.error(`${providerName} sign-in failed:`, error.message);
    response.redirect(303, errorDestination.toString());
    return;
  }
  const oldToken = parseCookies(request.headers.cookie).get(sessionCookie);
  const oldTokenHash = oldToken && /^[A-Za-z0-9_-]{43}$/.test(oldToken) ? hash(oldToken) : undefined;
  const now = Date.now();
  database.prepare(`
    INSERT INTO users (id, provider, subject, name, email, created_at)
    VALUES (?, ?, ?, ?, ?, ?)
    ON CONFLICT(provider, subject) DO UPDATE SET name = excluded.name, email = excluded.email
  `).run(randomUUID(), providerName, identity.subject, identity.name, identity.email, now);
  const user = database.prepare("SELECT id FROM users WHERE provider = ? AND subject = ?")
    .get(providerName, identity.subject);
  createAccountSession(user.id, response, oldTokenHash);

  const destination = new URL(flow.return_to, appOrigin);
  destination.searchParams.set("signature_auth", "connected");
  response.redirect(303, destination.toString());
}));

app.post(
  "/api/auth/logout",
  requireSameOrigin,
  requireSession,
  requireCsrf,
  (request, response, next) => {
    try {
      database.prepare("DELETE FROM sessions WHERE token_hash = ?")
        .run(request.accountSession.token_hash);
      clearSessionCookie(response);
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

app.get("/api/signatures", requireSession, (request, response, next) => {
  try {
    const signatures = database.prepare(`
      SELECT id, name, data_url AS dataUrl FROM signatures
      WHERE user_id = ? ORDER BY created_at DESC LIMIT 200
    `).all(request.accountSession.id);
    response.set("Cache-Control", "no-store").json({ signatures });
  } catch (error) {
    next(error);
  }
});

app.post(
  "/api/signatures",
  requireSameOrigin,
  requireSession,
  requireCsrf,
  rateLimit({ windowMs: 60_000, max: 20 }),
  (request, response, next) => {
    try {
      const name = typeof request.body?.name === "string" ? request.body.name.trim() : "";
      const dataUrl = typeof request.body?.dataUrl === "string" ? request.body.dataUrl : "";
      if (!name || Array.from(name).length > 60 || /[\u0000-\u001f]/.test(name)) {
        response.status(400).json({ message: "Enter a signature name of 1–60 characters." });
        return;
      }
      const match = /^data:image\/png;base64,([A-Za-z0-9+/]+={0,2})$/.exec(dataUrl);
      if (!match) {
        response.status(400).json({ message: "Only PNG signature images are accepted." });
        return;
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
        response.status(400).json({ message: "Signature PNG is invalid or exceeds the supported size." });
        return;
      }

      const id = randomUUID();
      const signatureCount = database.prepare("SELECT COUNT(*) AS count FROM signatures WHERE user_id = ?")
        .get(request.accountSession.id).count;
      if (signatureCount >= 100) {
        response.status(413).json({ message: "A maximum of 100 saved signatures is allowed per account." });
        return;
      }
      database.prepare(`
        INSERT INTO signatures (id, user_id, name, data_url, created_at) VALUES (?, ?, ?, ?, ?)
      `).run(id, request.accountSession.id, name, dataUrl, Date.now());
      response.status(201).json({ id });
    } catch (error) {
      next(error);
    }
  }
);

app.delete(
  "/api/signatures/:id",
  requireSameOrigin,
  requireSession,
  requireCsrf,
  (request, response, next) => {
    try {
      if (!/^[0-9a-f-]{36}$/i.test(request.params.id)) {
        response.status(404).json({ message: "Saved signature was not found." });
        return;
      }
      const deleted = database.prepare("DELETE FROM signatures WHERE id = ? AND user_id = ?")
        .run(request.params.id, request.accountSession.id);
      if (deleted.changes === 0) {
        response.status(404).json({ message: "Saved signature was not found." });
        return;
      }
      response.status(204).end();
    } catch (error) {
      next(error);
    }
  }
);

app.use("/api", (_request, response) => {
  response.status(404).json({ message: "API route was not found." });
});

app.use((request, response, next) => {
  const blockedBackendFiles = new Set([
    "/server.mjs", "/package.json", "/package-lock.json", "/.env.example"
  ]);
  if (blockedBackendFiles.has(request.path) || request.path.startsWith("/data/")
    || request.path.startsWith("/node_modules/")
    || /\.(?:sqlite(?:3)?(?:-(?:wal|shm))?|db(?:-(?:wal|shm))?|pem|p8)$/i.test(request.path)) {
    response.status(404).end();
    return;
  }
  next();
});
app.use(express.static(root, {
  dotfiles: "deny",
  index: "index.html",
  extensions: false
}));
app.use((_request, response) => response.status(404).send("Not found"));
app.use((error, _request, response, _next) => {
  if (response.headersSent) return;
  const status = Number.isInteger(error.status) && error.status >= 400 && error.status < 600
    ? error.status
    : error.type === "entity.too.large" ? 413
      : error.type === "entity.parse.failed" ? 400 : 500;
  if (status >= 500) console.error("KAI API request failed:", error.message);
  response.status(status).json({
    message: status >= 500 ? "The signature service could not complete the request." : error.message
  });
});

const cleanupTimer = setInterval(() => {
  const now = Date.now();
  database.prepare("DELETE FROM sessions WHERE expires_at <= ?").run(now);
  database.prepare("DELETE FROM oauth_states WHERE expires_at <= ?").run(now);
}, 60 * 60 * 1000);
cleanupTimer.unref();

const server = app.listen(port, "0.0.0.0", () => {
  console.log(`KAI Studio listening on port ${port}; signature providers configured: ${configuredProviders.join(", ") || "none"}.`);
});

function shutdown() {
  clearInterval(cleanupTimer);
  server.close(() => {
    database.close();
    process.exit(0);
  });
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
