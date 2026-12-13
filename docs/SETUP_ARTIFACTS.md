# Files and folders created during setup

| Path | Created by | Keep in Git? | Purpose |
| --- | --- | --- | --- |
| `client/node_modules/`, `server/node_modules/` | `npm ci` | No | Installed packages; recreate from the lockfiles. |
| `client/dist/`, `server/dist/` | `npm run build` | No | Compiled production output. |
| `server/.env` | Copying `.env.example` and adding credentials | No | Local configuration and secrets. Never share or commit it. |
| `server/uploads/` | Local PDF uploads | No | PDF bytes for records using the local provider; back up with MongoDB. |
| `.tmp/mongo/` | Temporary local MongoDB instance used during development | No | Development database files, separate from the Windows MongoDB service data. |
| `.tmp/uploads/` | Isolated storage tests | No | Disposable test uploads. |

`client/package-lock.json` and `server/package-lock.json` belong in Git. They record exact dependency versions for reproducible `npm ci` installs. Source, tests, documentation, and CI files also belong in Git. The ignored directories are recreated by their respective commands or runtime; local uploaded PDFs and database data require backups if you want to preserve them.
