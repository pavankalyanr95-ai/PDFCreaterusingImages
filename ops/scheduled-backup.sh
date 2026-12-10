#!/bin/sh
set -eu
seconds=${BACKUP_INTERVAL_SECONDS:-86400}
case "$seconds" in ''|*[!0-9]*|0) echo "Invalid BACKUP_INTERVAL_SECONDS" >&2; exit 2;; esac
while :; do
  /ops/backup.sh
  sleep "$seconds"
done
