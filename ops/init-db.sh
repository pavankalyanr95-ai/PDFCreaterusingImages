#!/bin/sh
set -eu
# The official Postgres entrypoint invokes this only for a fresh data directory.
export KAI_APP_PASSWORD="$(cat "$PG_APP_PASSWORD_FILE")"
psql -X -q -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<'SQL'
\getenv app_password KAI_APP_PASSWORD
SET log_statement TO 'none';
SET log_min_duration_statement TO -1;
CREATE ROLE kai_app LOGIN PASSWORD :'app_password' NOSUPERUSER NOCREATEDB NOCREATEROLE;
REVOKE ALL ON DATABASE kai_studio FROM PUBLIC;
GRANT CONNECT ON DATABASE kai_studio TO kai_app;
REVOKE ALL ON SCHEMA public FROM PUBLIC;
GRANT USAGE ON SCHEMA public TO kai_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO kai_app;
ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT USAGE, SELECT ON SEQUENCES TO kai_app;
SQL
