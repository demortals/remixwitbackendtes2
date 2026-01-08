# Backend + Postgres + Domain Setup (VPS)

This repo is a Vite + React frontend. A Node/Express + Prisma + Postgres backend is included in `/server`.

## Local dev (fast path)

1) Install deps
- Frontend: `npm install`
- Backend: `cd server && npm install`

2) Start Postgres (Docker)
- From repo root: `docker compose up -d db`

3) Configure backend env
- `cd server`
- `cp .env.example .env`
- Set `DATABASE_URL` to `postgresql://app:app_password_change_me@localhost:5432/appdb`
- Set `JWT_SECRET` to a long random string
- Add your `OXAPAY_MERCHANT_KEY`, `MAILEROO_API_KEY`, `MAILEROO_FROM_EMAIL` as needed

4) Run migrations + start backend
- `cd server`
- `npx prisma migrate dev --name init`
- `npm run dev`

5) Start frontend (points to `/api` by default)
- From repo root: `npm run dev`

## Production (Docker Compose)

1) Edit `docker-compose.yml`
- Change `POSTGRES_PASSWORD`
- Change `JWT_SECRET`
- Add OxaPay + Maileroo keys

2) Run:
- `docker compose up -d --build`

Your site will be available on port 80.

## Domain + HTTPS (recommended)

Option A (simple): put Cloudflare in front and set SSL to Full/Strict.

Option B (server-side): run Caddy on the VPS and proxy to `web:80`.
Example Caddyfile:

```
yourdomain.com {
  reverse_proxy localhost:80
}
```

Then point your DNS A record to your VPS IP.

## Security notes

- Do NOT put OxaPay/Maileroo/EasyPost keys in `VITE_...` vars.
- All sensitive keys belong in `/server/.env` only.
- Rotate keys if you ever committed them.
