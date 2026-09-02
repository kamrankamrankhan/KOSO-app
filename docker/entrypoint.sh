#!/bin/sh
set -e

echo "Waiting for database and applying schema..."
i=0
until npx prisma db push --accept-data-loss --skip-generate; do
  i=$((i + 1))
  if [ "$i" -ge 30 ]; then
    echo "Database not ready after 30 attempts."
    exit 1
  fi
  echo "Retrying Prisma db push ($i/30)..."
  sleep 2
done

# Remove old runtime data when updating / redeploying the server.
# Set WIPE_DATA_ON_START=0 to keep existing sessions across restarts.
if [ "${WIPE_DATA_ON_START:-1}" = "1" ]; then
  echo "Removing old database rows and session files..."
  node scripts/wipe-runtime-data.mjs
fi

echo "Starting Next.js on :3000..."
exec node server.js
