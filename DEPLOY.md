# Deploy Stitching Cotton POS

This app is a Vite React single-page app. Build output is generated in `dist`.

## Netlify

1. Upload this project to GitHub.
2. In Netlify, choose **Add new site** > **Import an existing project**.
3. Build command: `npm run build`
4. Publish directory: `dist`
5. Deploy.

`netlify.toml` is already included for route refresh support.

## Vercel

1. Upload this project to GitHub.
2. In Vercel, choose **Add New Project**.
3. Framework preset: Vite.
4. Build command: `npm run build`
5. Output directory: `dist`
6. Deploy.

`vercel.json` is already included for route refresh support.

## Important

Current data is saved in each browser's `localStorage`. For a multi-user live business system with shared data, add a backend/database before using it publicly.
