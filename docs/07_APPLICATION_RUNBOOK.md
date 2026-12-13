# 07 — Application runbook

## Daily local start

For the full Docker installation:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" up -d
docker compose --env-file "$HOME/.config/kai-studio/compose.env" ps
curl --fail http://localhost:8080/api/health
```

Use `/` for local tools and `/studio.html` for the account workspace. Worker conversions require healthy `worker` service. These commands reflect Compose defaults but have not been executed in this environment.

For native setup, use separate terminals: `ops/local.sh start-db`, `ops/local.sh api`, `ops/local.sh worker`, and (when using AI) `ops/local.sh ai` from its activated Python virtualenv. First-time setup requires `ops/local.sh init`.

## Stop, restart and inspect

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" logs --tail=100 api worker ai proxy
docker compose --env-file "$HOME/.config/kai-studio/compose.env" restart api worker ai proxy
docker compose --env-file "$HOME/.config/kai-studio/compose.env" down
```

`down` retains volumes. Do not use `down -v` for routine maintenance. Cloudflare named tunnel is optional; stopping `tunnel` does not stop app services.

## Routine care

- Confirm service health and review generic failures; avoid putting file contents, OTPs, cookies or secrets in issue reports.
- Monitor PostgreSQL disk/backup growth; database stores files as `bytea`. Backups need protected off-host copies and separate protected copies of secret files.
- Test restore to a new database periodically before a planned cutover.
- Keep Node/Docker base images and npm dependencies patched; review updates before production rollout.
- Confirm SMTP/OIDC callbacks after changing hostname, scheme, port or proxy topology.
- Use `backend/set-admin.mjs`/`ops/local.sh admin` for deliberate admin promotion; not through client-controlled profile fields.
- Worker scratch retention uses `TEMP_TTL_HOURS` but active conversion minimum age is at least timeout plus 60 seconds.
- The AI container stores only pinned model artifacts in `ai-model-cache`; requests are rate limited and inferred in memory. Keep the service on its private network and preserve the cache volume during routine restarts.

## Startup/shutdown dependency order

Compose's `migrate` service must succeed before API/worker/backup; API health gates Nginx. Shut down using Compose rather than killing database processes, allowing workers to receive SIGTERM and finish/expire leases. A lease recovery can requeue work after interrupted attempts, up to three attempts.

For recovery procedures use [backup and recovery](16_BACKUP_AND_RECOVERY.md); for deployments see [deployment guide](18_DEPLOYMENT_GUIDE.md).
