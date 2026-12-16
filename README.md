# Parivaar

Multi-apartment community management platform. Product requirements are in
[documentation/PRD.md](documentation/PRD.md).

## Layout

```text
apps/
  api/           NestJS backend (REST)
  admin-web/     Apartment admin dashboard (Next.js)
  super-admin/   Parivaar super admin dashboard (Next.js)
  mobile/        Resident app (React Native + Expo)
packages/
  shared-types/  Domain types shared by every app
  validation/    Zod schemas for API input
  api-client/    Typed HTTP client
  design-tokens/ Colours, spacing and type scale
  shared-config/ Permissions, statuses and app constants
documentation/   PRD and technical notes
infrastructure/  Deployment notes and IaC (to be filled)
```

## Requirements

- Node.js 22 or newer
- npm 10 or newer

## Setup

```bash
npm install
npm run build:packages
```

Start the database in one terminal, then create the tables:

```bash
npm run db:dev           # local PostgreSQL on 127.0.0.1:5432
npm run db:setup         # apply migrations and seed 4 apartments (second terminal)
```

## Run

```bash
npm run db:dev           # PostgreSQL 17 on 127.0.0.1:5432, data in apps/api/.pgdata
npm run dev:api          # http://127.0.0.1:4000/api/v1/health
npm run dev:admin        # http://127.0.0.1:3000
npm run dev:super-admin  # http://127.0.0.1:3001
npm run dev:mobile       # Expo dev server
```

## Pages

| Path | What it is |
| --- | --- |
| `/` | Public page: features, how it works, sign-in links |
| `/login` | Sign in, or create an account with name, apartment, Gmail, WhatsApp and password |
| `/dashboard` | Resident home. Sends you to `/login` when you are not signed in. |
| `/dashboard/complaints` | Complaints list, with a new-complaint form and detail pages |
| `/dashboard/bill` | Maintenance bill, payment and past bills |
| `/dashboard/notifications` | Complaint, bill, notice and event updates |
| `/dashboard/profile` | Profile, my flats, family members, payment history |
| `/dashboard/settings` | Alerts, language and privacy |
| `/dashboard/help` | Questions and committee contact |
| `/dashboard/events`, `/workers`, `/documents`, `/visitors` | Community pages |
| `/admin` | Apartment admin console for the signed-in user |
| `/admin/residents`, `/complaints`, `/bills`, `/towers`, `/invites` | Resident, complaint, bill, flat and invite pages |
| `/admin/roles`, `/announcements`, `/events`, `/workers`, `/documents` | Committee pages |
| `/admin/visitors`, `/subscription`, `/audit`, `/settings`, `/help` | Account and oversight pages |

The demo account is `asha@gmail.com` with password `parivaar123`.

The super admin app (`http://127.0.0.1:3001`) has a demo login, a platform
overview, communities, create community, administrators, subscriptions, payments,
monitor, support, reports, audit log and global settings. It is a demo console:
it does not check a platform account on the API.

All pages use sample data, as the design file says. The API stores accounts and
sessions; complaints, bills and community data are demo rows in the UI.

## Sign in and sign out

- `POST /api/v1/auth/register` creates the user and starts a session.
- `POST /api/v1/auth/login` checks the Gmail address and password.
- `GET /api/v1/auth/me` returns the signed-in user.
- `POST /api/v1/auth/logout` ends the session and clears the cookie.

Passwords are hashed with scrypt. The session is a random token in an HttpOnly
cookie and in the `Session` table. The browser calls `/api/v1` on the web app, and
Next forwards those calls to the API, so the cookie stays on one host.

## Database

The API uses PostgreSQL and Prisma. Tables are in
`apps/api/prisma/schema.prisma`: `Apartment`, `User` and `Session`.
Every table has indexes on the columns used for lookups and joins.

Local database, no Docker and no install:

```bash
npm run db:dev      # PostgreSQL 17, UTF-8, port 5432, kept in apps/api/.pgdata
```

Other commands:

- `npm run db:setup` applies all migrations and seeds the demo data.
- `npm run db:seed` seeds again. It is safe to run more than once.
- `npm run db:migrate:dev -w @parivaar/api -- --name your_change` makes a new migration after a schema edit.
- `npm run db:migrate -w @parivaar/api` applies migrations in production. It never creates them.
- `npm run dev -w @parivaar/api -- db:studio` opens Prisma Studio.

This project does not use Docker. In production, install PostgreSQL 17 on the
server (or use a managed PostgreSQL), and set `DATABASE_URL` to it. The API stops
at start-up when `NODE_ENV=production` and `DATABASE_URL` is missing.
See [infrastructure/README.md](infrastructure/README.md) for the server steps,
and [infrastructure/supabase.md](infrastructure/supabase.md) for Supabase.

Supabase needs two URLs: `DATABASE_URL` (transaction pooler, port 6543) for the
API, and `DIRECT_URL` (session pooler, port 5432) for migrations. The API reads
`apps/api/.env` at start-up.

Useful database commands:

- `npm run db:check` shows if the database is reachable and which migrations are pending.
- `npm run db:migrate` applies the migrations.

Migration files are in `apps/api/prisma/migrations` and go into git.

## Open the app on a phone

1. Install **Expo Go** from Google Play or the App Store. The version must support
   Expo SDK 58.
2. Connect the phone to the same Wi-Fi as this computer.
3. Start the dev server and keep it open:

   ```bash
   npm run dev:mobile
   ```

4. Scan the QR code in the terminal. On Android, scan it inside Expo Go. On iOS,
   scan it with the Camera app.
5. If the phone cannot reach the computer, run `npx expo start --tunnel` inside
   `apps/mobile` instead.

To see the same app in a browser, run:

```bash
npm run web -w @parivaar/mobile
```

The resident app has these screens: splash, sign in with username and password,
create account, onboarding (apartment, email, phone), email code, home, complaints
list, new complaint, complaint detail, maintenance bill, payment history, events,
workers, documents, visitors, notifications, profile, my flats, family members,
settings and help.

Sign-in uses Supabase Auth. See
[infrastructure/supabase-auth.md](infrastructure/supabase-auth.md) for the flow
and the dashboard steps. Without Supabase keys the app runs in demo mode.

## Check

```bash
npm run typecheck
npm run build
```

## Design

The colours, type and shapes follow the supplied"Parivaar UI UX Design" file:
cream `#F5F2EA`, ink `#141414`, orange `#FF6A33`, lavender `#B7A5FF`, lime
`#CDEB6C`, sky `#ACCBFF` and sun `#FFC45C`. Headings use Bricolage Grotesque and
body text uses Plus Jakarta Sans. Tokens are in `packages/design-tokens`.
The logo mark is in `apps/admin-web/components/logo.tsx` and the app icon is
`apps/admin-web/app/icon.svg`.

The attachment was cut at 1 MB, so its "Admin pages 1 to 4" page was not readable.
The apartment admin and super admin pages follow the same design system and the
screen list in the readable part of the file. They are not copied from those
missing frames.

## Decisions taken for the scaffold

Section 14 of the PRD is open. These defaults apply until you change them:

1. Pricing: subscription per apartment.
2. Joining: invite code plus admin approval.
3. Maintenance charges: per flat.
4. Payments: settled to each apartment's own account. Razorpay is the first
   gateway. Cashfree is a later option.
5. Worker profiles: created by apartment admins. Workers cannot self-edit yet.
6. Resident home screen: not configurable by admins in the MVP.
7. Languages: English only in the first release.
8. Complaint SLA: no automatic escalation in the MVP.
9. Plans: one plan for the MVP, feature limits are not enforced yet.

## Backend API (NestJS + Prisma)

Base path: `/api/v1`. All routes except `/health`, `/apartments`, and `/auth/*` need either a Supabase access token (`Authorization: Bearer ...`, phone app) or the `parivaar_session` cookie (web).

Main routes:

- `auth`: register, login, logout, me, lookup (username to email), sync (Supabase), supabase/signout
- `me`: profile, settings, flats, notifications, visitors, family, lost and found, support tickets
- `complaints`: list, create, detail, status/priority/assign (admin), notes/comments
- `invoices` and `payments`: list, create invoice (admin), create payment, confirm payment (Razorpay order and signature check when keys are set, manual mode without keys)
- `announcements`, `events` (register/cancel), `documents`
- `workers` (list, detail, recommend, report, admin CRUD)
- `amenities` (list, update, bookings, cancel, approve guest room)
- `daily-help`: staff, attendance, salary, notices
- `parcels`: list, record, collect with 4-digit code
- `essentials`: vendors, subscriptions, pause/resume/cancel, orders, missed delivery
- `admin` (role `admin` or `super_admin`): overview, residents/invite/approve, towers, flats, roles, committee, reports, apartment, worker reports
- `super` (role `super_admin`): overview, apartments, admins, users, plans, tickets, worker reports, reports, audit

Roles are `resident`, `admin`, `super_admin`. Residents only see their own data; admins see their apartment; super admins see all apartments.

Production notes:

- In production (`NODE_ENV=production`) the API runs `prisma migrate deploy` at startup. Set `RUN_MIGRATIONS=false` to turn this off.
- Set `DATABASE_URL` (transaction pooler, port 6543) and `DIRECT_URL` (session pooler, port 5432) on the host.
- Set `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, and `RAZORPAY_WEBHOOK_SECRET` to take real payments. Without keys, payments use manual mode.
- Seed accounts (run `npm run db:seed` once): `asha@gmail.com` / `parivaar123` (admin), `super@parivaar.app` / `parivaar123` (super admin), `priya@parivaar.app` / `parivaar123` (resident).
