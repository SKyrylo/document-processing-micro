# Next.js documents upload page

- Date: 2027-01-02
- Status: Draft, waiting for user review

## Goal

Turn `/` into a documents page where a logged-in user can upload one PDF at a
time and see a history list of their documents.

The Nest API for this page already exists:

- `POST /documents`
- `POST /documents/:id/complete`
- `GET /documents`

This step does not add a retry endpoint or a Retry button.

## Decisions already made

- ADR 0001: browser uploads with presigned URLs; PDF only; max 100 MB; history
  list; per-file progress; the user writes the frontend code.
- ADR 0003: Next server actions and server components for JSON calls to Nest.
  The browser PUTs file bytes straight to S3.
- ADR 0005: `POST /documents`, `POST /documents/:id/complete`, `GET /documents`.
- This brainstorm: one PDF at a time; show every status in the list; pending and
  failed rows are display-only; server page plus a client upload widget.

## Architecture

`/` stays the authenticated documents page. `proxy.ts` already redirects
anonymous users to `/auth/login`.

- A server component loads `GET /documents` and renders the page.
- A client component owns the file input, Upload button, progress, and errors.
- Server actions call Nest for `POST /documents` and
  `POST /documents/:id/complete`, forwarding the `access_token` cookie.
- The browser uploads with `XMLHttpRequest` so the page can show progress.
- Next never receives the PDF bytes.

One upload:

1. The UI accepts only a `.pdf` file of at most 100 MB.
2. A server action calls Nest `POST /documents` with `{ name, sizeBytes }`.
3. The browser `PUT`s the file to `uploadUrl` with `Content-Type: application/pdf`.
   The browser sets `Content-Length`. The client must not set `Content-Length`.
4. After the PUT succeeds, a server action calls
   `POST /documents/:id/complete` once.
5. The page refreshes the list from `GET /documents`.

Complete is a single confirmation call after the PUT. This page does not poll
`POST /documents/:id/complete`.

## Files

- Modify `next-service/app/page.tsx`: keep it a server component. Render the
  header, logout, upload widget, and history list. Load documents on the server.
- Create `next-service/app/documents/list.ts`: read the `access_token` cookie and
  call Nest `GET /documents`.
- Create `next-service/app/documents/actions.ts`: server actions
  `createDocumentUpload` and `completeDocumentUpload`.
- Create `next-service/app/documents/upload-form.tsx`: client upload widget.
- Create `next-service/app/documents/history-list.tsx`: server component that
  shows name, size, status, and created time.

Nest calls from Next use `process.env.API_URL`, the same pattern as login and
logout. Server-side Nest requests send
`Cookie: access_token=<value>`.

## UI rules

- One file input, one Upload button.
- Accept `.pdf` only, max 100 MB, and a filename of at most 255 characters,
  matching Nest.
- Nest `GET /documents` returns `id`, `name`, `contentType`, `sizeBytes`,
  `status`, `error`, `createdAt`, and `updatedAt`.
- Show upload progress while the S3 PUT is in flight.
- Disable the button while an upload is running.
- History rows show name, size, status, and created time.
- Status values come from Nest: `pending_upload`, `uploaded`, `processing`,
  `done`, `failed`.
- If a row has `error`, show that text.
- Keep the existing Log Out button.

## Error handling

- Reject a non-PDF or a file over 100 MB in the UI before calling Nest.
- If `POST /documents` fails, show the error and do not PUT to S3.
- If the S3 PUT fails, show an upload error. Refresh the list. The row stays
  `pending_upload`.
- If the PUT succeeds and complete fails, show the complete error and refresh
  the list.
- A Nest 401 follows the existing login/refresh behavior.
- No Retry button in this step. The user can upload the same file again as a
  new document.

## Out of scope

- Multi-file upload
- Retry, including a new Nest presigned-URL endpoint
- Python processing, gRPC, and polling for `processing` / `done`
- A new test runner in `next-service`

## Verification

`next-service` currently has lint and no test runner. Verify this page in the
browser at `http://localhost:3001`:

1. Log in and open `/`.
2. Upload a valid PDF. Confirm progress appears, complete runs once, and the
   list shows `uploaded`.
3. Choose a `.txt` file. Confirm the UI rejects it and Nest is not called.
4. Choose a PDF larger than 100 MB if a fixture is available. Confirm the UI
   rejects it.
5. Confirm Log Out still works.
6. Run `npm run lint` in `next-service`.

## Implementation note

ADR 0001 says the user writes the frontend code. After this spec is approved,
the next artifact is an implementation plan the user can follow.
