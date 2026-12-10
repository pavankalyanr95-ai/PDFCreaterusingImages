# 18 — Deployment guide

## Self-hosted Docker Compose (recommended)

Use the detailed secret and OAuth instructions in the repository [README](../README.md). Summary:

```sh
mkdir -p "$HOME/.config/kai-studio"
cp .env.example "$HOME/.config/kai-studio/compose.env"
node ops/init-secrets.mjs
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d --build
docker compose --env-file "$HOME/.config/kai-studio/compose.env" ps
curl --fail http://localhost:8080/api/health
```

PostgreSQL and worker have no published ports; proxy binds to localhost. Compose uses persistent volumes `pgdata` and `archives`. Production: set `NODE_ENV=production`, `APP_ORIGIN=https://<your-domain>`, keep `HTTP_PORT` loopback-bound, provision Cloudflare named tunnel hostname to `http://proxy:8081` and private token, then opt in with `--profile tunnel`. Configure DNS, Google redirect URI and SMTP separately. Use strong host controls, backups, security updates, disk monitoring and protected secrets.

`compose.yaml` currently pins Postgres/Cloudflare image tags but uses `nginx:stable-alpine` and does not provide automatic production deployment. Review image update policy and test upgrades before production.

## Native macOS/Linux

Native installation supports OS-specific state paths using `ops/local.sh`. It is one host, local PostgreSQL and separate API/worker processes. No systemd/launchd service definitions are included. Operators must supply process supervision, TLS/reverse proxy and firewall controls if used publicly. Keep DB bound to loopback as configured.

## Optional Render blueprint

`render.yaml` provisions API-only Node web service and expects external PostgreSQL plus environment values. It does not provision worker, OCR binaries, SMTP, Cloudflare, or the Compose stack. Conversion jobs will remain queued without an independently deployed worker sharing the database. Review production secret/cookie/proxy settings before using it.

## CI and release images

`.github/workflows/platform.yml` runs tests with PostgreSQL/OCR dependencies, Compose smoke/backup-restore checks, and builds/pushes API/worker images to GHCR for `v*` tags. This is image publication, not host deployment or tunnel setup. Workflow credentials are GitHub-provided; no production OAuth/SMTP/tunnel credentials are configured.

## Migration/rollback

Before deploying, back up DB, review additive migrations, build/test images and preserve prior tag. Migrations are checksum-locked and should be forward-only; restoring to new DB is safer than overwriting. Plan rollback around schema compatibility and data writes. Test on a copy first. No automated rollback/cutover script exists.
