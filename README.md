# GD Clone

Mini Google Drive clone assessment. This repository currently contains the **Phase 0 project setup** only: an independent React/Material UI client, an independent Express/TypeScript server, and design documents. Folder, PDF, MongoDB connection, and API features will be added in later phases.

## Prerequisites

- Node.js 20.19+ (or 22.12+) and npm
- MongoDB will be needed when the database phase begins; it is not required for the Phase 0 smoke check.

## Install and run

Install and run the client in one PowerShell terminal:

```powershell
cd client
npm install
npm run dev
```

Install and run the server in another PowerShell terminal:

```powershell
cd server
npm install
Copy-Item .env.example .env
npm run dev
```

Open `http://localhost:5173` for the client. The server health endpoint is `http://localhost:4000/api/health` and should return `{"status":"ok"}`. Stop each process with Ctrl+C. The two folders have separate `package.json`, `package-lock.json`, and `node_modules`.

## Verify Phase 0

```powershell
cd client
npm run build
npm run lint
cd ..\server
npm run build
```

The builds check the TypeScript client and server and create ignored `dist/` directories. There are no feature tests yet because no product features have been implemented.

## Environment

Copy `server/.env.example` to `server/.env` for local development. The `.env` file is ignored by Git. `PORT` and `CLIENT_ORIGIN` are used in Phase 0; `MONGODB_URI` and `UPLOAD_DIR` are reserved for later phases.

## Design documents

- [PRD](docs/PRD.md)
- [System design](docs/ARCHITECTURE.md)
- [Database design](docs/DATA_MODEL.md)
- [API contract](docs/API_CONTRACT.md)

## Server setup commands

The independent server was prepared with these commands from `server/`:

```powershell
npm init -y
npm install express mongoose cors multer dotenv
npm install -D typescript tsx @types/node @types/express @types/cors @types/multer
```

`package.json` scripts, `tsconfig.json`, `.gitignore`, `.env.example`, and the minimal health-check server were then configured. No folder or PDF features were implemented.

## Suggested Git milestones

1. `chore: scaffold client and server` — this Phase 0 setup.
2. `feat: add folder persistence and API`.
3. `feat: add PDF upload and delivery`.
4. `feat: build folder navigation UI`.
5. `test: verify core flows`.
6. `chore: prepare deployment and submission`.

Each milestone should build and pass its relevant checks before you commit it.
