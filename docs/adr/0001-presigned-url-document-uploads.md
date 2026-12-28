# 0001. Browser uploads documents to S3 with presigned URLs

- Status: Accepted
- Date: 2026-12-27

## Context

Users upload documents (PDF) that the Python service later processes. The
browser must not hold S3 credentials, and Nest is the trusted component that
knows who the user is. Files can be large (up to 100 MB).

## Options considered

1. **Presigned URL (browser PUTs straight to S3).** Nest authenticates the user,
   creates a `Document` record and returns a short-lived presigned PUT URL for a
   key scoped to the user. The browser uploads directly, then tells Nest the key.
   Files never pass through Nest/Next; real upload progress; needs bucket CORS and
   a "verify the object exists and belongs to the user" step in Nest.
2. **Upload through Nest.** Simplest flow, no CORS, but every file streams
   through Nest (memory, bandwidth) and Nest becomes the upload bottleneck.
3. **Upload through a Next server route/action.** Hides S3 from the browser but
   makes Next a file proxy and runs into body size limits.

## Decision

Option 1, presigned URLs (the recommended option), chosen by the user.

Frontend scope chosen with it:
- PDF only, max 100 MB per file.
- Login/register pages and a documents page with upload (per-file progress and
  status) and a list of previously uploaded documents, plus logout.
- The user writes the frontend and backend code themselves; backend endpoints
  are not implemented yet.

## Consequences

- Nest needs: a presign endpoint, a "upload complete" endpoint that validates the
  key, and a list endpoint for the history view.
- The S3 bucket needs a CORS rule allowing PUT from the frontend origin.
- A 100 MB limit must be enforced both in the UI and in the presigned request
  (content-length condition / server-side check), since UI checks are bypassable.
- Next.js does not need to proxy file bytes, so no body-size configuration there.
