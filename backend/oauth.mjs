import { createHash } from "node:crypto";
import express from "express";
import { createRemoteJWKSet, importPKCS8, jwtVerify, SignJWT } from "jose";
import { pool, secret, transaction, audit } from "./db.mjs";
import { origin, production, fail, asyncRoute, rateLimit, randomToken, safeReturnPath, cookieOptions, cookieName, readCookie, equalSecret, newSession, sendSession } from "./security.mjs";

const providers = {
  google: {
    clientId: process.env.GOOGLE_CLIENT_ID?.trim(),
    clientSecret: secret("GOOGLE_CLIENT_SECRET"),
    authorizationEndpoint: "https://accounts.google.com/o/oauth2/v2/auth",
    tokenEndpoint: "https://oauth2.googleapis.com/token",
    issuer: ["https://accounts.google.com", "accounts.google.com"],
    jwks: createRemoteJWKSet(new URL("https://www.googleapis.com/oauth2/v3/certs"))
  },
  apple: {
    clientId: process.env.APPLE_CLIENT_ID?.trim(),
    teamId: process.env.APPLE_TEAM_ID?.trim(),
    keyId: process.env.APPLE_KEY_ID?.trim(),
    privateKey: secret("APPLE_PRIVATE_KEY")?.replace(/\\n/g, "\n"),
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

export const configuredProviders = Object.keys(providers).filter(providerIsConfigured);

function callbackUrl(provider) { return origin + "/api/auth/" + provider + "/callback"; }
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
    algorithms: ["RS256"],
    clockTolerance: 5
  });
  if (typeof payload.sub !== "string" || !payload.sub
    || (payload.azp !== undefined && payload.azp !== provider.clientId)
    || (Array.isArray(payload.aud) && payload.aud.length > 1 && payload.azp !== provider.clientId)
    || payload.nonce !== flow.nonce
    || typeof payload.exp !== "number" || payload.exp * 1000 <= Date.now()) {
    throw new Error(`The ${providerName} identity token was invalid.`);
  }
  const email = typeof payload.email === "string" ? payload.email.slice(0, 320) : null;
  const name = typeof payload.name === "string" && payload.name.trim()
    ? payload.name.trim().slice(0, 120)
    : email || `${providerName} account`;
  return { subject: payload.sub, email, name: name.slice(0,120), verified: [true, "true"].includes(payload.email_verified) };
}

export function mountOAuth(app) {
  app.get('/api/auth/:provider', rateLimit('oauth:start',15), asyncRoute(async (req,res) => {
    const {provider} = req.params;
    if (!configuredProviders.includes(provider)) throw fail(503,'This sign-in provider is not configured.');
    const state = randomToken();
    const nonce = randomToken();
    const verifier = provider === 'google' ? randomToken() : '';
    await pool.query(`INSERT INTO oauth_states(state,provider,nonce,code_verifier,return_to,expires_at)
      VALUES($1,$2,$3,$4,$5,now()+interval '10 minutes')`, [state,provider,nonce,verifier,safeReturnPath(req.query.return_to)]);
    const applePost = provider === 'apple' && production;
    res.cookie(cookieName('oauth_' + provider),state,{
      ...cookieOptions, sameSite: applePost ? 'none' : 'lax', maxAge:600000
    });
    const url = new URL(providers[provider].authorizationEndpoint);
    url.search = new URLSearchParams({
      client_id:providers[provider].clientId, redirect_uri:callbackUrl(provider),state,nonce,response_type:'code',
      scope:provider === 'google' ? 'openid email profile' : 'openid email name',
      ...(provider === 'apple' ? {response_mode:applePost ? 'form_post' : 'query'} : {}),
      ...(verifier ? {code_challenge_method:'S256',code_challenge:createHash('sha256').update(verifier).digest('base64url')} : {})
    }).toString();
    res.redirect(302,url.toString());
  }));
  const callback = asyncRoute(async (req,res) => {
    const { provider } = req.params;
    if (!configuredProviders.includes(provider)) throw fail(503,'This sign-in provider is not configured.');
    const params = req.method === 'POST' ? req.body : req.query;
    if (req.method === 'POST' && provider !== 'apple') throw fail(405,'Invalid callback method.');
    const browserState = readCookie(req,'oauth_' + provider);
    const flow = equalSecret(params?.state,browserState) && (await pool.query(
      'DELETE FROM oauth_states WHERE state=$1 AND provider=$2 AND expires_at>now() RETURNING *',
      [browserState,provider])).rows[0];
    res.clearCookie(cookieName('oauth_' + provider),cookieOptions);
    const destination = new URL(flow?.return_to || '/',origin);
    destination.searchParams.set('signature_auth','error');
    if (!flow || params.error || typeof params.code !== 'string') return res.redirect(303,destination.toString());
    let identity;
    try { identity = await exchangeAuthorizationCode(provider,providers[provider],params.code,flow); }
    catch { return res.redirect(303,destination.toString()); }
    const session = await transaction(async client => {
      await client.query('SELECT pg_advisory_xact_lock(hashtextextended($1,0))',[provider + ':' + identity.subject]);
      let user = (await client.query(`SELECT u.* FROM users u JOIN oauth_accounts a ON a.user_id=u.id
        WHERE a.provider=$1 AND a.subject=$2 FOR UPDATE OF u`, [provider,identity.subject])).rows[0];
      if (!user) {
        user = (await client.query('INSERT INTO users(name,email,email_verified) VALUES ($1,$2,$3) RETURNING *',
          [identity.name,identity.email,identity.verified])).rows[0];
        await client.query('INSERT INTO oauth_accounts(user_id,provider,subject) VALUES($1,$2,$3)',[user.id,provider,identity.subject]);
        await client.query('INSERT INTO subscriptions(user_id) VALUES($1)', [user.id]);
        await audit(client,user.id,'oauth.registered');
      }
      return newSession(client,req,user);
    });
    sendSession(res,session);
    destination.searchParams.set('signature_auth','connected');
    res.redirect(303,destination.toString());
  });
  app.get('/api/auth/:provider/callback',rateLimit('oauth:callback',30),callback);
  app.post('/api/auth/:provider/callback',rateLimit('oauth:callback',30),express.urlencoded({extended:false,limit:'8kb'}),callback);
}
