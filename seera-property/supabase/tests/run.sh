#!/usr/bin/env bash
# Runs the SQL privacy tests against a throwaway local Postgres cluster.
set -euo pipefail
cd "$(dirname "$0")/../.."
PGBIN="${PGBIN:-$(ls -d /usr/lib/postgresql/*/bin 2>/dev/null | sort -V | tail -1)}"
TMP="$(mktemp -d)"
PORT=54329
cleanup() { "$PGBIN/pg_ctl" -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
RUNAS=()
if [ "$(id -u)" = 0 ]; then chown -R postgres "$TMP"; RUNAS=(runuser -u postgres --); fi
"${RUNAS[@]}" "$PGBIN/initdb" -D "$TMP/data" -U postgres -A trust >/dev/null
"${RUNAS[@]}" "$PGBIN/pg_ctl" -D "$TMP/data" -o "-k $TMP -p $PORT -c listen_addresses=''" -w start >/dev/null
PSQL=(psql -h "$TMP" -p $PORT -U postgres -v ON_ERROR_STOP=1 -q -X)
"${PSQL[@]}" -c 'create database t' postgres
for f in supabase/tests/stub_supabase.sql supabase/migrations/*.sql supabase/tests/privacy.sql; do
  "${PSQL[@]}" -d t -f "$f"
done
echo "ALL SQL TESTS PASSED"
