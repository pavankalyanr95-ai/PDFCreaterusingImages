# 20 — KAI Studio master technical documentation

> **Single starting point.** This document summarizes the implemented system and links to detailed operational references. It is based on the checked-in source/configuration, not an execution of the application. Do not infer planned work is shipped.

## Contents

1. [Overview and status](#1-overview-and-status)
2. [Architecture](#2-architecture)
3. [Features](#3-features)
4. [Data and processing](#4-data-and-processing)
5. [Setup and commands](#5-setup-and-commands)
6. [Security and maintenance](#6-security-and-maintenance)
7. [Deployment, Cloudflare and Git](#7-deployment-cloudflare-and-git)
8. [Roadmap and verification](#8-roadmap-and-verification)
9. [Reference index](#9-reference-index)

## 1. Overview and status

KAI Studio (`kai-studio` 1.0.0) is a local-first browser document toolkit plus optional self-hosted user workspace. React handles page navigation, while HTML, CSS and browser JavaScript implement the document tools. Backend: Node.js >=22.13 and Express 4. Database: PostgreSQL 17 in Compose. Server processing: Node worker + Python/Pillow/Poppler/Tesseract. Reverse proxy: Nginx. Optional public access: token-based Cloudflare named Tunnel.

The account system supports email/password + emailed OTP/reset, Google OIDC and optional Apple OIDC, role-based admin access, profiles, private files and signatures, and queued PDF/image/OCR conversions. Browser tools include image/PDF/Word workflows, on-device OCR and speech/dictation where supported. See [feature inventory](04_IMPLEMENTED_FEATURES.md) for precise implementation boundaries.

**Verification:** browser font-manager smoke tests covered font catalog initialization, selected-text styling, text-to-PDF/Word exports, Google WOFF2 PDF embedding and IndexedDB persistence of uploaded fonts. Latest `npm test` passed 22 tests and skipped 3 requiring PostgreSQL/OCR dependencies. The temporary static Quick Tunnel was verified; Compose integration and live database remain unverified.

## 2. Architecture

```mermaid
flowchart LR
  Browser[Browser local tools + workspace] -->|same-origin| Proxy[Nginx]
  Proxy --> API[Express API/static allowlist]
  API <--> DB[(PostgreSQL kai_studio)]
  Worker[Node job worker] <--> DB
  Worker --> Python[Python converter: Pillow/Poppler/Tesseract]
  API --> Google[Google/optional Apple OIDC]
  API --> SMTP[Operator SMTP]
  Cloudflare[Optional named Tunnel] --> Proxy
```

Compose separates public-facing Nginx from private PostgreSQL/worker services. DB and archives persist in named volumes. API provides health and owner-scoped APIs. Job progress is stored in PostgreSQL and polled by UI, not pushed over WebSocket/SSE. Full component, auth, database, queue, startup and error diagrams: [system architecture](01_SYSTEM_ARCHITECTURE.md).

## 3. Features

**Implemented:** image-to-PDF/browser camera; PDF utilities and preview; DOCX/PDF conversion/edit previews; text tools and a reusable font manager; English browser OCR; browser speech features; account flows; private file/signature library; server PDF text/OCR/image conversions; job progress/cancel/retry; admin aggregate page; theme and offline service-worker cache (PWA installation metadata removed); privacy/terms; Compose, migrations and backup scripts.

**Partial or constrained:** OCR is English; processing formats and sizes are allowlisted; Word/PDF fidelity varies; speech depends on browser; admin telemetry is aggregate; subscriptions do not bill; worker has to be running. Detailed statuses and tests: [feature inventory](04_IMPLEMENTED_FEATURES.md).

**Planned/not implemented:** AI/Data/Developer/Automation services, animated cat-and-mouse popup, billing, Redis, pushed progress, broad format support, AI workflows and automated host deployment. See [roadmap](17_FUTURE_FEATURES.md) and [animation design](12_ANIMATION_ARCHITECTURE.md).

## 4. Data and processing

Database migrations `001_identity.sql` and `002_processing.sql` define users, OAuth identities, sessions, verification, subscriptions, audit, signatures, rate limits, files, jobs and usage. Migrations are checksum verified and append-only. User files are PostgreSQL `bytea`; 16 MiB max per file and configurable default 256 MiB/user quota. Backups contain sensitive data; secrets are separate.

Upload → file signature/size/name/quota validation → DB file row → queued job → worker lease/attempt → isolated Python conversion → DB output/progress → owner-scoped workspace polling/download. Server conversion kinds: PDF-to-text, English OCR on PDF/image, image-to-PDF, image-to-PNG. Browser conversion stays client-side unless the user explicitly uploads to workspace. Full schema: [database guide](10_DATABASE_ARCHITECTURE.md); workflow: [processing guide](11_DOCUMENT_PROCESSING.md).

## 5. Setup and commands

Full self-host Compose:

```sh
mkdir -p "$HOME/.config/kai-studio"
cp .env.example "$HOME/.config/kai-studio/compose.env"
node ops/init-secrets.mjs
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
curl --fail http://localhost:8080/api/health
```

Open `http://localhost:8080/` for browser tools; `http://localhost:8080/workspace` for the workspace. The secret initializer does not replace existing secret files. Configure Google and SMTP only when needed. Safe stop: `docker compose --env-file "$HOME/.config/kai-studio/compose.env" down` (retains volumes). Avoid `down -v`.

Native macOS/Linux: `ops/local.sh init`, then separate terminals `ops/local.sh api` and `ops/local.sh worker`; PostgreSQL state is outside repo. For local browser tools, run `npm ci` and `npm run preview`. For a public temporary browser preview, use `npm run preview` and a Quick Tunnel to `127.0.0.1:8001`; the allowlisted server excludes repository files and API routes. Commands, prerequisites and destructive warnings: [command reference](06_COMMAND_REFERENCE.md), [setup](05_INSTALLATION_SETUP.md), [runbook](07_APPLICATION_RUNBOOK.md).

## 6. Security and maintenance

Existing controls include bcrypt password hashes, OIDC state/nonce/signature/issuer/audience validation, hashed opaque sessions, HttpOnly/SameSite cookies, Secure production cookies, origin/CSRF checks, PostgreSQL rate limits, role checks, upload validation, worker resource bounds, private network, and audit events. See [security and privacy](13_SECURITY_AND_PRIVACY.md) for limitations including no virus scanner, external CDN requests, at-rest encryption not established by app code, trusted proxy assumptions, and absent alerting.

Protect `.env`/secret files, DB volumes and backups. Monitor health, worker activity and storage. Periodically restore to a fresh DB. Do not expose PostgreSQL or worker ports. Maintain docs/changelog/tests for code changes per [AGENTS.md](../AGENTS.md).

## 7. Deployment, Cloudflare and Git

Recommended deployment is Compose with local-only Nginx binding and optional token-based named Tunnel. Compose image `cloudflare/cloudflared:2026.12.0`; hostname route points to `http://proxy:8081`, `APP_ORIGIN` uses public HTTPS hostname. The browser-only Quick Tunnel preview uses `npm run preview` and `cloudflared tunnel --url http://127.0.0.1:8001 --no-autoupdate`; it is public while running and does not provide API/account services. Details: [Cloudflare setup](08_CLOUDFLARE_SETUP.md).

Optional `render.yaml` is API-only and requires external DB; it does not deploy worker/OCR/SMTP/Tunnel. GitHub Actions tests and builds GHCR images for tags; it does not deploy a host. Git remote is SSH `git@github.com:pavankalyanr95-ai/PDFCreaterusingImages.git`. Inspect `git status`, review diff, test, then stage/commit/push only when authorized. See [deployment](18_DEPLOYMENT_GUIDE.md), [Git workflow](09_GIT_WORKFLOW.md).

## 8. Roadmap and verification

Roadmap proposals cover richer image tools, PDF/Word editing, conversions, batch/parallel processing, offline and language support, cloud storage, monitoring, APIs, custom domains and AI. Each should have isolated privacy/security review, compatibility and failure tests before implementation: [future features](17_FUTURE_FEATURES.md).

Current test suite: `npm test`; PostgreSQL tests require a disposable `TEST_DATABASE_URL`; OCR tests require system binaries. The checked-in CI adds Compose smoke and backup/restore. See [testing](14_TESTING_GUIDE.md), [troubleshooting](15_TROUBLESHOOTING.md), [backup/recovery](16_BACKUP_AND_RECOVERY.md) and [changelog](19_CHANGELOG.md).

## 9. Reference index

| Document | Subject |
|---|---|
| [00 Application overview](00_APPLICATION_OVERVIEW.md) | Purpose, status and constraints |
| [01 System architecture](01_SYSTEM_ARCHITECTURE.md) | Mermaid diagrams and runtime flow |
| [02 Project structure](02_PROJECT_STRUCTURE.md) | Source/folder map |
| [03 Technology stack](03_TECHNOLOGY_STACK.md) | Dependencies, OS tools, versions |
| [04 Implemented features](04_IMPLEMENTED_FEATURES.md) | Verified feature status |
| [05 Installation](05_INSTALLATION_SETUP.md) | Compose/native/browser setup |
| [06 Command reference](06_COMMAND_REFERENCE.md) | Commands and execution caveats |
| [07 Runbook](07_APPLICATION_RUNBOOK.md) | Start/stop/maintenance |
| [08 Cloudflare](08_CLOUDFLARE_SETUP.md) | Named and temporary tunnel guidance |
| [09 Git workflow](09_GIT_WORKFLOW.md) | Repository facts and safe usage |
| [10 Database](10_DATABASE_ARCHITECTURE.md) | Tables, migrations, storage |
| [11 Processing](11_DOCUMENT_PROCESSING.md) | Conversion/OCR workflows |
| [12 Animation](12_ANIMATION_ARCHITECTURE.md) | Current state and proposal |
| [13 Security](13_SECURITY_AND_PRIVACY.md) | Controls and gaps |
| [14 Testing](14_TESTING_GUIDE.md) | Test suite and requirements |
| [15 Troubleshooting](15_TROUBLESHOOTING.md) | Common operational issues |
| [16 Backup and recovery](16_BACKUP_AND_RECOVERY.md) | Protected backup/restore |
| [17 Future features](17_FUTURE_FEATURES.md) | Prioritized proposals |
| [18 Deployment](18_DEPLOYMENT_GUIDE.md) | Compose, native, Render, CI |
| [19 Changelog](19_CHANGELOG.md) | Documentation changes |
| [21 ONLYOFFICE evaluation and integration](21_ONLYOFFICE_DOCUMENT_EDITING_EVALUATION.md) | Editor comparison, opt-in self-hosted integration, licensing, Docker setup and unverified live-test gates |

The application includes browser-based PDF and DOCX exports; see the [feature inventory](04_IMPLEMENTED_FEATURES.md) for font embedding and document-fidelity limitations.
