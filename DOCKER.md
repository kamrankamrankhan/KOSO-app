# Docker

## Deploy / update (recommended)
Removes the **old Postgres volume + app data volume**, rebuilds, applies the new schema, and wipes runtime sessions:

```bash
npm run deploy
# same as: docker compose down -v && WIPE_DATA_ON_START=1 docker compose up --build -d
```

- App: http://localhost:3000
- Admin: http://localhost:3000/dashboard (default password `admin123`)
- Postgres: `localhost:55432` (`postgres` / `postgres` / `webscm`)

On every app start (default), the container also:
1. Runs `prisma db push --accept-data-loss` (schema update)
2. Clears old `CodeSession` / `OtpCode` / etc. rows
3. Resets `data/demo-sessions.json` and `data/oauth-users.json`

`profile.json` is kept. Set `WIPE_DATA_ON_START=0` in `.env` or compose if you want sessions to survive restarts.

## Full stack without wiping volumes
```bash
docker compose up --build
```

## Postgres only (recommended while developing locally)
```bash
docker compose -f docker-compose.postgres.yml up -d
npx prisma generate
npx prisma db push
npm run dev
```

Make sure `.env` has:
```
DATABASE_URL="postgresql://postgres:postgres@localhost:55432/webscm?schema=public"
```

## Stop
```bash
docker compose down
# or
docker compose -f docker-compose.postgres.yml down
```

## Manual reset (remove old database volumes only)
```bash
docker compose down -v
npm run db:wipe   # local process, if app is running outside Docker
```
