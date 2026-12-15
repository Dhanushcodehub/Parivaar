# Supabase database

This project uses Supabase only as a managed PostgreSQL database. The API talks
to it with Prisma. We do not use the Supabase JavaScript client, Supabase Auth,
Realtime or Storage, so there is no Row Level Security to set up.

```
Phone app / web  ──►  API (NestJS)  ──►  Supabase Postgres
                         Prisma
```

## What is already done in the code

- `apps/api/prisma/schema.prisma` has `url = env("DATABASE_URL")` and
  `directUrl = env("DIRECT_URL")`. Supabase needs two URLs: the transaction
  pooler for queries and the session pooler for migrations.
- `apps/api/.env` has both variables, set to the local database.
- `.env.example` has a Supabase example for both strings.
- The API loads `apps/api/.env` at start-up
  (`node --env-file-if-exists=.env dist/main.js`).
- `npm run db:check` shows if the database is reachable and which migrations
  are pending.
- `npm run db:migrate` applies the migrations to the database.
- The migration files in `apps/api/prisma/migrations` are ready to deploy.

## What you must do by hand

You need an account and a project in your name. I cannot create them for you.

1. Go to https://supabase.com and sign up.
2. Click **New project**. Choose a region near your users (for India:
   `ap-south-1` Mumbai, or `ap-southeast-1` Singapore).
3. Save the **database password** you type. It is shown only once.
4. Wait until the project status is **Active** (about 2 minutes).
5. Open **Project Settings > Database > Connect** (or the **Connect** button at
   the top) and copy two strings: **Transaction pooler** and **Session pooler**.
6. Delete nothing. Keep the default database `postgres`.

## Step 1: put the two strings in the API env file

Open `apps/api/.env` and replace both database lines:

```dotenv
# Runtime: transaction pooler, port 6543, pgbouncer=true, connection_limit=1
DATABASE_URL="postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"

# Prisma CLI: session pooler, port 5432
DIRECT_URL="postgresql://postgres.PROJECT_REF:PASSWORD@aws-0-REGION.pooler.supabase.com:5432/postgres"
```

Rules:

- The user name is `postgres.PROJECT_REF`, not only `postgres`.
- If your password has `@`, `#`, `/` or `:`, replace each one with its URL code
  (`@` is `%40`, `#` is `%23`, `/` is `%2F`, `:` is `%3A`). Or set a password
  with letters and numbers only.
- Keep the quotes. The `&` and `?` characters break shell parsing without them.
- Do not use the direct host `db.PROJECT_REF.supabase.co:5432` on IPv4 networks.
  It works only over IPv6. The session pooler works over IPv4.
- On your own server (PM2 or systemd) you can also use the session pooler for
  both variables. On serverless platforms use the transaction pooler for
  `DATABASE_URL`.
- Do not put these strings in the Next apps or in the phone app.

## Step 2: check the connection

```bash
npm run db:check
```

Expected: `Database schema is up to date!` or a list of pending migrations.

If it fails, see the errors at the end of this page.

## Step 3: create the tables

```bash
npm run db:migrate
```

This runs `prisma migrate deploy` with `DIRECT_URL`. It creates `Apartment`,
`User`, `Session` and the migration history table.

## Step 4: add the first account (optional)

```bash
npm run db:seed
```

Run this once on a new database. It adds 4 sample apartments and the demo user
`asha@gmail.com` / `parivaar123`. Do not run it again on real data, because it
adds demo rows.

## Step 5: start the API and test

```bash
npm run build -w @parivaar/api
npm run start -w @parivaar/api
```

Then:

```bash
curl http://127.0.0.1:4000/api/v1/health
curl -i -X POST http://127.0.0.1:4000/api/v1/auth/login \
  -H 'content-type: application/json' \
  -d '{"email":"asha@gmail.com","password":"parivaar123"}'
```

The login must return `201` and a `Set-Cookie` header.

## Step 6: settings in the Supabase dashboard

Do these once, in the dashboard:

- **Authentication > Providers**: turn off email sign-up. The app uses its own
  auth. This stops strangers from making Supabase Auth users.
- **Project Settings > Database > Connection pooling**: keep transaction mode
  enabled. It is on by default.
- **Project Settings > Database > Backups**: check the daily backup setting of
  your plan. Free projects have no automatic backups.
- **Project Settings > API > Exposed tables**: nothing to do. We never call the
  Supabase REST API, so the tables are not exposed.
- **Usage**: watch the database size and the connection count on the free plan.

## Step 7: backups

Free plans have no backups. Add your own daily dump from any machine that can
reach the database:

```bash
pg_dump "$DIRECT_URL" -Fc -f parivaar-$(date +%F).dump
```

Test a restore before you go live:

```bash
pg_restore -d "$DIRECT_URL" --clean --if-exists parivaar-2026-12-14.dump
```

## Troubleshooting

| Message | Cause | Fix |
| --- | --- | --- |
| `P1001: Can't reach database server` | Direct host over IPv4, or wrong region | Use the session pooler host (`*.pooler.supabase.com`) |
| `bouncer config error` or a hung migrate | Migrations on port 6543 | Put the 5432 string in `DIRECT_URL` |
| `prepared statement "s0" already exists` | Transaction pooler with prepared statements | Add `pgbouncer=true` to `DATABASE_URL` |
| `MaxClientsInSessionMode` | Too many session connections | Use the transaction pooler for `DATABASE_URL` |
| `password authentication failed` | Password changed, or special characters | Reset the password and URL-encode it |
| `P2021: table does not exist` | Migrations not applied | Run `npm run db:migrate` |
| `Environment variable not found: DIRECT_URL` | Missing variable | Add `DIRECT_URL` to `apps/api/.env` |

## Limits to know

- Free plan: 500 MB database, pauses after 1 week with no activity.
- Free plan: direct and pooler connections are limited. Keep
  `connection_limit=1` for the API unless you measure a need for more.
- The free plan allows 2 projects. Use one for staging and one for production,
  or upgrade.

## Going live checklist

- [ ] Supabase project created in the right region
- [ ] `DATABASE_URL` and `DIRECT_URL` set in `apps/api/.env`
- [ ] `npm run db:check` passes
- [ ] `npm run db:migrate` passes
- [ ] `npm run db:seed` run once (only on a demo database)
- [ ] API login returns 201
- [ ] `COOKIE_SECURE=true` and `WEB_ORIGIN=https://your-domain.com` on the server
- [ ] Backups on and one restore tested
