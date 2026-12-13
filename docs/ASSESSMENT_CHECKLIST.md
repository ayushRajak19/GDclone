# Assessment checklist

Compared with `docs/Assignment.pdf` and the supplied engineering brief on 14 December 2026. The open Google Drive My Drive page was also used as a visual reference.

| Assignment requirement | Implementation | Verification |
| --- | --- | --- |
| React with Material UI | Vite client, MUI components and icons | Client build and Chrome review |
| Express with MongoDB/Mongoose | API, models and persistence | Server build and persisted API test |
| Create and rename folders | Folder dialog, service and routes | Client and API tests |
| Nested folders with no fixed depth | Parent references, recursive tree, iterative subtree deletion | Nested folder API test |
| Delete folders | Confirmation and recursive deletion of metadata and PDF bytes | Client and API tests |
| Collapsible folder tree | Expand/collapse controls separate from folder navigation | Client test and Chrome review |
| Breadcrumbs | Clickable path from My Drive to selected folder | Client test and Chrome review |
| Upload PDFs to a folder | Upload menu, progress, 10 MB limit, extension/MIME/signature validation | Client and API tests |
| List name, size, upload date | PDF list and grid views | Client tests and Chrome review |
| Preview and download PDF | Streamed preview and attachment routes | API test |
| Google Drive style | Header, search, New menu, sidebar, tiles, list/grid controls, light/dark themes, responsive layout | Compared in Chrome with open My Drive tab |

The app is a single-user assessment clone. Google Drive's sharing, account management, other file formats, storage quotas, and AI tools are outside the assignment scope. Visual similarity is qualitative rather than a pixel-perfect reproduction. Browser end-to-end automation is not included; component, API, and manual browser checks cover the required workflows.

The local MongoDB Windows service data directory reported a WiredTiger recovery error during final review. It was not modified. A separate development database under the ignored `.tmp/mongo` directory was started for live verification; folders that were stored in the service database will not appear there. Restore or repair the original database from a verified backup before using it again.
