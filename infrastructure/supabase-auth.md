# Sign-in with Supabase Auth

The phone app uses Supabase Auth. Supabase holds the password and sends the
email code. The API holds the profile: username, apartment, email and phone.

## The flow

```
1. Sign in screen        username + password
2. Onboarding screen     apartment, email, phone
3. Supabase signup       email + password + user data
4. Supabase email code   6 digits to the email address
5. Verify screen         code -> Supabase session
6. API /auth/sync        profile created, linked to the Supabase user id
7. Home screen
```

Next sign-in: username + password only. The app asks the API for the email of
that username, then gives the email and password to Supabase.

Supabase Auth has no username login, so the username lives in our `User` table.
This is also the reason the first screen is username + password: the email
address arrives in step 2, and it becomes the Supabase identity.

## What the code does

| Piece | Where |
| --- | --- |
| Supabase calls (signup, email code, password sign-in) | `apps/mobile/src/auth.ts` |
| Three auth screens | `apps/mobile/src/screens/auth.tsx` |
| `POST /auth/lookup` returns the email for a username | `apps/api/src/auth/auth.controller.ts` |
| `POST /auth/sync` verifies the token and creates the profile | same file, `auth.service.ts` |
| `User.authId`, `username`, `phone`; `passwordHash` nullable | `apps/api/prisma/schema.prisma` |

The API does not trust the app. It sends the Supabase access token to
`/auth/v1/user` and uses the email and user id from the reply. The apartment in
the signup data is checked against the apartment table.

## What you must do by hand

### 1. Copy the project keys

Supabase Dashboard > **Settings > API Keys** (or the **Connect** button):

- **Project URL** goes into `SUPABASE_URL` (API) and `EXPO_PUBLIC_SUPABASE_URL` (app).
- **Publishable key** (`sb_publishable_...`) goes into `SUPABASE_ANON_KEY` (API) and `EXPO_PUBLIC_SUPABASE_ANON_KEY` (app). If you only see the old **anon** key on the **Legacy API Keys** tab, that key also works.
- New projects do not show an anon key. If the **Publishable and secret API keys** tab has a **Create new API keys** button, click it first.

Never put the **secret key** (`sb_secret_...`) or the **service_role** key in the app. They skip every rule.

### 2. Turn on email sign-in and turn off the confirm link

Dashboard > **Authentication > Providers > Email**:

- Enable the email provider.
- Turn **Confirm email** off. Our 6-digit code confirms the email instead.
  Two emails for one signup confuse users.

### 3. Put the 6-digit code in the email

Dashboard > **Authentication > Email Templates > Magic Link**.

Replace the default `{{ .ConfirmationURL }}` link with the code. A production
ready template that matches the app style lives in
`infrastructure/email-template-magic-link.html`. Open that file, copy all of it,
and paste it into the Magic Link template box. Save.

The important part is `{{ .Token }}`: without it the email has only a link, and
the user cannot type a code. This step is required.

If you only want the bare version:

```html
<h2>Your Parivaar code</h2>
<p>Type this code in the app: <strong style="font-size:24px">{{ .Token }}</strong></p>
<p>It expires in 10 minutes. Do not share it.</p>
```

### 4. Add real email sending (SMTP)

The built-in Supabase email sender is for testing only: a few messages per hour
and only to project members. For real residents, set
**Authentication > SMTP Settings** with Resend, Amazon SES or Postmark.
Use a sender like `no-reply@your-domain.com` and verify the domain.

### 5. Set the rate limits

Dashboard > **Authentication > Rate Limits**:

- Email OTP: 60 seconds between sends per email address.
- Sign-ups: 30 per hour per IP.
- Emails per hour: match your SMTP plan.

### 6. Check the redirect URL

Dashboard > **Authentication > URL Configuration**: set **Site URL** to your
web domain. Codes do not need a redirect, but Supabase blocks some actions
without a valid site URL.

## API env values

`apps/api/.env`:

```dotenv
SUPABASE_URL=https://PROJECT_REF.supabase.co
SUPABASE_ANON_KEY=eyJ...
```

`apps/mobile/.env` (copy `apps/mobile/.env.example`):

```dotenv
EXPO_PUBLIC_SUPABASE_URL=https://PROJECT_REF.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=eyJ...
EXPO_PUBLIC_API_URL=https://your-domain.com/api/v1
```

On a real phone, `127.0.0.1` is the phone itself. Use the computer's LAN address
in development, and the HTTPS domain in production.

Without these keys the app runs in **demo mode**: the screens work, but no
request leaves the phone. A small "Demo mode" pill shows on the sign-in screen.

## Test after setup

```bash
npm run db:migrate                  # adds authId, username, phone
npm run build -w @parivaar/api
npm run start -w @parivaar/api
```

1. Open the app, create an account with a real email address you can read.
2. The email must show a 6-digit code.
3. Type the code. You should reach the home screen.
4. Close the app, open it, sign in with the same username and password.
5. In Supabase Dashboard > Authentication > Users, the user must be listed and
   its email confirmed.

## Notes and limits

- The password is checked by Supabase only. `User.passwordHash` stays empty for
  these accounts. Web sign-in with a password still works for older accounts.
- `/auth/lookup` tells a caller if a username exists. Add a rate limit before
  you open the app to the public.
- Sessions are kept in memory in the app today. Add `expo-secure-store` to keep
  the user signed in after a restart. Tokens in memory are lost on close.
- A user can join any apartment by its id at signup. Add an invite code or an
  admin approval step before you allow public signups.
- Supabase Auth sends the code to the email. Phone OTP needs a paid SMS
  provider and is not part of this flow.
- Deleting a Supabase user does not delete the `User` row. Add a delete route
  that removes both, for the app store data-deletion requirement.
