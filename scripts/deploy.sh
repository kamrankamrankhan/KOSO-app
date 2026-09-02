#!/usr/bin/env sh
# Rebuild the stack and remove old Docker volumes (Postgres + /app/data).
set -e

cd "$(dirname "$0")/.."

echo "Stopping stack and removing old database volumes..."
docker compose down -v

echo "Building and starting with a fresh database..."
WIPE_DATA_ON_START=1 docker compose up --build -d

echo "Deploy complete. App: http://localhost:3000"
