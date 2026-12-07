#!/bin/sh
set -eu
# Compose can pass the raw database secret; Node URI-encodes it before connecting.
if [ -n "${POSTGRES_HOST:-}" ] && [ -z "${DATABASE_URL:-}" ]; then
  DATABASE_URL="$(node -e 'const e = process.env; const enc = encodeURIComponent; process.stdout.write("postgresql://" + enc(e.POSTGRES_USER) + ":" + enc(e.POSTGRES_PASSWORD) + "@" + e.POSTGRES_HOST + ":" + (e.POSTGRES_PORT || "5432") + "/" + enc(e.POSTGRES_DB))')"
  export DATABASE_URL
fi
exec "$@"
