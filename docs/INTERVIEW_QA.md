# Mini Drive interview questions

**1. What does MongoDB store?** Folder records store name and parent ID. File records store the original name, size, upload date, folder ID, generated storage key, and provider. PDF bytes live in local storage or Cloudinary; MongoDB does not store the PDF body.

**2. How are nested folders represented?** Each folder has a nullable `parentId` referencing another folder. A root folder has `parentId: null`. This supports any depth without a fixed set of columns.

**3. How do breadcrumbs work?** The client loads the folder tree, follows parent IDs from the selected folder to the root, then renders the path in reverse order. The selected folder ID is kept in the URL so a link can reopen it.

**4. What happens when a folder is deleted?** The server walks its descendant IDs, removes their file and folder metadata, then attempts to delete each stored PDF. Storage cleanup failures are logged. On a standalone MongoDB server this is not one atomic transaction, so production use needs reconciliation and stronger coordination.

**5. How are PDF uploads validated?** Both client and server enforce a 10 MB limit. The server checks the `.pdf` extension, `application/pdf` MIME type, and `%PDF-` signature. This is a basic check, not full parsing or malware scanning.

**6. Why generate a storage key?** A UUID key avoids collisions and prevents user supplied names from becoming filesystem paths or Cloudinary public IDs. The original name stays in metadata and the download response.

**7. How does switching storage providers work?** `STORAGE_PROVIDER` selects where new PDFs go. Every file record retains its provider, so old local files still read from disk after new uploads switch to Cloudinary. Changing the setting does not migrate old files.

**8. Why does the client use an API proxy?** In development, Vite forwards `/api` requests to Express on port 4000 while the UI runs on port 5173. In production, a web server should route `/api` to Express on the same origin.

**9. How are preview and download different?** Both stream the same PDF through Express. Preview uses an inline `Content-Disposition`; download uses attachment with the original filename.

**10. What are the main production gaps?** The assignment is a single-user demo. A public service needs authentication and authorization, upload scanning, backups, monitoring, and reliable handling of concurrent folder deletion and storage cleanup.
