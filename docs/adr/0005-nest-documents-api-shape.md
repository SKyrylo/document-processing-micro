# 0005. Nest documents API uses REST upload routes, UUID object keys, and 15-minute presigned URLs

- Status: Accepted
- Date: 2027-01-02

## Context

The Document table now stores upload metadata. Nest still needs the HTTP API
that creates a pending document, returns a presigned PUT URL, confirms the
object in S3, and lists the current user's documents. ADR 0001 and ADR 0003
already chose presigned PUT, PDF only, a 100 MB limit, and Next server actions
for the JSON calls.

Three details were still open: the route names, the S3 key format, and how
long a presigned URL stays valid.

## Options considered

Routes:
1. `POST /documents`, `POST /documents/:id/complete`, `GET /documents`.
2. `POST /documents/presign`, `POST /documents/:id/complete`, `GET /documents`.
3. `POST /documents/upload-url`, `POST /documents/:id/uploaded`, `GET /documents`.

Object key:
1. `uploads/<userId>/<uuid>.pdf`.
2. `uploads/<userId>/<random hex>.pdf`.
3. `uploads/<userId>/<sanitized filename>`, which can collide unless a unique
   id is added.

Presigned URL lifetime:
1. 15 minutes.
2. 5 minutes.
3. 60 minutes.

## Decision

The user chose:
- `POST /documents`, `POST /documents/:id/complete`, and `GET /documents`.
- Object keys of the form `uploads/<userId>/<uuid>.pdf`.
- A 15-minute presigned PUT URL.

Every route requires the existing auth guard. Lookups include the logged-in
`userId`. A missing document, or a document owned by another user, returns 404.

## Consequences

- Nest generates the key before insert, so `s3Key` can stay required.
- The original filename is stored in `Document.name` and is not part of the
  object key.
- The browser PUT must finish within 15 minutes, or Nest must issue a new URL.
- Complete still verifies the object with HeadObject. The presigned URL is not
  the final authority on size or content type.
