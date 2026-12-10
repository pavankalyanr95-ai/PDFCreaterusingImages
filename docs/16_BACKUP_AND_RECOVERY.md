# 16 — Backup and recovery

## What is backed up

Database dumps include user records, file bytes, jobs, signatures, usage, subscriptions and audit rows. Compose writes compressed custom-format dumps to persistent `archives` volume. Native backups go to `$KAI_STATE_DIR/backups` (default OS-specific state path). Secrets and external Cloudflare/Google/SMTP settings are not included. Protect these independently; database dumps are sensitive personal data.

## Create and retain backups

Compose scheduled backup service runs with `BACKUP_INTERVAL_SECONDS` (default 86400) and `BACKUP_RETENTION_DAYS` (default 14). Manual backup:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" exec backup /ops/backup.sh
```

Native:

```sh
ops/local.sh backup
```

Backup uses `pg_dump -Fc`, validates archive listing and rotates old matching files. Copy critical archives to encrypted, access-controlled off-host storage; retain encryption key separately. Verify backup timestamps and storage capacity.

## Restore to a new database

Restore is deliberately non-overwriting and does not switch the live app:

```sh
docker compose --env-file "$HOME/.config/kai-studio/compose.env" exec backup \
  /ops/restore.sh /backups/kai_studio-<timestamp>.dump kai_recovery
```

or `ops/local.sh restore ARCHIVE NEW_DATABASE`. Choose an unused lowercase database name other than reserved/current names. Validate the recovery DB before planning a manual cutover. Never restore directly over `kai_studio`; scripts reject the production DB name and create a fresh target.

## New laptop/server recovery

1. Install compatible Docker/Compose or PostgreSQL 17 tools and required Node/Python dependencies for the chosen mode.
2. Securely transfer one verified archive and secret/config backups outside the repository. Do not commit any.
3. Create a fresh installation and its empty DB/data storage; avoid reusing an unknown data directory.
4. Restore the dump into a new database name, verify tables and representative non-sensitive records, and keep original archive unchanged.
5. Plan a deliberate connection cutover only after reviewing the target and ensuring backups. Update `PGDATABASE`/`DATABASE_URL`, migrate only if needed, restart API/worker and test login/conversions.
6. Reconfigure exact `APP_ORIGIN`, OAuth callback, SMTP and named tunnel settings for the destination.

Database restore alone is insufficient to start the service: password/OTP/Google/SMTP/tunnel secrets and non-secret environment configuration must be recovered separately and securely.

## Recovery tests and failure response

Perform restore drills to new temporary DBs at an interval appropriate to the data. Record archive timestamp, source schema version and verification result without including personal data. If a database/secret may be compromised, restrict network exposure, preserve relevant audit logs, rotate credentials/tokens, revoke sessions as appropriate, notify affected parties according to policy, and restore only from a trusted archive.

Never use `docker compose down -v`, delete PGDATA, or reuse a recovery DB name without understanding that it can remove data or make restore fail.
