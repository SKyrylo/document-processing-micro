# 0003. Document uploads use real AWS S3, presigned PUT, and Next server actions

- Status: Accepted
- Date: 2027-01-02

## Context

ADR 0001 chose browser uploads with presigned URLs. Before implementation,
three details were still open: where files are stored in development, which
presigned upload style Nest issues, and how the Next.js documents page talks to
Nest for the JSON steps.

## Options considered

Storage:
1. A local S3-compatible container in docker-compose.
2. A real AWS S3 bucket.

Presign style:
1. Presigned PUT, with Content-Type and Content-Length signed.
2. Presigned POST with a size-range policy.

Next to Nest:
1. Next server actions and server components that forward the access cookie.
2. Browser fetch directly to Nest with credentials included.

## Decision

The user chose:
- Real AWS S3 for development and production.
- Presigned PUT.
- Next server actions and server components for the JSON calls.

The file bytes still go straight from the browser to S3. Nest never receives
the file.

## Consequences

- Nest needs the AWS SDK (`@aws-sdk/client-s3` and
  `@aws-sdk/s3-request-presigner`) and environment variables for region,
  bucket, and credentials. Secrets stay in env files, never in the client.
- The bucket stays private. The browser only gets a short-lived URL for one
  key.
- The bucket CORS rule must allow PUT from the frontend origin and the
  Content-Type header.
- The browser PUT must send exactly the Content-Type and body length that Nest
  signed, or S3 rejects the request.
- Nest must still verify the object with HeadObject on "upload complete",
  because the UI and the signature are not the final authority on file size.
- Next server actions forward the `access_token` cookie to Nest. They must not
  proxy the PDF bytes.
