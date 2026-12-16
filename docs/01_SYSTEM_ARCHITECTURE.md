# 01 — System architecture

## System context

```mermaid
flowchart LR
  Browser[Browser: local tools and KAI workspace]
  API[Express API and static allowlist]
  Proxy[Nginx reverse proxy]
  PG[(PostgreSQL 17: kai_studio)]
  Worker[Node queue worker]
  Converter[Python / Pillow / Poppler / Tesseract]
  AI[Private Python AI service or Cloudflare Workers AI]
  Models[Hugging Face model registry]
  SMTP[Operator SMTP]
  Google[Google OIDC]
  Tunnel[Optional cloudflared named tunnel]
  Browser -->|same-origin HTTP(S)| Proxy
  Proxy --> API
  API <--> PG
  Worker <--> PG
  Worker --> Converter
  API -->|self-hosted text after user consent| AI
  Browser -->|same-origin Cloudflare Function after user consent| AI
  AI -->|pinned model files on first use| Models
  API -->|authorization code + token exchange| Google
  API --> SMTP
  Tunnel --> Proxy
```

In Compose, Nginx is the host-facing service; its published port binds to `127.0.0.1` by default. `cloudflared` connects to Nginx's internal port 8081. The `data` network is internal and contains PostgreSQL, API, worker, migration, backup and AI services. The AI service also has a private outbound network for first-use model downloads; it has no published host port. The worker, database and backup service have no host-published ports.

## Frontend architecture

```mermaid
flowchart TD
  Index[index.html] --> React[React page routing and tool launcher]
  React -->|tool selection| App[app.js tool controllers]
  Index --> Fonts[font-manager.js + font-manager-core.mjs]
  Fonts -->|locally cached fonts| IDB[(Browser IndexedDB)]
  Fonts -->|family/subset requests; no document text| GoogleFonts[Google Fonts]
  App --> Pdf[pdf-tools.js and pdf-word-editor.js]
  Pdf -->|reconstruct and edit DOCX| DocEdit[Express / FastAPI / ONLYOFFICE]
  Pdf -->|source and final PDF preview| PDFjs[PDF.js]
  App --> Word[text-converter.js and text-to-word.js]
  Index --> Resume[resume-builder.js + resume-builder-core.mjs]
  Index -->|PDF text only after explicit consent| API
  Fonts -->|selected faces| Pdf
  Fonts -->|family and formatting| Word
  App --> OCR[ocr.js / Tesseract.js CDN]
  App --> Speech[speech-transcriber.js, audio-transcript.js, text-dictation.js]
  Index --> Signature[signature-account.js]
  Index --> Theme[theme.js]
  Index --> PWA[pwa.js -> service-worker.js]
  Studio[studio.html] --> React
  React -->|workspace selection| StudioJS[studio.js]
  StudioJS -->|same-origin /api| API
```

Vite bundles the React navigation and tool cards into `react-shell.js`. A tool URL selects its editor or PDF utility inside `index.html`. Workspace URLs select account views inside `studio.html`, where the current session and role determine access. Browser Back and Forward restore the selected view. The document-processing modules manage editor state and file contents in browser memory.

Browser-selected files remain local unless the user chooses an account upload or explicitly consents to send extracted text to the configured AI service. The public Cloudflare deployment uses the Workers AI binding; self-hosted deployments can use the private Python service for PDF summary/translation. Resume fields stay in browser memory; its AI tools send only non-contact sections after consent. The resume builder exports DOCX or a browser print-to-PDF preview. Frontend conversion dependencies such as PDF.js, Mammoth, docx, JSZip, Tesseract.js, Tesseract core and English trained data are loaded from configured CDN URLs in source.

The reusable font manager provides all 1,961 families in its bundled Google Fonts metadata snapshot, local system-family choices, on-demand Google Fonts, and custom font files in IndexedDB. Word and PDF imports are inspected locally for exact Google family matches and their font faces are loaded on demand for conversion previews. Google CSS/font requests contain the family, weight, style and required font subsets; document text is inspected locally and is not sent to Google. Fontkit and pdf-lib load on demand for supported PDF embedding. DOCX exports reference Google family names instead of embedding newly downloaded font files.

## Backend and API

`server.mjs` creates an Express app; it exposes health, session/logout, email auth, OAuth, signatures, profiles, admin summary, AI and processing routes, then serves only an explicit allowlist of browser files. `backend/ai.mjs` validates same-origin AI requests, applies per-IP rate limits and forwards bounded text to the private Python service. `backend/ai_service.py` loads pinned CPU models lazily and keeps request text in memory only. `backend/security.mjs` supplies session, origin/CSRF, rate-limit and input-flow helpers. `backend/db.mjs` owns a `pg.Pool` and transaction/audit helpers. Email/OIDC/signature/job routes live in separate backend modules.

## Database architecture

```mermaid
erDiagram
  users ||--o{ oauth_accounts : owns
  users ||--o{ user_sessions : opens
  users ||--o{ email_verifications : verifies
  users ||--o{ user_files : stores
  users ||--o{ conversion_jobs : submits
  users ||--o{ signatures : saves
  users ||--o| subscriptions : has
  users ||--o| usage_statistics : tracks
  users ||--o{ audit_logs : generates
  user_files o|--o{ conversion_jobs : input_or_output
```

Migration files are ordered SQL scripts checked by SHA-256 in `schema_migrations`; the runner uses an advisory transaction lock and rejects changed applied files. `user_files.content` is PostgreSQL `bytea`. OAuth states and rate-limit buckets are also persisted in PostgreSQL. There is no Redis service.

## Authentication architecture

```mermaid
sequenceDiagram
  participant B as Browser
  participant A as API
  participant G as Google OIDC
  participant D as PostgreSQL
  B->>A: Start /api/auth/google
  A->>D: Store state, nonce, PKCE verifier
  A-->>B: Redirect to Google
  B->>G: Authenticate user
  G-->>B: Redirect with code/state
  B->>A: Callback
  A->>G: Exchange code; validate signed ID token
  A->>D: Map provider subject; create session
  A-->>B: HttpOnly session cookie
```

Email registration/reset issues six-digit codes whose HMAC digest is stored with expiry and attempt limit. Passwords are bcrypt-hashed. Database sessions store a hash of the random opaque cookie token; CSRF token is returned to the browser and required on state-changing authenticated requests.

## Conversion, OCR, file storage and progress

```mermaid
sequenceDiagram
  participant U as User/browser
  participant A as Express API
  participant D as PostgreSQL
  participant W as Worker
  participant C as Python converter
  U->>A: Upload PDF/image (explicit action)
  A->>A: Check filename, MIME, magic bytes and size
  A->>D: Store file bytes and usage; audit
  U->>A: Create conversion job
  A->>D: Enqueue job
  W->>D: Claim queued job (SKIP LOCKED), lease, attempt
  W->>D: Read owner-scoped input bytes
  W->>C: Run isolated converter process on scratch copy
  C-->>W: Progress lines and output file
  W->>D: Update job progress / store output / complete
  U->>A: Poll job and file list
  A-->>U: Owner-scoped status and download
```

Progress is persisted by the worker and fetched by workspace polling; it is not WebSocket/SSE push. Worker leases, heartbeats, retries and cancellation are database-backed. Scratch cleanup is local to the worker. Browser OCR is a separate local workflow.

## Cloudflare and deployment

```mermaid
flowchart LR
  Internet --> Cloudflare[Cloudflare edge / DNS / HTTPS]
  Cloudflare -->|Tunnel connection| CF[cloudflared container]
  CF -->|private Compose network :8081| Nginx[Nginx]
  Nginx --> API[Express API]
  API -->|private network| DB[(PostgreSQL)]
  Worker[Worker] -->|private network| DB
```

The optional `tunnel` Compose profile requires an operator-provided token file and a Cloudflare public hostname configured to target `http://proxy:8081`. The repository does not provision DNS, register a domain, create a tunnel, or start a public tunnel automatically.

## Startup, shutdown, errors and monitoring

Compose starts PostgreSQL, then migration one-shot service; API, worker and backup depend on migration success; Nginx depends on API health. Stop with `docker compose down` (retains named volumes). `down -v` deletes persistent database and archive volumes and must be treated as destructive. API has `/api/health`, logging to container output and an admin summary endpoint. There is no separate metrics stack, alerting, tracing, or centralized log service. Worker errors are generic to users; process output is operator-facing.

## Current versus proposed

Current: PostgreSQL queue, one or more worker containers, HTTP polling, Compose/Nginx, a bounded private Python AI service for self-hosted PDF AI, and Cloudflare Pages/Workers AI adapters for the public site. Cloudflare must enable the `AI` binding and deploy the Functions or Worker adapter; static-only assets return 404 for AI routes. Proposed only: Redis, real-time pushed progress, object storage, billing, metrics/alerting and automated production deployment. Do not treat proposals as configured infrastructure.
