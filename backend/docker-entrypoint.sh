#!/bin/sh
set -e
# Apply database migrations before starting (safe to run on every start).
if [ "${MEDUSA_RUN_MIGRATIONS:-true}" = "true" ]; then
  npx medusa db:migrate
fi
exec "$@"
