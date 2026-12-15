# Health Tracker

Health Tracker manages daily logs, lab results, documents, checklists, calendar events, and general health insights. Each user signs in with their own account and sees only their own data. It runs on AWS Amplify Gen 2.

The app's insights are general information only—not medical advice or a substitute for care from a qualified health professional.

## Features

- Email + username + password accounts (self sign-up with email confirmation, password reset)
- Per-user data: records live in DynamoDB scoped to the owner, documents in S3 under the user's own path
- Admin role: list users, disable/enable accounts, grant or revoke admin. Admins cannot read other users' health data
- Configurable dashboard, daily logs, lab trends, calendar, document uploads, checklists
- JSON export/import of your data; uploaded documents are not included

## Architecture

| Piece | Service |
| --- | --- |
| Hosting | Amplify Hosting (Vite build in `dist/`) |
| Login | Cognito user pool (email login, required username, `admin` group) |
| Data | AppSync + DynamoDB (`Doc` model, owner-only) |
| Files | S3 (`files/{identity}/*`, owner-only) |
| Admin actions | Lambda `admin-users`, callable only by the `admin` group |
| Default admin | Lambda `post-confirmation` adds the user who confirms `ADMIN_EMAIL` to the `admin` group |

## Deploy

1. Push this repo to GitHub and connect it in **AWS Amplify Hosting** (the root `amplify.yml` deploys the backend and frontend).
2. In Amplify, open **Hosting > Environment variables** and set `ADMIN_EMAIL` to the email of the default admin.
3. Deploy. Then open the app, choose **Create Account** using exactly that email, confirm the emailed code, and sign in. That account is the admin and sees an **Admin** tab.

Anyone else can sign up; the admin can disable accounts from the **Admin** tab. Disabling blocks new sign-ins; an existing session can stay valid for up to an hour.

## Run locally

Requires Node.js 22.15+ and AWS credentials for your account.

```sh
npm install
npm run sandbox   # in one terminal: deploys a personal backend and writes amplify_outputs.json
npm run dev       # in another terminal
```

Set `ADMIN_EMAIL` in your shell before `npm run sandbox` to make that email the admin in the sandbox. Sandbox resources may incur small charges; delete them with `npx ampx sandbox delete`.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Vite frontend |
| `npm run build` | Type-check and build the frontend |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the frontend build |
| `npm run sandbox` | Start an Amplify sandbox backend |

## Project layout

```text
src/
  components/  React UI, organized by feature (admin, calendar, dashboard, views)
  backend/     Amplify data/storage client, session helpers, persistence hooks
  domain/      Data models, health insights, and milestones
  App.tsx      Sign-in (Authenticator) and application composition
amplify/
  auth/        Cognito config, `admin` group, post-confirmation trigger
  data/        Data model and admin-only operations
  storage/     S3 access rules
  functions/   admin-users Lambda
```

## CI

The GitHub Actions workflow runs on pushes, pull requests, and manual dispatch. It installs dependencies from the public npm registry, runs `npm run build`, and uploads `dist/` as the `health-tracker-frontend` artifact; it does not deploy the app.
