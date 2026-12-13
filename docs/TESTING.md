# Testing

Verified locally on 14 December 2026:

- Server: 11 tests passed, including the persisted API workflow against an isolated database on local MongoDB. ESLint, TypeScript build, and Prettier check passed.
- Client: 12 tests passed. Oxlint, ESLint, TypeScript and Vite build, and Prettier check passed. The upload progress test now controls completion explicitly, so its progress assertion does not race a timer.
- Production dependency audits reported zero vulnerabilities in both packages.
- The running API health and contents endpoints and the Vite page returned HTTP 200. In Chrome, the folder tree, breadcrumbs, list, and folder navigation rendered and worked.
- Both existing PDFs returned HTTP 200 for preview and download. The older local PDF's missing bytes were restored from its original file in Downloads under the metadata record's storage key.
- Cloudinary was previously checked with a temporary isolated database and generated PDF: upload 201, preview 200, download 200, folder delete 204. The test object and database were removed.

Run `npm test`, `npm run lint`, `npm run build`, and `npm run format:check` in both packages. Set `TEST_MONGODB_URI=mongodb://127.0.0.1:27017` for the persisted workflow; the test creates and drops a uniquely named database. The build emits a Vite advisory for a JavaScript chunk over 500 kB. This is a size advisory, not a build failure.

The local MongoDB Windows service data directory previously reported a WiredTiger recovery error. It was left untouched. The running development server uses a separate ignored `.tmp/mongo` data directory. The app needs MongoDB running after a reboot; do not delete the original service data without a verified backup.
