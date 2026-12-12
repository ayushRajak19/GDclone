# Product Requirements Document

## Mini Google Drive Clone

**Version:** 1.0
**Date:** 12 December 2026
**Status:** Draft for project-owner review
**Project Type:** Full-Stack Technical Assessment
**Source:** `C:\Users\rainb\Downloads\Assignment (1).pdf`

---

## 1. Project Overview

The objective is to build a simplified Google Drive clone that allows users to organize folders, create subfolders, upload PDF files, and preview or download documents.

The application should closely resemble Google Drive in appearance and navigation while providing a reliable and user-friendly experience.

### What comes from the assessment vs. our decisions

The assessment explicitly asks for the MERN/Material UI stack, nested folders, a collapsible tree, folder rename/delete, PDF upload/list/preview/download, and breadcrumbs. Local file storage is acceptable for a demo; cloud storage is a bonus. The **20 MB limit**, duplicate-name policy, virtual root, cascade deletion behavior, and hosted demo target are our proposed product decisions. They should be confirmed with the project owner before implementation.

### 1.1 Technology Stack

| Component    | Technology                            |
| ------------ | ------------------------------------- |
| Frontend     | React.js                              |
| UI Library   | Material UI                           |
| Backend      | Node.js, Express.js                   |
| Database     | MongoDB                               |
| ODM          | Mongoose                              |
| File Storage | Local storage / Cloudinary / Firebase |
| Architecture | Client-server                         |

### 1.2 Project Objectives

- Support nested folder creation without a predefined depth limit.
- Provide simple folder navigation through a tree view and breadcrumbs.
- Support PDF upload, preview and download.
- Maintain folder and file data across page refreshes and application restarts.
- Deliver a high-fidelity Google Drive-style interface.

## 2. Product Scope

### 2.1 In Scope

- Folder and subfolder creation.
- Folder renaming and deletion.
- Collapsible folder tree.
- Breadcrumb navigation.
- PDF file upload.
- File listing with name, size and upload date.
- PDF preview and download.
- Responsive user interface.
- Input validation and error handling.
- Persistent folder and file storage.

### 2.2 Bonus Features

- Cloudinary or Firebase file storage.
- Drag-and-drop file upload.
- Upload progress indicator.
- Grid and list view.
- File and folder search.
- Hosted application demo.

Bonus features will be considered after completing the mandatory requirements.

### 2.3 Out of Scope

- User authentication and registration.
- Multi-user access.
- File sharing and access permissions.
- Real-time collaboration.
- File version history.
- Trash and recovery.
- PDF editing.
- Non-PDF file uploads.
- Individual PDF rename and deletion.

The application will operate as a single-user demonstration.

## 3. Functional Requirements

| ID    | Feature               | Requirement and Acceptance Criteria                                                                              |
| ----- | --------------------- | ---------------------------------------------------------------------------------------------------------------- |
| FR-01 | Create Folder         | Users can create folders in My Drive or inside an existing folder. The new folder appears immediately.           |
| FR-02 | Nested Folders        | Users can create subfolders without a predefined nesting depth limit.                                            |
| FR-03 | Folder Tree           | The sidebar displays an expandable and collapsible folder hierarchy.                                             |
| FR-04 | Folder Navigation     | Selecting a folder displays its immediate subfolders and PDF files.                                              |
| FR-05 | Rename Folder         | Users can rename folders without affecting their existing contents. Changes appear across the interface.         |
| FR-06 | Delete Folder         | Users can permanently delete a folder and its contents after confirmation.                                       |
| FR-07 | Breadcrumb Navigation | The current folder path is displayed. Clicking an ancestor navigates to that location.                           |
| FR-08 | PDF Upload            | Users can upload valid PDF files into the selected folder or My Drive. Invalid files are rejected.               |
| FR-09 | File Listing          | Each uploaded PDF displays its original filename, file size and upload date.                                     |
| FR-10 | PDF Preview           | Clicking a PDF filename opens the document in a browser tab or PDF viewer.                                       |
| FR-11 | PDF Download          | Users can download the stored PDF with its original filename.                                                    |
| FR-12 | Operation Feedback    | The application displays loading indicators, success messages, error messages and empty states where applicable. |
| FR-13 | Data Persistence      | Folders and uploaded files remain available after page refreshes and application restarts.                       |

## 4. Product Rules

### 4.1 Folder Management

- My Drive serves as the root location.
- The root cannot be renamed or deleted.
- Folder names cannot be empty or contain path separators.
- Leading and trailing spaces are removed.
- Folder names are limited to 120 characters.
- Duplicate folder names are allowed and distinguished using unique IDs.
- Renaming a folder must preserve its existing subfolders and files.
- Deleting a folder permanently removes its subfolders and associated PDFs.
- A confirmation dialog must appear before deletion.

### 4.2 File Management

| Parameter                    | Specification                    |
| ---------------------------- | -------------------------------- |
| Supported format             | PDF                              |
| Maximum file size            | 20 MB per file                   |
| Duplicate filenames          | Allowed                          |
| Display name                 | Original filename                |
| Internal file identification | Unique identifier                |
| Preview                      | Browser-based PDF viewer         |
| Download                     | Original PDF file                |
| Storage                      | Local or supported cloud storage |

The server must validate both the file type and content. Changing a file extension to `.pdf` must not bypass validation.

Failed uploads must not leave incomplete file entries or unnecessary stored files.

### 4.3 Error Handling

The application should handle the following scenarios:

- Invalid folder names.
- Missing or deleted folders.
- Unsupported file formats.
- Files exceeding the upload limit.
- Upload failures.
- Database connection failures.
- Missing stored files.
- Network and server errors.

Error messages should clearly explain the problem and provide an appropriate next action.

## 5. UI/UX Requirements

The interface should closely replicate Google Drive's layout, typography, spacing, icons and navigation using Material UI components.

### 5.1 Application Layout

| Component     | Description                                     |
| ------------- | ----------------------------------------------- |
| Header        | Application branding and primary navigation     |
| Sidebar       | My Drive, folder hierarchy and expandable tree  |
| New Button    | Create folder and upload PDF actions            |
| Breadcrumb    | Current folder path with clickable ancestors    |
| Main Content  | Subfolders and uploaded PDF files               |
| Action Menu   | Folder rename, delete and file download         |
| Notifications | Success and error messages                      |
| Dialogs       | Folder creation, rename and delete confirmation |

### 5.2 Interaction Requirements

- Highlight the currently selected folder.
- Allow users to expand folders without changing the selected location.
- Update the interface after successful operations without a full-page reload.
- Display meaningful empty states.
- Provide confirmation for destructive operations.
- Maintain consistent icons, colors and spacing.
- Support desktop, tablet and mobile layouts.
- Provide keyboard navigation, visible focus indicators and accessible action labels.

## 6. Non-Functional Requirements

| Category        | Requirement                                                                                     |
| --------------- | ----------------------------------------------------------------------------------------------- |
| Performance     | Folder navigation and common operations should remain responsive with typical demo data.        |
| Security        | Validate user inputs on the server and restrict uploads to valid PDFs.                          |
| Data Integrity  | Maintain consistent relationships between folders, file metadata and stored files.              |
| Reliability     | Handle failed operations without reporting incorrect success states.                            |
| Persistence     | Preserve folder structures and uploaded PDFs across application restarts.                       |
| Maintainability | Keep frontend, backend, business logic and database operations organized into separate modules. |
| Usability       | Provide a consistent and intuitive Google Drive-style experience.                               |
| Accessibility   | Support keyboard interaction and accessible controls.                                           |
| Configuration   | Store environment-specific settings and credentials in environment variables.                   |
| Deployment      | If hosted, the application must use persistent file storage.                                    |

## 7. Acceptance Testing

The following scenarios must be verified before submission.

| Test ID | Test Scenario                                      | Expected Result                                                              |
| ------- | -------------------------------------------------- | ---------------------------------------------------------------------------- |
| TC-01   | Create a folder in My Drive                        | Folder appears in the tree and main panel.                                   |
| TC-02   | Create multiple levels of subfolders               | Folder hierarchy is maintained correctly.                                    |
| TC-03   | Expand and collapse the folder tree                | Tree state changes without incorrect navigation.                             |
| TC-04   | Navigate using breadcrumbs                         | Correct ancestor folder opens.                                               |
| TC-05   | Rename a parent folder                             | Updated name appears throughout the interface and contents remain unchanged. |
| TC-06   | Delete a folder containing subfolders and PDFs     | All associated items are removed after confirmation.                         |
| TC-07   | Upload a valid PDF                                 | File appears with correct metadata.                                          |
| TC-08   | Upload a non-PDF file                              | File is rejected with an appropriate message.                                |
| TC-09   | Upload a file exceeding 20 MB                      | Upload is rejected without creating an incomplete file entry.                |
| TC-10   | Preview an uploaded PDF                            | Correct document opens.                                                      |
| TC-11   | Download an uploaded PDF                           | Original file downloads successfully.                                        |
| TC-12   | Refresh the application                            | Existing folders and files remain available.                                 |
| TC-13   | Restart the backend                                | Stored folders and PDFs remain accessible.                                   |
| TC-14   | Simulate an API failure                            | Appropriate error feedback is displayed.                                     |
| TC-15   | Open the application on a smaller screen           | Navigation and core functionality remain usable.                             |
| TC-16   | Create a folder with an empty name                 | Validation prevents folder creation.                                         |
| TC-17   | Upload a non-PDF file renamed with a PDF extension | Server rejects the invalid file.                                             |

All mandatory test scenarios must pass before the application is considered ready for submission.

## 8. Proposed Submission Package

| Deliverable                   | Description                                                              |
| ----------------------------- | ------------------------------------------------------------------------ |
| Source Code                   | Complete frontend and backend implementation                             |
| README.md                     | Project overview, prerequisites, installation and execution instructions |
| Product Requirements Document | Product scope and functional requirements                                |
| System Design Document        | Application architecture and data flow                                   |
| Database Design               | MongoDB schemas, relationships and indexes                               |
| API Documentation             | API endpoints, request and response formats                              |
| Test Report                   | Executed test cases, results and known issues                            |
| Environment Configuration     | Sample environment file without credentials                              |
| Application Screenshots       | Demonstration of core features                                           |
| Live Demo                     | Hosted application, if available                                         |

### Definition of Done

The project is considered complete when:

- All mandatory functional requirements are implemented and verified.
- The application closely resembles Google Drive.
- Folder and PDF operations work correctly.
- Validation and error handling are implemented.
- Mandatory acceptance tests pass.
- Source code is organized and documented.
- The application can be set up using the README instructions.

---

