# System Design: Mini Google Drive Clone

**Status:** Draft for discussion  
**Version:** 0.1  
**Input:** [PRD](./PRD.md)  
**Scope:** Architecture and data flow. Exact schemas and API payloads belong in the next design documents.

## 1. System at a glance

The application is a single-user client-server web app. React and Material UI render the interface. An Express API owns all folder and PDF operations. MongoDB stores folder and PDF metadata. A storage adapter stores PDF bytes, using a local `uploads/` directory for development and a persistent storage provider for a hosted demo if the host's disk is ephemeral.

```mermaid
flowchart LR
    U[Browser user] --> C[React + Material UI client]
    C -->|JSON requests| A[Express API]
    C -->|PDF multipart upload| A
    A -->|Mongoose| D[(MongoDB metadata)]
    A -->|Storage adapter| S[(PDF storage)]
    A -->|PDF preview / download| C
```

The browser never connects directly to MongoDB or the server filesystem. The API is the single authority for validation and data changes.

## 2. Component responsibilities

| Component | Responsibility | Does not own |
| --- | --- | --- |
| React client | Layout, navigation state, forms, feedback, calling the API | Data integrity or final upload validation |
| Express routes/controllers | HTTP input/output, status codes, calling services | Folder business rules or database query details |
| Folder service | Folder creation, rename, ancestry, subtree deletion rules | Rendering UI |
| File service | PDF validation flow, metadata coordination, preview/download lookup by ID | Direct browser UI |
| Repositories/models | MongoDB persistence and queries | HTTP response formatting |
| Storage adapter | Save, locate, stream, and remove PDF bytes by internal key | User-facing filenames or folder rules |
| MongoDB | Folder and PDF metadata | PDF bytes |

The backend is organized by feature (`folders`, `files`) with shared configuration, errors, and storage code. A repository layer is used only where it keeps queries clearer; straightforward model calls may stay within a service.

## 3. Frontend state and navigation

- The selected location is identified by a folder ID; `null` represents the virtual **My Drive** root.
- The selected folder ID is reflected in the URL so refresh and browser Back/Forward preserve navigation.
- The client loads folder metadata for the tree and loads the selected location's immediate contents separately. This keeps the demo implementation simple; revisit full-tree loading if the dataset becomes large.
- Breadcrumbs are derived from parent relationships. The server validates that a directly requested folder exists.
- Tree expansion and folder selection are distinct states: expanding a node must not navigate into it.
- After a mutation, the client updates or refetches affected data, then shows success. On failure it keeps the previous valid view and displays an actionable error.

## 4. Backend request flow

```mermaid
flowchart LR
    R[HTTP request] --> V[Request validation / upload middleware]
    V --> C[Controller]
    C --> B[Feature service]
    B --> M[MongoDB models / queries]
    B --> S[Storage adapter when PDFs are involved]
    B --> C
    C --> E[Consistent HTTP response]
```

Validation at the client helps usability; validation at the API is authoritative. Controllers stay thin. Services enforce product rules and coordinate changes that span metadata and file storage.

## 5. Core data flows

### 5.1 Open a folder

1. The user selects a folder in the tree, content panel, or breadcrumb.
2. The client changes the URL-selected folder ID and requests that location's immediate subfolders and PDFs.
3. The API verifies the folder exists, queries metadata, and returns the contents.
4. The client updates the selection highlight, breadcrumb, and content panel together.

### 5.2 Create or rename a folder

1. The client collects a name and target parent/location.
2. The API validates the ID and name, trims whitespace, and applies the PRD's 120-character and path-separator rules.
3. The folder service writes the change to MongoDB.
4. The client refreshes affected tree and content data after success.

### 5.3 Upload a PDF

1. The client sends a multipart request containing the PDF and selected location ID.
2. Upload middleware enforces the 20 MB size limit. The file service checks the declared type and PDF content; it verifies the destination exists.
3. The storage adapter saves the file under an internal, unique key. The original filename is metadata only and is never used as a trusted disk path.
4. MongoDB records the PDF's folder, original name, size, timestamp, and storage key.
5. If metadata persistence fails, the service removes the newly stored file and returns an error. The client displays the PDF only after confirmed success.

### 5.4 Preview or download a PDF

1. The client requests a PDF by its metadata ID, never by a raw server path.
2. The API finds metadata and asks storage for the bytes.
3. For preview, the API streams the PDF with inline disposition; for download, it streams with attachment disposition and the original filename.
4. A missing metadata record or missing stored file returns a clear error and is logged for repair.

### 5.5 Delete a folder subtree

1. The client displays a confirmation explaining permanent deletion of descendant folders and PDFs.
2. The API determines the complete descendant set and associated PDF metadata. The virtual root cannot be deleted.
3. The service removes metadata, then requests removal of the corresponding stored files. Since MongoDB and disk/cloud storage cannot share one atomic transaction, failed physical cleanup is logged and must be retried or reconciled; deleted metadata must not remain visible as successful content.
4. The client navigates to a surviving parent if its selected folder was removed, then refreshes the tree and content panel.

The exact database deletion strategy will be defined with the schema and indexes. The important architectural rule is that the API owns subtree calculation and cleanup, not the browser.

## 6. Data ownership and consistency

- MongoDB is the source of truth for folder hierarchy and PDF metadata.
- The storage adapter is the source of PDF bytes. Metadata refers to bytes through an internal storage key.
- Folder renaming changes only folder metadata; stored PDF keys do not depend on folder names or paths.
- A failed upload must not create visible metadata or leave an unnecessary file behind.
- Physical cleanup after deletion is best-effort with explicit logging/reconciliation because database and file storage do not provide a shared atomic operation.
- Restarting the API must not erase folders or PDFs. Hosted deployment therefore needs a persistent MongoDB and persistent PDF storage.

## 7. Error and security boundaries

- Validate names, IDs, upload size, and PDF content on the server.
- Never construct a filesystem path from a user-provided filename or expose absolute storage paths in API responses.
- Use generated storage keys and controlled preview/download routes.
- Return consistent error objects and appropriate HTTP status codes for invalid input, missing items, rejected uploads, and server failures.
- Restrict CORS to the configured client origin in a hosted environment.
- Keep database credentials and storage configuration in environment variables; commit only a sample environment file.
- Because the PRD defines a single-user demo without authentication, a public hosted URL would expose all demo content to visitors. Use demo PDFs only unless access control is added as a new requirement.

## 8. Deployment topology

### Local development

- React development server for the client.
- Express server for the API.
- MongoDB instance for metadata.
- Local `server/uploads/` directory for persistent PDF bytes on the developer machine.

### Hosted demo

- Build the React client as static assets.
- Run the Express API as a Node service.
- Use a persistent MongoDB database.
- Use persistent volume or object storage for PDFs. An ephemeral container filesystem is unsuitable because uploaded PDFs could disappear after restart or redeploy.

Cloudinary/Firebase is a bonus in the assignment, not a prerequisite. The storage adapter keeps that choice open without changing user-facing behavior.

## 9. Key architecture decisions

| Decision | Choice | Why |
| --- | --- | --- |
| Application style | Single React client + Express API | Fits required stack and small product scope |
| Folder hierarchy | Parent-linked folder records | Supports arbitrary depth and simple immediate-child queries |
| Root | Virtual My Drive location | Root cannot be renamed/deleted and needs no special database record |
| PDF storage | Bytes outside MongoDB; metadata inside | Keeps queries and file delivery separate |
| File identity | Generated internal storage key | Prevents filename collisions and path coupling |
| Tree loading | Load folder metadata for the tree at startup | Simpler and sufficient for expected assessment data |
| Cross-store consistency | Cleanup and reconciliation, with clear failure handling | MongoDB and file storage are not one atomic system |

## 10. Architecture review checklist

- Every PRD feature has an owning component and request flow.
- Browser state and server data stay aligned after navigation, refresh, rename, upload, and delete.
- Files survive restart in the chosen deployment environment.
- Invalid PDFs and unsafe filenames cannot bypass server validation.
- The architecture can be implemented within the assignment's scope without adding authentication, sharing, or other bonus features.

## 11. Next design documents

1. **Database design:** folder and file schemas, parent references, indexes, subtree query/deletion strategy.
2. **API contract:** endpoints, request/response payloads, status codes, upload/stream semantics.
3. **UI/UX guidelines:** layout, states, components, and responsive behavior.

