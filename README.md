# KAI Studio

KAI Studio combines browser-local document tools with an optional self-hosted account workspace. Selected files are processed locally unless a user explicitly starts an account-backed conversion or consents to send extracted text to Cloudflare Workers AI.

The public browser app is hosted at [kalstudio.win](https://kalstudio.win/). The app currently displays the introductory test version `test.1.0.0.0` in its page footers. Its public pages use canonical URLs on that domain, and `sitemap.xml` lists the home, guide and policy pages. The account workspace is marked `noindex` and is intentionally excluded from the sitemap.

## Technical documentation

This repository's primary source navigation and architecture index is [`documents/PROJECT_INFRA.md`](documents/PROJECT_INFRA.md). Consult it first for feature IDs, source symbols, dependencies, routes and tests, then read the relevant source and the detailed technical docs under [`docs/`](docs/00_APPLICATION_OVERVIEW.md). Begin with the [master technical reference](docs/20_MASTER_TECHNICAL_DOCUMENTATION.md), then consult the [architecture](docs/01_SYSTEM_ARCHITECTURE.md), [feature inventory](docs/04_IMPLEMENTED_FEATURES.md), [setup](docs/05_INSTALLATION_SETUP.md), [runbook](docs/07_APPLICATION_RUNBOOK.md), [security guide](docs/13_SECURITY_AND_PRIVACY.md), and [backup/recovery guide](docs/16_BACKUP_AND_RECOVERY.md). [`AGENTS.md`](AGENTS.md) and [Copilot instructions](.github/copilot-instructions.md) define maintenance expectations.

The documentation distinguishes behavior verified from source/configuration from unverified local execution and proposed work. In the latest local setup check, Node.js 22.24 and `cloudflared` 2026.12.0 were available; Docker and PostgreSQL client tools were not installed.

## Features

- **Image and PDF tools:** create PDFs, image-preserving Word files, or editable English-OCR Word files from images and camera captures with local four-corner paper detection, perspective correction, and per-image crop previews; OCR approximates text indentation and spacing and requires review. Merge, split, reorder, rotate, extract, remove, resize, watermark, optimize, flatten, and edit PDFs.
- **Quality-first target size:** opt in to size requirements for generated downloads. Current shared optimization supports lossless DOCX ZIP recompression with byte-verified package entries; unsupported formats are retained unchanged and report when the target cannot be met. PDF and other formats are not universally optimized, expansion is unsupported, and DOCX visual layout is not independently rendered and compared.
- **Word and text tools:** edit DOCX previews with embedded-font support, convert Word documents to PDF or Word, convert PDFs to appearance-preserving or editable Word documents, extract PDF text, and create PDF/Word files from text. The Edit PDF workspace can reconstruct a PDF to DOCX for editing in self-hosted ONLYOFFICE; reconstruction fidelity is heuristic and requires review.
- **Font manager:** search a catalog of 1,961 Google font families plus system fonts, filter by style/language, see the source font when selecting PDF text, preview and format text, favorite/reuse families, cache Google font subsets locally, and upload licensed TTF/OTF/WOFF/WOFF2 files for supported PDF and Word workflows.
- **JSON comparison:** compare two local JSON documents, inspect highlighted line differences, and copy selected values between them entirely in the browser.
- **Resume builder:** create and switch among ten resume layouts without clearing entered data; import PDF, DOCX, TXT, JPG, PNG or WebP locally, review heuristic field mapping, customize accent/photo appearance, save drafts in this browser, and export PDF/Word. Scanned-PDF OCR, database-backed drafts, exact Word template parity and advanced crop/pagination tools are not included. The optional AI assistant excludes dedicated contact fields from requests.
- In **PDF utilities**, **AI summarizer** accepts either pasted text or selectable text from a local PDF; **Translate PDF** accepts a local PDF. Both send text after consent. Translation supports 38 languages, including Telugu.
- **OCR and voice:** browser OCR uses Tesseract.js with English data loaded on demand; local audio transcription and live dictation are available in supported browsers. Server-side jobs support PDF/image OCR in English.
- **Accounts and workspace:** Google OIDC and email/password registration with email OTP verification and password reset; private sessions, profile management, file library, saved signature library, conversion history, and account deletion. Apple sign-in remains optional.
- **Server conversions:** asynchronous PDF text extraction, OCR, image-to-PDF, and image-to-PNG jobs, with progress, cancellation, failure reporting, and bounded retries.
- **Appearance and offline use:** responsive layout, a centered main column capped at 960px with centered 160×600 left/right ad slots from 1440px viewport width, light/dark theme, and an offline service-worker cache. The PWA manifest and app-install metadata have been removed; generic browser shortcuts remain browser-controlled.

The workspace dashboard also reserves navigation for AI, Data, Developer, and Automation studios; those tiles are placeholders, not implemented services. Subscriptions are currently a basic per-user plan record and do not provide billing.

## Project index maintenance

After installing dependencies, run `npm run docs:update` to refresh generated source-code mappings in `documents/PROJECT_INFRA.md`, `documents/PROJECT_SOURCE_INDEX.md` and its feature-group indexes under `documents/source-index/`. Run `npm run docs:check` to verify the generated index is current; CI runs this check. Update manually maintained feature and architecture notes in the same change as application behavior. The index uses `@babel/parser` and Python's built-in AST; it excludes source bodies, secrets, generated files and dependency lockfile contents.

## Page URLs

| Destination | Path |
| --- | --- |
| Tool chooser | `/` |
| Browser tools | `/tools/images-to-pdf`, `/tools/word-to-pdf`, `/tools/pdf-to-word`, `/tools/edit-word`, `/tools/text`, `/tools/json-compare`, `/tools/resume` |
| PDF utilities | `/tools/pdf` lists the utilities. Each has a link such as `/tools/pdf/merge` or `/tools/pdf/edit`. |
| Account workspace | `/workspace` opens the workspace. Individual pages include `/workspace/files`, `/workspace/history` and `/workspace/conversions/ocr-text`. |
| Guide and policies | `/guide`, `/policies`, and section links such as `/policies#privacy` |

Bookmark or share a page URL to reopen that view. Refreshing a local tool opens it with a fresh editor. Existing bookmarks such as `/index.html#tab-pdf-tools` and `/studio.html#history` still work.

## Requirements

- Node.js **22.13 or later** for local development and the native install.
- Docker Engine/Desktop with the Docker Compose plugin for the containerized deployment.
- PostgreSQL 17 is included in Compose. Native deployment requires PostgreSQL 17 command-line tools.
- Server OCR needs Python 3, Pillow, Poppler (`pdfinfo`, `pdftotext`, `pdftoppm`), and Tesseract with English language data. These are included in the worker image.

## Run the on-device tools only

The document tools can run without the account backend. Install dependencies and start the allowlisted preview, which builds the React navigation and static assets.

```sh
npm ci
npm run preview
```

Open `http://127.0.0.1:8001`. The preview serves the page routes and browser assets. Account operations and reconstructed PDF editing require the self-hosted API and document services; the static preview alone reports those services unavailable and does not fall back to the fixed-width editor. For a temporary public browser-only preview, use `npm run preview` and, in a second terminal, `cloudflared tunnel --url http://127.0.0.1:8001 --no-autoupdate`. Anyone with the temporary URL can access it until the tunnel is stopped; do not use it for private documents or production accounts. The PDF.js runtime and worker resources are served locally; other browser conversion libraries and OCR data are downloaded from their configured CDNs on first use. Camera and microphone access require browser permission and HTTPS or localhost.

## Build for Cloudflare Workers

Run `npm run deploy:cloudflare` to deploy the configured Workers Static Assets Worker. Wrangler first runs `npm run build` automatically using the `build.command` in `wrangler.jsonc`, which type-checks the React source and creates the `dist/` assets directory, including the React navigation bundle. The config targets the existing `kaistudio` Worker, routes `/api/ai/*` through `cloudflare-worker.mjs`, binds `dist/` as `ASSETS`, and enables the Workers AI binding as `AI`. The existing Cloudflare Workers Builds deploy command `npx wrangler deploy` can remain unchanged; Wrangler now builds `dist/` before deployment. Keep the existing custom domain attached to the `kaistudio` Worker. A static-only asset deployment without the Worker entrypoint returns 404 for AI routes. Accounts, PDF reconstruction, ONLYOFFICE editing and server conversions still require a separately hosted API and document services; the current static Worker does not proxy `/api/document-edit/*`.

The homepage and tool guide carry the Google publisher meta tag. An inert HTML template holds the AdSense snippet pending site approval and consent setup. Verification uses the meta tag or seller file. The browser tools and exports have no active ad units. See the [Workers deployment and AdSense instructions](docs/18_DEPLOYMENT_GUIDE.md#cloudflare-workers-static-site).

## Self-host with Docker Compose

Compose stores PostgreSQL data and backup archives in persistent Docker volumes on the computer running Docker. PostgreSQL and the worker are not published to host ports. The public-facing Nginx port is bound to loopback by default.

1. Copy the non-secret settings file to a private location and initialize secret files outside the repository:

   ```sh
   mkdir -p "$HOME/.config/kai-studio"
   cp .env.example "$HOME/.config/kai-studio/compose.env"
   node ops/init-secrets.mjs
   ```

   By default, secret files live in `~/.config/kai-studio/secrets`. The initializer creates random PostgreSQL, application-role, and OTP secrets without replacing files that already exist. Keep that directory private and make a protected backup of secrets separately from database backups. If you set `KAI_SECRETS_DIR`, set it for both the initializer and every Compose command.

2. Set public, non-secret configuration in `compose.env`. For a local-only install, the defaults work:

   ```dotenv
   NODE_ENV=development
   APP_ORIGIN=http://localhost:8080
   HTTP_PORT=8080
   ```

   Start the services:

   ```sh
   docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
   ```

   Visit `http://localhost:8080` for on-device tools and `http://localhost:8080/workspace` for the account workspace. The first run creates a new `kai_studio` database in the persistent `pgdata` volume and applies SQL migrations. Later restarts reuse that volume.

3. Configure email and Google sign-in when ready. Put SMTP connection details in the `smtp_url` secret file and its sender address in `SMTP_FROM`. Set `GOOGLE_CLIENT_ID` in `compose.env` and put the client secret in `google_client_secret`. Never put credentials in the repository or browser code. Email registration/reset returns a configuration error until OTP and SMTP are configured. Google sign-in is hidden until both Google values are configured.

   Other settings in `.env.example` control storage quota, temporary-file retention, job timeout, and backup cadence/retention. Optional Apple credentials and the Cloudflare token are supplied through their corresponding secret files.

Check service health and logs:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" ps
docker compose --env-file "$HOME/.config/kai-studio/compose.env" logs --tail=100 api worker proxy
```

Do not use `docker compose down -v` unless you intentionally want to permanently delete the database and backup volumes. A PostgreSQL initialization script only runs for a fresh data volume; it does not overwrite or reinitialize an existing volume.

### Native PostgreSQL on macOS/Linux

The native scripts place PostgreSQL data outside the repository: on macOS, `~/Library/Application Support/KAI Studio/postgres`; on Linux, `${XDG_DATA_HOME:-~/.local/share}/kai-studio/postgres`. You can choose a different absolute path with `KAI_STATE_DIR`.

Install PostgreSQL 17 tools and the server conversion dependencies, then run `npm ci` and `npm run build` to prepare the browser assets. Initialize the native database only if the selected data directory does not already exist.

```sh
ops/local.sh init
```

The script refuses to initialize an existing cluster. It creates `kai_studio`, applies migrations, and keeps secrets and backups outside the project. Configure optional values in `~/.config/kai-studio/native.env`; secret values should be referenced through the supported `*_FILE` settings, not pasted into source files.

Run the API and worker in separate terminals.

```sh
ops/local.sh api
ops/local.sh worker
```

The API listens on `http://localhost:8090` by default. `ops/local.sh` also provides `start-db`, `stop-db`, `migrate`, `psql`, `admin`, `import-sqlite`, `backup`, `backup-loop`, and `restore` commands. Inspect the script before using database-management commands; it never imports legacy accounts or restores a backup over the active database automatically.

### Optional Word-like PDF editing services

The Edit PDF route uses ONLYOFFICE Docs and the private FastAPI processor when configured. Community Document Server is AGPL-3.0; obtain legal review before operating a public service. The services are opt-in and have not been runtime-tested in this environment. No tunnel is created or started by this setup.

1. Set `ONLYOFFICE_PUBLIC_URL` in the private `compose.env` to the editor hostname and update `server_name docs.example.com` in `ops/nginx.conf` to match. Configure the hostname at your already approved ingress. Keep the API and processor internal; do not publish their ports.
2. The secret initializer creates private `docproc_token` and `onlyoffice_jwt_secret` files outside the repository. Start the optional services with:

   ```sh
   docker compose --env-file "$HOME/.config/kai-studio/compose.env" \
     --profile document-editing up -d --build
   ```

3. Optional scanned-PDF OCR uses a separate image profile. Set `DOC_PROCESSOR_URL=http://docproc-ocr:8002` in `compose.env` and start both profiles:

   ```sh
   docker compose --env-file "$HOME/.config/kai-studio/compose.env" \
     --profile document-editing --profile document-ocr up -d --build
   ```

OCR creates editable text paragraphs but does not restore scanned page backgrounds or original fonts. Review the reconstruction and font report before editing, and compare the final PDF against the original. See the [ONLYOFFICE evaluation](docs/21_ONLYOFFICE_DOCUMENT_EDITING_EVALUATION.md) for licensing, API and fidelity gates.

## Environment and secret settings

Compose reads the non-secret values from the file passed with `--env-file`; the Node API reads environment variables and `*_FILE` secret-file references. Important settings:

| Setting | Purpose |
| --- | --- |
| `APP_ORIGIN` | Exact public origin used for origin validation and OAuth redirects; use `https://your-domain` in production. |
| `HTTP_PORT` | Loopback host port for Nginx; defaults to `8080`. |
| `KAI_SECRETS_DIR` | Optional absolute path for Compose secret files; default is `~/.config/kai-studio/secrets`. |
| `HOST` / `PORT` | API bind address and port; Compose uses `0.0.0.0:8000`, while the native launcher defaults to `127.0.0.1:8090`. |
| `PGHOST` / `PGPORT` / `PGDATABASE` / `PGUSER` | PostgreSQL connection settings. Compose defaults to the private `db:5432` service and `kai_studio` database. |
| `PGPASSWORD_FILE` / `DATABASE_URL` | Database password file or connection string. Compose uses secret files; `DATABASE_URL` is useful for native/managed PostgreSQL. |
| `PGPOOL_MAX` | Maximum PostgreSQL connections in the application pool; defaults to 10. |
| `GOOGLE_CLIENT_ID` | Public OAuth client ID; the client secret is read from `google_client_secret` or `GOOGLE_CLIENT_SECRET_FILE`. |
| `OTP_SECRET_FILE` / `OTP_SECRET` | HMAC key for email OTP digests. The generated secret file is preferred. |
| `SMTP_URL_FILE` / `SMTP_URL` | Nodemailer SMTP connection string for verification and reset messages; the secret-file form is preferred. |
| `SMTP_FROM` | Verified sender address for OTP and password-reset email. SMTP credentials belong in the `smtp_url` secret. |
| `APPLE_CLIENT_ID`, `APPLE_TEAM_ID`, `APPLE_KEY_ID`, `APPLE_PRIVATE_KEY_FILE` | Optional Sign in with Apple OIDC configuration. |
| `MAX_STORAGE_MB` | Per-user stored-file quota; defaults to 256 MiB. |
| `AI_CPUS` | CPU limit for the self-hosted AI container; defaults to 4. Set it within the CPU capacity available to Docker. |
| `DOC_PROCESSOR_URL` | Private FastAPI processor URL; defaults to `http://docproc:8002`, or set to `http://docproc-ocr:8002` for the OCR profile. |
| `ONLYOFFICE_PUBLIC_URL` | Browser-visible ONLYOFFICE origin routed through the configured Nginx hostname; empty disables editor availability. |
| `ONLYOFFICE_INTERNAL_URL` | Private Document Server URL; Compose defaults to `http://document-server`. |
| `DOCUMENT_EDIT_INTERNAL_API_URL` | Private API origin reachable from Document Server; Compose defaults to `http://api:8000`. |
| `DOC_PROCESSOR_TOKEN_FILE` / `ONLYOFFICE_JWT_SECRET_FILE` | Private service authentication secrets created by `ops/init-secrets.mjs`; do not commit or expose them. |
| `WORKER_TEMP_DIR` | Worker scratch root; defaults to an OS temporary directory, or the configured Compose `/tmp` location. |
| `TEMP_TTL_HOURS` | Minimum retention before stale worker scratch directories are deleted. |
| `JOB_TIMEOUT_SECONDS` | Maximum time for one server conversion. |
| `BACKUP_INTERVAL_SECONDS` / `BACKUP_RETENTION_DAYS` | Scheduled backup cadence and local archive retention. |
| `NODE_ENV` | Set to `production` for a public HTTPS deployment; secure session cookies are enabled in production. |
| `TRUST_PROXY` | Trust one configured reverse proxy only. Compose sets this for the internal Nginx hop. |

`ops/init-secrets.mjs` generates required passwords and the OTP HMAC key. Optional secret files are created empty and must be filled using a secure local method. Do not commit `.env`, secret files, OAuth keys, database dumps, or tunnel tokens.

## Google OAuth / OpenID Connect

1. Create a Google OAuth 2.0 **Web application** client in Google Cloud Console.
2. Add the exact public origin to **Authorized JavaScript origins** if required by the Google console configuration.
3. Add this exact redirect URI to **Authorized redirect URIs**:

   ```text
   https://your-domain.example/api/auth/google/callback
   ```

   For local development, use the actual origin, such as `http://localhost:8080/api/auth/google/callback`.
4. Put the client ID in `GOOGLE_CLIENT_ID` and the client secret in the private `google_client_secret` file. Set `APP_ORIGIN` to the exact browser origin and restart/recreate the API container.

KAI validates OIDC issuer, audience, signature, nonce, state, and Google PKCE. It stores the provider subject, not a Google password, and does not store provider access tokens in browser storage.

## Cloudflare

For the temporary browser-only Quick Tunnel, use the tested commands in [`docs/08_CLOUDFLARE_SETUP.md`](docs/08_CLOUDFLARE_SETUP.md). It uses the allowlisted preview server on loopback and does not expose the account API. The optional named-tunnel Compose profile is a separate deployment requiring Docker, a private tunnel token, and a configured hostname; it is not part of the temporary setup. The current static Cloudflare Worker does not proxy the document-edit API, so ONLYOFFICE editing is unavailable there until a separately reviewed same-origin backend route is configured.

## PostgreSQL, migrations, backup, and restoration

The database name is `kai_studio`. Compose persists its cluster in the `pgdata` volume; the native scripts store cluster files in the OS-specific state directory above. Database migrations are ordered SQL files with stored SHA-256 checksums. Applied migration files must not be edited; add a new numbered migration for schema changes.

Compose makes compressed, retention-managed backups in its private `archives` volume. Trigger one manually:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" exec backup /ops/backup.sh
```

Restoration deliberately creates a **new database name** and does not switch the application:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" exec backup \
  /ops/restore.sh /backups/kai_studio-<timestamp>.dump kai_recovery
```

Verify the restored database before planning any cutover. Copy archives off the host securely and protect them as sensitive data. Database dumps do not contain the secret files needed for service startup. The native `ops/local.sh backup` and `ops/local.sh restore ARCHIVE NEW_DATABASE` commands follow the same non-overwrite rule.

## Administration and privacy

New users receive the `USER` role. Promote an account deliberately with the operator script after identifying the user's UUID:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" run --rm migrate \
  node backend/set-admin.mjs <user-uuid>
```

The admin endpoint is role-protected and reports user/session/job/storage counts, host load and memory, and application health. Users can access only their own files and jobs. Passwords are bcrypt-hashed, session cookies are HttpOnly/SameSite and Secure in production, writes require same-origin and CSRF checks, and API routes are rate-limited. Uploads are size/type/signature checked; server conversions run in a separate worker with bounded input/output and temporary files.

See the in-app [privacy policy](policies.html#privacy) and [terms of service](policies.html#terms). Users may delete their own account in Profile settings; this cascades their files and workspace data while retaining an anonymized account-deletion audit event. Backups remain subject to the operator's backup retention period.

## Development and tests

Install JavaScript dependencies and run the test suite:

```sh
npm ci
npm test
```

Unit tests run without PostgreSQL. To run the PDF editor route tests, install Playwright's Chromium once with `npx playwright install chromium` (macOS uses installed Google Chrome), then run `npm run test:e2e`. Browser tests create a disposable PDF and verify the ONLYOFFICE route and explicit no-fallback behavior when private services are unavailable; they do not prove actual editor reflow or export. Docker-backed scenarios are still required for that. To enable PostgreSQL integration tests, create a disposable test database and set `TEST_DATABASE_URL` to it before running `npm test`. Tests create and remove a uniquely named schema inside that database; do not point this variable at a production database. OCR integration tests additionally require Python 3 with Pillow, Poppler, and Tesseract with English language data.

The GitHub Actions workflow runs unit and Playwright browser tests, starts the Compose services, checks health, and exercises backup/restore into a separate recovery database. It does not contain production OAuth, SMTP, or tunnel credentials. To run migrations manually against a configured local PostgreSQL instance, use `npm run migrate`; the API refuses to start until migrations are applied.

## Optional Render configuration

`render.yaml` is an optional API-only configuration and requires an operator-provided PostgreSQL database and production environment settings. It does not provision this self-hosted Compose stack, the conversion worker, SMTP, or Cloudflare Tunnel; server conversion jobs will not run without a separately deployed worker connected to the same database. Prefer the Compose deployment above for the complete self-hosted platform.
