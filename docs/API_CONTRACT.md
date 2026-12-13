# API Contract: Mini Google Drive Clone

**Status:** Implemented
**Version:** 0.1  
**Inputs:** [PRD](./PRD.md), [System Design](./ARCHITECTURE.md), [Database Design](./DATA_MODEL.md)  
**Base path:** `/api/v1`

This document defines the implemented HTTP agreement between the React client and Express server.

## 1. Conventions

- JSON endpoints accept and return `application/json`.
- Upload uses `multipart/form-data`; preview and download return PDF bytes.
- IDs are serialized as 24-character hexadecimal strings. Timestamps are ISO 8601 UTC strings. File sizes are integer bytes.
- `folderId: null` represents My Drive in JSON. For query parameters and multipart forms, **omit** `folderId` to select My Drive; an empty string is invalid.
- JSON success responses use `{ "data": ... }`. JSON errors use `{ "error": { "code": "...", "message": "..." } }`.
- `storageKey` and absolute server paths are never returned to the browser.
- The API is single-user for this assessment; it has no authentication or user IDs.

### Public response shapes

**Folder:**

```json
{
  "id": "675b00000000000000000001",
  "name": "Projects",
  "parentId": null,
  "createdAt": "2026-12-12T10:00:00.000Z",
  "updatedAt": "2026-12-12T10:00:00.000Z"
}
```

**PDF metadata:**

```json
{
  "id": "675b00000000000000000002",
  "folderId": "675b00000000000000000001",
  "originalName": "assignment.pdf",
  "sizeBytes": 245760,
  "mimeType": "application/pdf",
  "createdAt": "2026-12-12T10:05:00.000Z"
}
```

## 2. Endpoint summary

| Method | Path | Purpose | Success |
| --- | --- | --- | --- |
| `GET` | `/api/v1/health` | Check API and MongoDB readiness | `200` |
| `GET` | `/api/v1/folders` | Load all folders for the sidebar tree | `200` |
| `GET` | `/api/v1/contents` | Load direct subfolders and PDFs at a location | `200` |
| `POST` | `/api/v1/folders` | Create a folder | `201` |
| `PATCH` | `/api/v1/folders/:folderId` | Rename a folder | `200` |
| `DELETE` | `/api/v1/folders/:folderId` | Delete a folder subtree | `204` |
| `POST` | `/api/v1/files` | Upload a PDF | `201` |
| `GET` | `/api/v1/files/:fileId/preview` | Display PDF in browser | `200` PDF stream |
| `GET` | `/api/v1/files/:fileId/download` | Download PDF | `200` PDF stream |

## 3. Folder and navigation endpoints

### `GET /api/v1/health`

Returns `{ "status": "ok" }` with `200` when MongoDB is connected, or `{ "status": "unavailable" }` with `503` when it is not. `/api/health` remains available for the original scaffold URL.

### `GET /api/v1/folders`

Returns a **flat array** of all folder IDs, names, and parent IDs for constructing the sidebar tree and breadcrumbs. The client assembles the hierarchy; the API does not return recursively nested JSON. An empty Drive returns `[]`.

```json
{
  "data": [
    { "id": "675b00000000000000000001", "name": "Projects", "parentId": null },
    { "id": "675b00000000000000000003", "name": "Design", "parentId": "675b00000000000000000001" }
  ]
}
```

This lightweight tree response intentionally omits timestamps. The full folder object is returned by create/rename and in the current-location response.

### `GET /api/v1/contents?folderId=<id>`

Returns the selected location's **immediate** subfolders and PDFs. Omit the query parameter for My Drive. A malformed ID returns `400`; a well-formed but nonexistent ID returns `404`.

```json
{
  "data": {
    "currentFolder": {
      "id": "675b00000000000000000001",
      "name": "Projects",
      "parentId": null,
      "createdAt": "2026-12-12T10:00:00.000Z",
      "updatedAt": "2026-12-12T10:00:00.000Z"
    },
    "folders": [],
    "files": []
  }
}
```

For My Drive, `currentFolder` is `null`. `folders` and `files` are always arrays, including when empty. Folder results are sorted by name, then ID; PDF results are newest first.

### `POST /api/v1/folders`

Request body:

```json
{ "name": "Projects", "parentId": null }
```

`parentId` is required and may be `null`. The server trims the name, rejects empty names, names over 120 characters, and path separators. Duplicate names are allowed. A nonexistent parent returns `404`.

Success: `201 Created` with `{ "data": <Folder> }` and a `Location` header identifying the new folder resource.

### `PATCH /api/v1/folders/:folderId`

Request body:

```json
{ "name": "Renamed Projects" }
```

Only renaming is supported; moving folders is out of scope. Validation follows the create rules. Success: `200 OK` with `{ "data": <Folder> }`.

### `DELETE /api/v1/folders/:folderId`

After the client shows confirmation, this endpoint permanently deletes the folder, descendant folders, and their PDF metadata and stored files. The virtual root has no delete endpoint. Success: `204 No Content` with no JSON body. A nonexistent folder returns `404`.

The client refetches the tree and selected location after success. If its selected location was deleted, it navigates to a surviving ancestor or My Drive.

## 4. PDF endpoints

### `POST /api/v1/files`

Content type: `multipart/form-data`.

| Form field | Required | Meaning |
| --- | --- | --- |
| `file` | Yes | One PDF, maximum 10 MB. |
| `folderId` | No | Destination folder ID; omit for My Drive. |

The server validates the destination folder, upload size, declared type, and file content. A filename ending in `.pdf` alone is not sufficient. Duplicate original filenames are allowed.

Success: `201 Created` with `{ "data": <PDF metadata> }`. No metadata is returned as success until storage and MongoDB persistence both complete. A failed metadata write triggers cleanup of the newly stored PDF.

### `GET /api/v1/files/:fileId/preview`

Success: `200 OK` with PDF bytes, `Content-Type: application/pdf`, and `Content-Disposition: inline`. The browser can open this URL in a new tab. The filename used in headers comes from metadata and must be encoded safely.

### `GET /api/v1/files/:fileId/download`

Success: `200 OK` with PDF bytes, `Content-Type: application/pdf`, and `Content-Disposition: attachment` using the original filename safely. The browser downloads the file.

Both routes look up metadata by `fileId`; they never accept a raw filesystem path. A missing metadata ID returns JSON `404`. If metadata exists but stored bytes are missing, return a safe `503 FILE_UNAVAILABLE` error and log the inconsistency.

## 5. Error contract

Example:

```json
{
  "error": {
    "code": "INVALID_FOLDER_NAME",
    "message": "Enter a folder name between 1 and 120 characters."
  }
}
```

| HTTP status | Example code | When used |
| --- | --- | --- |
| `400` | `INVALID_INPUT`, `INVALID_ID`, `INVALID_FOLDER_NAME`, `FILE_REQUIRED` | Malformed request, rejected name, or missing upload. |
| `404` | `FOLDER_NOT_FOUND`, `FILE_NOT_FOUND` | Valid ID does not identify a current item. |
| `413` | `FILE_TOO_LARGE` | PDF exceeds 10 MB. |
| `415` | `UNSUPPORTED_FILE_TYPE` | Upload is non-PDF or fails PDF content validation. |
| `503` | `FILE_UNAVAILABLE`, `SERVICE_UNAVAILABLE` | Stored bytes or a required dependency is unavailable. |
| `500` | `INTERNAL_ERROR` | Unexpected server failure. |

Unexpected errors must not reveal database credentials, filesystem paths, or stack traces in the HTTP response. The server logs enough detail to diagnose them. The frontend maps these codes to useful messages and retry actions.

## 6. Contract examples by user action

| User action | Request sequence |
| --- | --- |
| Open application | `GET /folders`, then `GET /contents` for My Drive. |
| Select a folder | `GET /contents?folderId=<id>`; tree data supplies its breadcrumb ancestry. |
| Create a subfolder | `POST /folders` with current folder ID, then refresh tree and contents. |
| Rename a folder | `PATCH /folders/:id`, then refresh tree and contents. |
| Upload a PDF | `POST /files` multipart, then refresh selected contents. |
| Preview/download | Open the relevant streaming URL by file ID. |
| Delete a folder | Confirm in UI, call `DELETE /folders/:id`, then refresh tree and contents. |

## 7. Contract review checklist

- Root is represented consistently in JSON, query parameters, and upload forms.
- Every PRD action maps to an endpoint.
- All JSON responses have consistent success or error shapes.
- Preview and download return bytes, not a JSON URL to a private path.
- The API never exposes `storageKey`.
- Error statuses distinguish invalid input, missing items, rejected uploads, and server failures.
- The client can maintain tree, breadcrumb, and content state after every mutation.

