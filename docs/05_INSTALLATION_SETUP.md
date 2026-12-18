# 05 — Installation and setup

## Recommended: Docker Compose

Prerequisites: Docker Engine/Desktop with Compose plugin; Node.js is needed only for generating secrets if not provided through an approved alternative. Set secret/config paths outside the repository. These commands are from the existing README and Compose configuration; they were not run in this environment.

```sh
mkdir -p "$HOME/.config/kai-studio"
cp .env.example "$HOME/.config/kai-studio/compose.env"
node ops/init-secrets.mjs
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
docker compose --env-file "$HOME/.config/kai-studio/compose.env" ps
```

The secret initializer creates missing secrets but does not replace existing ones. Configure non-secret settings in `compose.env`; set `NODE_ENV=development`, `APP_ORIGIN=http://localhost:8080`, and `HTTP_PORT=8080` for local use. Browse `http://localhost:8080/` for local tools and `/workspace` for the workspace. Initial migration initializes the Compose database only when the PostgreSQL data volume is fresh. The private AI container downloads pinned models from Hugging Face only when first used and keeps them in the persistent `ai-model-cache` volume. It uses CPU, is capped at 8 GiB RAM and requires outbound network access for model retrieval; allocate about 8 GiB host RAM and several GiB of disk. Never run `docker compose down -v` unless you intend to delete database, archive and model-cache volumes.

To configure email, set `SMTP_FROM` and fill the private `smtp_url` secret. For Google, configure `GOOGLE_CLIENT_ID` in the env file, fill `google_client_secret`, and register the exact redirect URI `https://your-domain/api/auth/google/callback` (or actual local origin) with Google. The API's `APP_ORIGIN` must match the browser origin.

## Native macOS/Linux

Install Node.js >=22.13, PostgreSQL 17 tools/server, Python 3, Pillow, Poppler and Tesseract English data. Run `npm ci` and `npm run build` to install dependencies and build the React and PDF runtime bundles. For a new native installation, initialize the database.

```sh
ops/local.sh init
```

This refuses to initialize when its selected PostgreSQL data directory already exists. It stores database data, secrets and backups outside the repository. Start the API and worker in separate terminals with `ops/local.sh api` and `ops/local.sh worker`. See [commands](06_COMMAND_REFERENCE.md) and [database guide](10_DATABASE_ARCHITECTURE.md).

### Native Python AI

The AI service is optional for browser-only tools. It requires CPU PyTorch, several GiB of model storage, and outbound HTTPS access to Hugging Face for the first model download. Keep its virtual environment outside the repository:

```sh
python3 -m venv "$HOME/.venvs/kai-ai"
source "$HOME/.venvs/kai-ai/bin/activate"
python -m pip install --index-url https://download.pytorch.org/whl/cpu torch==2.6.0
python -m pip install -r requirements-ai.txt
ops/local.sh ai
```

In another terminal, run `ops/local.sh api` with the default native `AI_SERVICE_URL=http://127.0.0.1:8001`. The AI HTTP service binds to loopback in native mode; do not expose port 8001 publicly. Set `AI_SERVICE_URL` only to a trusted private service. Model downloads use pinned revisions: DistilBART (Apache-2.0) for summaries and NLLB-200 (CC-BY-NC-4.0) for translation; the latter is restricted to non-commercial use.

## Browser-only local tools

Build the app and serve its page routes with the local preview.

```sh
npm ci
npm run preview
```

Open `http://127.0.0.1:8001` for the tool chooser or a route such as `http://127.0.0.1:8001/tools/pdf/edit` for a specific tool. The resume builder works locally; AI tools need the self-hosted API and Python service and prompt for consent before sending extracted PDF text. Browser libraries/OCR data require network access. Camera, microphone and service-worker features need localhost or HTTPS.

For a temporary public browser-only preview, use the allowlisted server and Quick Tunnel commands in the [Cloudflare setup guide](08_CLOUDFLARE_SETUP.md). Account operations require the self-hosted API.

## Environment and secret references

`.env.example` is non-secret Compose configuration. `README.md` contains the detailed variable table. Important settings: `APP_ORIGIN`, `HTTP_PORT`, `NODE_ENV`, `KAI_SECRETS_DIR`, PostgreSQL `PG*`, `PGPOOL_MAX`, `GOOGLE_CLIENT_ID`, `SMTP_FROM`, `MAX_STORAGE_MB`, `AI_SERVICE_URL`, `TEMP_TTL_HOURS`, `JOB_TIMEOUT_SECONDS`, backup cadence/retention and `TRUST_PROXY`. Credentials belong in supported secret files or deployment secret stores, never tracked files.

For Google/SMTP, database, restore and production details see [deployment guide](18_DEPLOYMENT_GUIDE.md), [Cloudflare](08_CLOUDFLARE_SETUP.md) and [backup/recovery](16_BACKUP_AND_RECOVERY.md).
