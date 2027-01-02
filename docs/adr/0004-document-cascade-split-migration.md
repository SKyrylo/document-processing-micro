# 0004. Document upload fields and user cascade land in two migrations

- Status: Accepted
- Date: 2027-01-02

## Context

The Document model needs upload metadata and `onDelete: Cascade` on its
relation to User. `prisma migration plan` failed with
`MIGRATION.PLANNING_FAILED` for
`database/public/Document/foreign-key:userId->public.User(id)`.

The installed planner is `@prisma/orm-toolchain` 8.0.0-rc.18. That planner
refuses a foreign-key `onDelete` change. Prisma 8.0.0-rc.20 added planning for
that change by dropping the foreign key and adding it back.

The Document foreign key itself is otherwise unchanged: same columns, same
backing index `Document_userId_idx_a489d58a`.

## Options considered

1. Stay on the current Prisma versions. Plan and apply the upload-field
   changes with Cascade left off, then add Cascade and hand-write one
   migration that drops and recreates `Document_userId_fkey`.
2. Upgrade Prisma to current 8.0.x so one `migration plan` can include the
   foreign-key change. This is a larger jump from rc.18 and may need contract
   or code updates.
3. Stay on the current Prisma versions and hand-write the whole migration,
   including columns, the dropped `type` field, the enum check, indexes, and
   the cascade foreign key.

## Decision

The user chose option 1, then confirmed it after the hand-written cascade
step was called out.

The upload-field migration is planned by Prisma with Cascade temporarily
removed from the contract. After that migration is applied, Cascade is put
back on `Document.user` and the foreign-key change is written by hand.

## Consequences

- Two migrations are required. The first can be planned. The second cannot
  be planned by the installed toolchain.
- Skipping the second migration leaves Postgres on the default delete
  behavior while the contract says Cascade.
- The hand-written migration must drop `Document_userId_fkey` and add it
  again with `onDelete: 'cascade'`, then be self-emitted before `db migrate`.
- Prisma stays on the versions already pinned in `nest-service/package.json`.
