# Health Tracker

Health Tracker manages daily logs, lab results, documents, checklists, calendar events, and general health insights. Local mode is the default and stores data on the computer running the app.

The app's insights are general information only—not medical advice or a substitute for care from a qualified health professional.

## Features

- Configurable dashboard
- Daily logs for measurements, symptoms, supplements, mood, energy, and notes
- Lab-result history, reference ranges, and trends
- Calendar for appointments, personal events, and generated milestones
- Document uploads and downloads
- Phase-based checklists and dashboard insights
- JSON export/import for profile data; uploaded documents are not included

## Requirements

- Node.js 22.15 or newer
- npm
- Internet access to the public npm registry

Install dependencies:

```sh
npm ci
```

## Run locally

For development, start the API server and the Vite frontend in separate terminals.

Terminal 1:

```sh
npm start
```

Terminal 2:

```sh
npm run dev
```

Open <http://127.0.0.1:5174>. Vite proxies API requests to the local server on port `5173`.

The local server stores health data and uploaded files under `data/`. The directory is ignored by Git; keep it private and back it up securely. The server binds to localhost by default. Do not expose it to a public or untrusted network.

### Available scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the local Vite frontend |
| `npm run build` | Type-check and build the local frontend |
| `npm run lint` | Run Oxlint |
| `npm run preview` | Preview the frontend build |
| `npm start` | Serve the built frontend and local API on port `5173` |

The Windows [Start Health Tracker.bat](./Start%20Health%20Tracker.bat) and macOS [start-health-tracker.command](./start-health-tracker.command) scripts build the app if needed, start the local server, and open it in a browser.

## Project layout

```text
src/
  components/  React UI, organized by feature
  backend/     Local API adapter, persistence hooks, and data migration
  domain/      Data models, health insights, and milestones
  App.tsx      Application composition
server/        Local Node.js API and static-file server
```

## CI

The GitHub Actions workflow runs on pushes, pull requests, and manual dispatch. It installs dependencies from the public npm registry, runs `npm run build`, and uploads `dist/` as the `health-tracker-frontend` artifact; it does not deploy the app.
