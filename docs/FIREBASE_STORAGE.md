# Firebase Storage setup

The backend can store new PDFs in Firebase Cloud Storage while MongoDB continues to hold folders and file metadata. The React client and existing API URLs do not change. Existing file records without a `storageProvider` field continue to use local disk.

## 1. Enable a bucket

In Firebase Console, open the intended project, then **Databases and storage → Storage**. Firebase currently requires a Blaze billing account for Cloud Storage. Complete the billing upgrade yourself, then create the bucket and copy its exact name. The bucket name usually ends in `.firebasestorage.app`; do not include `gs://` in the application setting. Consider using a separate Firebase project for Mini Drive instead of the existing Coffee Spark project.

## 2. Give the server credentials

In **Project settings → Service accounts**, generate an Admin SDK private key. Store the JSON file outside this repository. The key grants privileged access and must never be committed or sent to the browser. In `server/.env`, set:

```dotenv
STORAGE_PROVIDER=firebase
FIREBASE_STORAGE_BUCKET=your-project.firebasestorage.app
GOOGLE_APPLICATION_CREDENTIALS=C:/absolute/path/outside/repo/service-account.json
```

Keep `MONGODB_URI` configured; Firebase Storage does not replace MongoDB. For a Google Cloud deployment, use the runtime's service account instead of downloading a JSON key.

## 3. Run and verify

From `server`, run `npm ci` and `npm run dev`. From `client`, run `npm ci` and `npm run dev`. Upload a small PDF through the app, then check that it appears in Firebase Storage and that preview and download still work. A new MongoDB file record should have `storageProvider: "firebase"`.

Local PDFs remain local and need the original `UPLOAD_DIR` to stay available. If moving hosting to a machine without that directory, copy those PDF objects to the Firebase bucket under their existing `storageKey` values and update their MongoDB `storageProvider` fields only after each object is verified in the bucket. Back up MongoDB and the local upload directory before migrating records.
