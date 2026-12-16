# Health Tracker

Health Tracker manages daily logs, lab results, documents, checklists, calendar events, and general health insights. Each user signs in with their own account and sees only their own data. It runs on the AWS Amplify backend (managed Postgres, auth and data API).

The app's insights are general information only—not medical advice or a substitute for care from a qualified health professional.

## Features

- Email + username + password accounts (self sign-up)
- Per-user data: every row is owned by one user and protected by row-level security
- The first account created becomes the admin. Admins can disable/enable accounts and grant or revoke admin, but cannot read other users' health data
- Configurable dashboard, daily logs, lab trends, calendar, document uploads (up to 8 MB each), checklists
- JSON export/import of your data; uploaded documents are not included

## Architecture

| Piece | Service |
| --- | --- |
| Hosting | Amplify Hosting (Vite build in `dist/`) |
| Login | Amplify backend auth (email + password) |
| Data | Amplify backend Postgres, accessed through the data API with row-level security |
| Schema | SQL files in `migrations/`, applied on every deployment |
| Admin | `profiles` table with `is_admin` / `enabled` flags, enforced by RLS policies |

## Deploy

1. Push this repo to the branch your Amplify app deploys from. Each deployment applies new files in `migrations/`.
2. Open the deployed site right away and choose **Create an account**. The first account created becomes the admin and sees an **Admin** tab.
3. Everyone else can sign up; the admin can disable accounts from the **Admin** tab. A disabled user can still sign in but cannot read or save data.

If the app has no backend yet, add one first (see the Amplify docs: *Add or remove a backend*). `amplify.jsonc` holds the app name, build settings, and auth settings.

## Run locally

Requires Node.js 24+, Docker or Finch, and the AWS CLI v2 (`aws amplifygen3`).

```sh
npm install
aws amplifygen3 local run   # starts the local backend, applies migrations, and runs the dev server
```

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend (needs `AMPLIFY_BACKEND_URL` and `AMPLIFY_BACKEND_PUBLISHABLE_KEY`) |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the frontend build |

## Project layout

```text
src/
  components/  React UI, organized by feature (admin, auth, calendar, dashboard, views)
  backend/     Backend client, session/admin helpers, persistence hooks
  domain/      Data models, health insights, and milestones
  App.tsx      Sign-in gate and application composition
migrations/    SQL tables, grants and row-level security policies
amplify.jsonc  App name, build settings and auth settings
```

## CI

The GitHub Actions workflow runs on pushes, pull requests, and manual dispatch. It installs dependencies from the public npm registry, runs `npm run build`, and uploads `dist/` as the `health-tracker-frontend` artifact; it does not deploy the app.
