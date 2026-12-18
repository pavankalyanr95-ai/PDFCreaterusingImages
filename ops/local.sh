#!/bin/sh
# Native self-hosted services. Keep PGDATA, secrets, backups and optional config outside the web root.
set -eu
umask 077
cd "$(dirname "$0")/.."
case $(uname) in
  Darwin) default_state="$HOME/Library/Application Support/KAI Studio";;
  *) default_state="${XDG_DATA_HOME:-$HOME/.local/share}/kai-studio";;
esac
state=${KAI_STATE_DIR:-$default_state}
secrets=${KAI_SECRETS_DIR:-$HOME/.config/kai-studio/secrets}
case "$state" in /*) ;; *) echo "KAI_STATE_DIR must be absolute" >&2; exit 2;; esac
case "$state/" in "$PWD/"*) echo "Choose a state directory outside the project" >&2; exit 2;; esac
export PATH="$state/runtime/bin:$PATH"
export PGHOST="$state/socket" PGDATABASE=kai_studio PGPORT="${KAI_PGPORT:-55432}"
export PGUSER=kai_owner PGPASSWORD_FILE="$secrets/postgres_password"
export DOTENV_CONFIG_PATH="${KAI_NATIVE_ENV:-$HOME/.config/kai-studio/native.env}"
export BACKUP_DIR="$state/backups"
data="$state/postgres"
command=${1:-help}
shift || :
start_db() {
  if ! pg_ctl -D "$data" status >/dev/null 2>&1; then
    pg_ctl -D "$data" -l "$state/postgres.log" -w start
  fi
}
case "$command" in
  init)
    # init never adopts or modifies a preexisting cluster.
    if [ -e "$data" ]; then echo "PostgreSQL data already exists at $data. Use start-db or migrate." >&2; exit 1; fi
    node ops/init-secrets.mjs
    mkdir -p "$state" "$PGHOST"
    chmod 700 "$state" "$PGHOST"
    initdb --encoding=UTF8 --locale=C --auth=scram-sha-256 --username="$PGUSER" --pwfile="$PGPASSWORD_FILE" -D "$data"
    # Persist the socket configuration so subsequent restarts use the same endpoint.
    case "$PGHOST" in *"'"*|*\\*) echo "Unsupported socket directory" >&2; exit 2;; esac
    case "$PGPORT" in ''|*[!0-9]*) echo "Invalid KAI_PGPORT" >&2; exit 2;; esac
    echo "unix_socket_directories = '$PGHOST'" >> "$data/postgresql.conf"
    echo "listen_addresses = '127.0.0.1'" >> "$data/postgresql.conf"
    echo "port = $PGPORT" >> "$data/postgresql.conf"
    start_db
    export PGPASSWORD="$(cat "$PGPASSWORD_FILE")"
    createdb kai_studio
    POSTGRES_USER=$PGUSER POSTGRES_DB=$PGDATABASE PG_APP_PASSWORD_FILE="$secrets/app_password" sh ops/init-db.sh
    unset PGPASSWORD
    exec npm run migrate
    ;;
  start-db) start_db;;
  stop-db) exec pg_ctl -D "$data" -m fast -w stop;;
  migrate) exec npm run migrate;;
  psql) export PGPASSWORD="$(cat "$PGPASSWORD_FILE")"; exec psql -X "$@";;
  admin) exec node backend/set-admin.mjs "$@";;
  import-sqlite) exec node backend/import-sqlite.mjs "$@";;
  backup) exec ops/backup.sh;;
  backup-loop)
    while :; do ops/backup.sh; sleep "${BACKUP_INTERVAL_SECONDS:-86400}"; done;;
  restore) exec ops/restore.sh "$@";;
  api|worker|ai)
    export PGUSER=kai_app PGPASSWORD_FILE="$secrets/app_password"
    export OTP_SECRET_FILE="$secrets/otp_secret"
    if [ "$command" = worker ]; then exec node backend/worker.mjs; fi
    if [ "$command" = ai ]; then
      mkdir -p "$state/ai-model-cache"
      export HF_HOME="${HF_HOME:-$state/ai-model-cache}"
      exec python3 backend/ai_service.py
    fi
    # Use native.env to override these defaults.
    exec node --env-file-if-exists="$DOTENV_CONFIG_PATH" --import ./ops/local-defaults.mjs server.mjs
    ;;
  *) echo "Usage: ops/local.sh {init|start-db|stop-db|migrate|api|worker|ai|psql|admin UUID|import-sqlite PATH|backup|backup-loop|restore ARCHIVE NEW_DB}" >&2; exit 2;;
esac
