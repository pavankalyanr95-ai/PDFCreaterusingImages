#!/bin/bash
set -euo pipefail

JWT_SECRET="$(cat /run/secrets/onlyoffice_jwt_secret)"
if [ "${#JWT_SECRET}" -lt 32 ]; then
  echo "ONLYOFFICE JWT secret must contain at least 32 characters." >&2
  exit 1
fi
export JWT_SECRET
exec /app/ds/run-document-server.sh
