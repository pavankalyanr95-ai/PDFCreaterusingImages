# 14 — Testing guide

## Repository test suite

`npm test` runs Node's test runner. Coverage includes the following suites.

- `tests/identity.test.mjs`: email/name/password normalization, safe OIDC return path, timing-safe secret helper, signature PNG validation.
- `tests/identity.integration.test.mjs`: skipped unless `TEST_DATABASE_URL` is set; creates a unique test schema and tests registration/OTP, login, profile, CSRF/origin, OAuth state, admin, reset and deletion.
- `tests/processing.test.mjs`: upload validation and real converter tests conditional on Pillow/OCR tools; PostgreSQL lifecycle test skipped unless `TEST_DATABASE_URL` exists.
- `tests/adsense.test.mjs` builds into a temporary directory and checks public file selection, the exact seller record, inactive snippets, Express responses, the retained workspace CSP and the browser privacy preference.
- `tests/pdf-tools-navigation.test.mjs` verifies every PDF utility has a separate route and checks the local AI model wiring, privacy disclosures and PDF/A limitation. `tests/pdf-ai-core.test.mjs` verifies AI chunk bounds/content preservation and language/model configuration.
- `tests/file-optimizer.test.mjs` checks format-specific optimization actions and ensures the application, PDF tools and service-worker asset list expose local optimization for downloads.
- `tests/font-manager.test.mjs` verifies the 1,961-family Google Fonts snapshot, variant metadata and PDF/Word source-font name matching.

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

Run `node --test tests/adsense.test.mjs` and `npm run build`. In the Workers local runtime, fetch `/ads.txt` and compare its plain-text body with the root seller record. Check that redirects from `/studio.html`, `/policies.html` and `/guide.html` end on URLs with the intended CSP. In a fresh browser profile, inspect requests on the public pages before and after changing the privacy preference. The verification build should make zero advertising requests. Inspect a mobile viewport and print preview for ad rails. See the [deployment guide](18_DEPLOYMENT_GUIDE.md#cloudflare-workers-static-site).

## Verification results

For the AdSense verification change, 27 Node tests passed and three conditional PostgreSQL/OCR tests skipped. Wrangler 4.173.1 packaged the site with `deploy --dry-run`. Its local runtime served all 35 public assets and applied the page CSP rules. Chrome checks at 1536×960 and an emulated 390×844 found no requests to ad providers, no horizontal overflow and no printed ad rails. The cloud account configuration, certified message and production release require operator verification.

For the earlier documentation-only review, Node, Docker and PostgreSQL client tools were unavailable.
