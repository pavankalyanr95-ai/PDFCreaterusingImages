# 13 — Security and privacy

## Controls present in source

- **Authentication:** Email passwords use bcryptjs cost 12; email verification/reset OTP is six digits, HMAC-digested, expires in 10 minutes and caps attempts. Generic responses reduce account enumeration. Google/Apple OIDC validates state, nonce, issuer, audience, signature and (Google) PKCE. Provider passwords are never collected.
- **Sessions and authorization:** Random opaque session token in HttpOnly/SameSite=Lax cookie, Secure in production, token hash stored in DB, 7-day expiration. CSRF token required for state-changing session routes; origin checked against configured `APP_ORIGIN`. User records carry USER/ADMIN roles; admin endpoint is role checked. File/job queries are owner-scoped.
- **Rate-limiting:** PostgreSQL-backed hashed rate-limit buckets at auth/API/action routes.
- **Input/files:** JSON size limit 2 MiB; uploads limited to 16 MiB, filename normalization/path-control checks, MIME and magic-byte validation, allowed file types. Image/PDF page/pixel/output limits and worker timeout are configured.
- **Transport/deployment:** Production requires HTTPS origin and secure cookies. Compose keeps DB/worker private, Nginx binds to localhost by default; services drop Linux capabilities and use read-only filesystems where configured. Secrets use local files/Compose secrets, not `.env.example`.
- **Response hardening:** API/static errors avoid detailed user-visible stack traces; static serving has allowlist, dotfiles denied. Workspace/policy CSP includes `script-src 'self'`; security headers include no-sniff, frame deny, referrer and permissions policy.
- **Audit/privacy:** Key account/job/file actions create audit events. Account deletion cascades user data; audit deletion event can persist anonymized. Privacy and terms are in `policies.html`.
- **Cloudflare AI:** Same-origin AI requests require the matching browser `Origin`, bounded JSON text, supported operation/language codes, and an in-memory per-IP burst limit. AI calls use the configured Workers AI binding; selected PDF text and resume content are sent only after explicit consent. Resume requests omit the dedicated contact fields. Details copied into a submitted section are included. AI request text is not logged by application code. The in-memory limit is isolate-local best effort; configure Cloudflare edge rate limiting for a public deployment.

## Advertising and browser privacy

The Cloudflare static build applies first-party script policies on the workspace, policy and guide pages. The main tools retain access to their conversion libraries, workers and on-device models. The homepage and guide expose a publisher identifier for verification. Their inert AdSense snippets cause no advertising request. The advertising preference defaults to blocked and honors browser Global Privacy Control. It grants no consent to Google. AI consent is separate and required before resume or PDF text is sent to Cloudflare Workers AI. See the [AdSense release requirements](18_DEPLOYMENT_GUIDE.md#adsense-review-and-consent) before introducing ad serving.

The PDF summarizer and translator download Transformers.js from jsDelivr and model weights from Hugging Face when first run. PDF text is extracted and inferred on-device; the application does not send that text to either host. Model files may consume hundreds of megabytes in browser storage and remain subject to browser storage eviction. Users should avoid this optional feature on shared devices if retaining cached model files is undesirable.

## Important limitations / improvement areas

- CSP is not applied identically to every served page; browser libraries and OCR language data load from external CDN. Confirm CSP/SRI strategy without breaking dynamic imports/workers before tightening.
- No virus/malware scanning service is configured. File signature/size checks do not prove safety of complex PDFs/images. Treat conversions as hostile input and consider stronger OS sandboxing/isolation.
- Database bytes, backups, SMTP links, OIDC/network traffic and secrets are not documented as application-level encrypted at rest. Rely on host/disk protections and deployment TLS; consider encryption/key management for threat models that require it.
- Admin telemetry is aggregate only; `os.loadavg()`/memory values may describe the container/host differently. No alerts, metrics backend or audit-log viewing UI.
- API rate limits are persistent DB buckets; limits and cleanup capacity should be reviewed for high traffic.
- `TRUST_PROXY=true` assumes one trusted reverse proxy. Restrict network ingress and configure correctly; never trust arbitrary client forwarding headers.
- No explicit CORS middleware is present; same-origin API is the intended model. Do not expose permissive CORS.
- Third-party CDN libraries receive network requests and browser metadata; users should understand this privacy implication.
- Google Fonts requests contain a selected or automatically matched family/style and requested font subsets, not the document text. Custom font files remain in browser IndexedDB; their licenses and embedding rights are not verified.
- Dependency vulnerability scanning is not configured in the checked-in workflow. CI checks/tests/builds but does not deploy/scan.

## Secret hygiene

Use the secret initializer and paths outside the checkout; keep Google client secret, SMTP URL, tunnel token and DB passwords in protected secret storage. Do not paste credentials into docs, shell history, screenshots, public issue reports, environment examples or Git. `.env.example` contains placeholders only. Rotate compromised secrets and assess affected sessions/tokens; never publish them.

## File ownership and retention

The API constrains queries by authenticated user ID. Worker verifies the owning job/lease before output writes. `user_files` data resides in PostgreSQL and in backups until retention expiry; account deletion does not erase existing backup archives. Temporary conversion scratch is removed on completion and periodically after configured retention, subject to minimum timeout protection.
