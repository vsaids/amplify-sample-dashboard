# AWS Amplify Sample Dashboard

A lightweight, responsive dashboard built with Vite and vanilla JavaScript. All numbers and request records are demo data. No backend or AWS credentials are needed.

## Local development

Requires Node.js 20+ and npm.

```bash
npm install
npm run dev
```

## Deploy with AWS Amplify Hosting

1. Create a GitHub repository and push **the contents of this folder to the repository root**, including `amplify.yml`. Run `npm install` once on your machine (public npm registry) and commit the generated `package-lock.json`.
2. In AWS Amplify, select **Create new app > GitHub**, authorize the repository, and choose its branch.
3. Deploy. Amplify should detect the root `amplify.yml` and run `npm install` and `npm run build:cloud`.
4. In deployment logs, confirm the `npm run build:cloud` command appears. The output folder is `dist`.

This is a **frontend-only** example. It intentionally does not run `npx ampx pipeline-deploy`, which is for an Amplify Gen 2 backend. If testing backend deployment detection, use a separate project that actually contains an `amplify/` backend.
