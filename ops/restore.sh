#!/bin/sh
set -eu
if [ "$#" != 2 ]; then echo "Usage: restore.sh ARCHIVE NEW_DATABASE" >&2; exit 2; fi
archive=$1
target=$2
case "$target" in ''|*[!a-z0-9_]*|[0-9]*|kai_studio|template0|template1|postgres) echo "Choose a new lowercase recovery database name." >&2; exit 2;; esac
if [ -n "${PGPASSWORD_FILE:-}" ]; then PGPASSWORD=$(cat "$PGPASSWORD_FILE"); export PGPASSWORD; fi
pg_restore --list "$archive" >/dev/null
# createdb rejects an existing name. Restore is atomic and never switches the application.
createdb --template=template0 "$target"
pg_restore --exit-on-error --single-transaction --no-owner --no-acl -d "$target" "$archive"
echo "Restored into $target"
