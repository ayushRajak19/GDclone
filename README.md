# Mini Drive

A single-user Google Drive style app built with React, Material UI, Express, Mongoose, and local or Cloudinary PDF storage.

## Features

Create, rename, and recursively delete nested folders. Navigate with a collapsible sidebar and breadcrumbs. Upload PDFs up to 10 MB, view their name, size, and date, then preview or download them. Search within the current folder, sort PDFs, and switch between list and grid views. The selected folder is stored in the URL. A saved theme toggle switches between light and dark layouts.

## Prerequisites

Node.js 22.12+, npm, and MongoDB. Local storage needs a writable upload directory; Cloudinary storage needs configured server credentials. This demo has no authentication; do not expose it as a public multi-user service.

## Run locally

In separate terminals:

```powershell
cd server
npm ci
Copy-Item .env.example .env
npm run dev
```

```powershell
cd client
npm ci
npm run dev
```

Open http://localhost:5173. The client proxies `/api` to http://localhost:4000. Set `MONGODB_URI`, `PORT`, `CLIENT_ORIGIN`, and `UPLOAD_DIR` in `server/.env` as needed. Local uploads persist under `UPLOAD_DIR`; keep that directory backed up together with MongoDB metadata. For cloud uploads, see the [Cloudinary setup guide](docs/CLOUDINARY_STORAGE.md).

## Verification

```powershell
cd server
npm run lint
npm run build
npm run format:check
cd ..\client
npm run lint
npm run build
npm run format:check
```

## Architecture

The API stores folder and file metadata in MongoDB and PDF bytes under generated names in local or Cloudinary storage. It returns only public metadata and streams PDF bytes through ID based routes. React Router keeps the selected folder in the URL. The client caches a flat folder tree and fetches immediate contents for navigation. UI controls, API calls, and formatting/validation utilities live in separate modules. See [API contract](docs/API_CONTRACT.md), [architecture](docs/ARCHITECTURE.md), and [data model](docs/DATA_MODEL.md).

## Project layout

```text
client/src/
  app/                 App entry and global styles
  features/drive/      Drive API, components, and utilities
  shared/              Theme shared by the app and components
  main.tsx             Browser entry point
server/src/
  config/              Database connection
  controllers/         Health endpoint
  lib/                 Shared errors and validation
  middleware/          API error handling
  models/              MongoDB schemas
  routes/              HTTP routes
  services/            Drive operations
  storage/             Local and Cloudinary storage adapters
docs/                  Product, API, and architecture notes
```

For production, serve the built client and route `/api` to the Express server on the same origin. The Vite proxy is only for local development. If local file records remain, persist `UPLOAD_DIR` and back it up together with MongoDB.

## Limitations

PDF validation checks extension, MIME, size, and the `%PDF-` signature; it is not malware scanning or full PDF parsing. Folder deletion removes metadata before attempting physical file cleanup; failed cleanup is logged and requires manual reconciliation. Concurrent edits during deletion are not transactionally isolated on a standalone MongoDB server. A production multi-user service needs authentication, authorization, persistent object storage, and stronger deletion coordination.
