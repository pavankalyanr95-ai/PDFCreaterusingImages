# 14 — Testing guide

## Repository test suite

`npm test` runs Node's test runner. Coverage includes the following suites.

- `tests/identity.test.mjs`: email/name/password normalization, safe OIDC return path, timing-safe secret helper, signature PNG validation.
- `tests/identity.integration.test.mjs`: skipped unless `TEST_DATABASE_URL` is set; creates a unique test schema and tests registration/OTP, login, profile, CSRF/origin, OAuth state, admin, reset and deletion.
- `tests/processing.test.mjs`: upload validation and real converter tests conditional on Pillow/OCR tools; PostgreSQL lifecycle test skipped unless `TEST_DATABASE_URL` exists.
- `tests/adsense.test.mjs` builds into a temporary directory and checks public file selection, the exact seller record, inactive snippets, Express responses, the retained workspace CSP and the browser privacy preference.
- `tests/pdf-tools-navigation.test.mjs` verifies every PDF utility has a separate route and checks AI input selection/consent, privacy notices and PDF/A capability messaging.
- `tests/image-word.test.mjs` checks image-to-DOCX UI/export wiring, decoded-image reuse for crop previews, and the default PDF appearance-preserving option; `tests/pdf-to-word.test.mjs` also checks page-image fitting.
- `tests/cloudflare-ai.test.mjs` exercises the Cloudflare AI handler with mocked model bindings, including text bounds, same-origin checks, Telugu translation, resume operations, rate limits and safe errors. `tests/resume-builder.test.mjs` checks the resume UI, exports and consent-gated AI assistance.

## Browser workflows

`npm run test:e2e` runs the Playwright suite against the production-built preview, including direct routes, PDF editing and utilities, image/Word/PDF conversions, text authoring, JSON comparison, resume workflows and protected workspace navigation. The runner starts `npm run preview` on `127.0.0.1:8001`; install Playwright's browser if the selected browser is not available locally. Browser tests use deterministic fixtures and mock remote AI/document libraries where needed, while checking the app's actual validation, previews, privacy gates and downloads.

Run a focused browser test with `npm run test:e2e -- --grep "PDF-to-Word"`. Use `npm run test:e2e` for the complete browser suite.

## Run unit tests

```sh
npm ci
npm test
```

Node must meet >=22.13. OCR/image tests need Python 3 + Pillow; OCR additionally needs Poppler and Tesseract English. Missing tools cause test skip where declared.

## PostgreSQL integration tests

Use a disposable PostgreSQL database only. Never set `TEST_DATABASE_URL` to production or personal data. Tests create/drop a uniquely named schema inside the specified database.

```sh
export TEST_DATABASE_URL='postgresql://test_user:placeholder@localhost:5432/kai_test'
npm test
```

Example credential is a placeholder, not a valid application secret. Provision test DB and restricted role yourself; confirm the target is disposable before execution. Tests mutate/drop their generated schema.

## Compose smoke / backup-restore

The GitHub workflow (`.github/workflows/platform.yml`) runs tests with PostgreSQL service, installs OCR packages, builds/starts Compose, probes health and workspace page, then backup/restores to `kai_recovery`. It does not configure production OAuth, SMTP or tunnel credentials. To run locally, see README's self-host instructions and inspect the workflow before executing.

Recommended extra validation (not a project-defined script and not run here): `docker compose --env-file ... config -q`, inspect `git diff --check`, and perform authenticated browser/manual workflows in an isolated installation.

## Static site verification

Run `node --test tests/adsense.test.mjs` and `npm run build`. The build type-checks React/TypeScript and emits the React navigation bundle and page rewrites into the static output. Check that opening and refreshing `/tools/pdf/edit` reaches the PDF editor and that Back and Forward follow tool selections. In the Workers local runtime, fetch `/ads.txt` and compare its plain-text body with the root seller record. Check that redirects from `/studio.html`, `/policies.html` and `/guide.html` end on the intended CSP. In a fresh browser profile, inspect requests on the public pages before and after changing the privacy preference. The verification build should make zero advertising requests. Inspect a mobile viewport and print preview for ad rails. See the [deployment guide](18_DEPLOYMENT_GUIDE.md#cloudflare-workers-static-site).

## Verification results

Earlier AdSense verification passed 27 Node tests with three conditional PostgreSQL/OCR tests skipped. Wrangler 4.173.1 packaged the static site with `deploy --dry-run`. Cloudflare AI binding and production-domain inference require operator verification; unit tests mock the Workers AI binding and do not make billable model calls.

For the earlier documentation-only review, Node, Docker and PostgreSQL client tools were unavailable.
