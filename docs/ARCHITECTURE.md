# Architecture

Mini Drive is a single-user React and Material UI client backed by an Express API. MongoDB stores folder and PDF metadata; the server stores PDF bytes in `UPLOAD_DIR`, a Firebase Storage bucket, or Cloudinary under generated names. The browser never receives a storage key or disk path.

```mermaid
flowchart LR
  Browser[React client] -->|JSON and multipart| API[Express API]
  API --> Mongo[(MongoDB metadata)]
  API --> Storage[(Local, Firebase, or Cloudinary PDF storage)]
  API -->|PDF stream| Browser
```

## Client

`client/src/api.ts` owns HTTP calls and response error parsing. React Router keeps the selected folder in `?folder=<id>`, so refresh and browser history preserve navigation. The sidebar uses a flat folder list, while the main panel requests only the selected folder's direct contents. Folder metadata is cached during navigation and reloaded after mutations or an explicit refresh. Breadcrumbs follow parent IDs. Search, sorting, and list/grid selection are local to the selected folder. UI components use Material UI and a shared theme; `client/src/utils/drive.ts` holds formatting, path, sorting, and upload validation helpers.

The full tree is loaded once because this is an assessment-sized single-user app. Large trees would need lazy loading. Navigation requests carry a sequence token so an older response cannot overwrite a newer folder view.

## API and data

Routes in `server/src/routes` validate request shapes and delegate to `server/src/services/drive.service.ts`. The storage modules own local disk, Firebase bucket, or Cloudinary access. Each PDF metadata record includes a storage provider so older local PDFs remain accessible after new uploads switch to cloud storage. Mongoose models define the two collections. `Folder.parentId` and `StoredFile.folderId` are nullable ObjectIds; `null` represents My Drive. An index on folder parent and name supports immediate child lookup. An index on file folder, creation date, and ID supports stable newest-first listing.

Folder deletion traverses descendants iteratively, deletes file and folder metadata, then removes matching PDF bytes. Local standalone MongoDB cannot make the metadata and disk changes atomic. If disk cleanup fails, the server logs the storage key for manual reconciliation. A failure between metadata deletes can leave partial state; a production system needs a replica set transaction or a recoverable deletion workflow.

Uploads accept one PDF up to 10 MB. Multer buffers that bounded request; the service checks extension, MIME, and `%PDF-` signature, writes bytes under a UUID key to the selected storage provider, then creates metadata. If metadata creation fails, the newly stored bytes are removed. Signature checking is basic format validation, not malware scanning or full PDF parsing. Preview and download stream files by metadata ID with the appropriate content disposition.

## Reliability and security

The server connects to MongoDB before listening, reports database readiness through `/api/v1/health`, uses structured HTTP logging and centralized error responses, and closes connections on shutdown. Helmet, configured CORS, upload limits, and an upload rate limit protect the demo. This app has no authentication or user isolation; it must not be exposed as a public multi-user storage service. Hosted deployment needs durable PDF storage because ephemeral disks lose uploads.
