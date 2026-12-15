# Infrastructure

This folder holds deployment assets. Nothing is deployed yet.

This project does not use Docker. Services run directly on the server, managed
by PM2. PostgreSQL is installed on the server or comes from a managed provider.
For a hosted database, see [supabase.md](supabase.md). For sign-in with
Supabase Auth, see [supabase-auth.md](supabase-auth.md).

## Local services

```bash
npm run db:dev      # PostgreSQL 17 on 127.0.0.1:5432, data in apps/api/.pgdata
```

Redis is not needed yet. When jobs and caching start, install Redis on the
server with `apt install redis-server`.

## Production layout on one Linux server

```text
Nginx (ports 80 and 443, HTTPS)
  ├── /            ──► Next.js admin web on 127.0.0.1:3000
  ├── /super-admin ──► Next.js super admin on 127.0.0.1:3001
  └── /api         ──► NestJS API on 127.0.0.1:4000
PostgreSQL 17 on 127.0.0.1:5432
```

## Server steps

1. Create an Ubuntu 24.04 server with 2 GB RAM or more.
2. Point your domain at the server IP.
3. Install Node.js 22, PostgreSQL 17, Nginx and PM2.
4. Create the database and a user that owns it.
5. Clone the repo to `/srv/parivaar`.
6. Run `npm ci`, `npm run build:packages`, `npm run build`.
7. Set the env file `/srv/parivaar/.env` with `NODE_ENV=production`,
   `DATABASE_URL`, `COOKIE_SECURE=true`, `API_BASE_URL` and `WEB_ORIGIN`.
8. Run `npm run db:migrate` to apply migrations. Use `npm run db:seed` only once,
   for the first setup.
9. Start the API and both web apps with PM2 (`pm2 start ... && pm2 save`).
10. Add the Nginx site file, then get a certificate with `certbot`.
11. Add a cron job for daily `pg_dump` backups to another disk or bucket.
12. Test a restore before you go live.

## Checks after deploy

- `https://your-domain/` shows the public page.
- `https://your-domain/login` signs in with the demo account.
- `https://your-domain/api/v1/health` returns `{"status":"ok"}`.
- A wrong password returns 401 and does not set a cookie.

## Planned pieces, from the PRD

- Environments: dev, staging, production.
- Redis for jobs and rate limits.
- S3 bucket for private documents.
- GitHub Actions for typecheck, build, migrate and deploy.
- Sentry and OpenTelemetry.
- Daily database backups and a monthly restore test.

## Database

Schema: `apps/api/prisma/schema.prisma`.
Migrations: `apps/api/prisma/migrations` (in git).
Production applies them with `npm run db:migrate`, which runs `prisma migrate deploy`.
