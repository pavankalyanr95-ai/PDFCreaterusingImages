# 14 — Testing guide

## Repository test suite

`package.json` defines only `npm test` (`node --test`). Tests are:

- `tests/identity.test.mjs`: email/name/password normalization, safe OIDC return path, timing-safe secret helper, signature PNG validation.
- `tests/identity.integration.test.mjs`: skipped unless `TEST_DATABASE_URL` is set; creates a unique test schema and tests registration/OTP, login, profile, CSRF/origin, OAuth state, admin, reset and deletion.
- `tests/processing.test.mjs`: upload validation and real converter tests conditional on Pillow/OCR tools; PostgreSQL lifecycle test skipped unless `TEST_DATABASE_URL` exists.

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

## Results and limitations for this documentation change

No source code or tests were changed. npm/Node, Docker and PostgreSQL client tools were unavailable; the test suite, dependency audit, Compose validation and running integration tests could not be performed. Do not interpret that as a pass.
