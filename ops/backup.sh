#!/bin/sh
set -eu
umask 077
if [ -n "${PGPASSWORD_FILE:-}" ]; then PGPASSWORD=$(cat "$PGPASSWORD_FILE"); export PGPASSWORD; fi
dir=${BACKUP_DIR:?Set BACKUP_DIR to a private directory}
days=${BACKUP_RETENTION_DAYS:-14}
case "$days" in ''|*[!0-9]*|0) echo "Invalid BACKUP_RETENTION_DAYS" >&2; exit 1;; esac
mkdir -p "$dir"
tmp=$(mktemp "$dir/.kai-dump.XXXXXXXX")
trap 'rm -f "$tmp"' EXIT
trap 'exit 1' HUP INT TERM
pg_dump -Fc --no-acl --no-owner -f "$tmp" "${PGDATABASE:-kai_studio}"
pg_restore --list "$tmp" >/dev/null
name=kai_studio-$(date -u +%Y%m%dT%H%M%SZ)-${tmp##*.}.dump
mv "$tmp" "$dir/$name"
find "$dir" -maxdepth 1 -type f -name 'kai_studio-????????T??????Z-*.dump' -mtime "+$days" -delete
echo "Backup complete: $name"
