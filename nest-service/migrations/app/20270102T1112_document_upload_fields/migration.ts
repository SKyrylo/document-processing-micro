#!/usr/bin/env -S node
import type { Contract as End } from '../../snapshots/896fc79b61fe2c42b4c1487a80db92733e7c9c9e32ab25ccc73ea52011a7ade0/contract';
import endContract from '../../snapshots/896fc79b61fe2c42b4c1487a80db92733e7c9c9e32ab25ccc73ea52011a7ade0/contract.json' with { type: 'json' };
import type { Contract as Start } from '../../snapshots/9b2b9d2b30683d39d040d171a826570da4fdc961df9909982cb5cedf2c82003f/contract';
import startContract from '../../snapshots/9b2b9d2b30683d39d040d171a826570da4fdc961df9909982cb5cedf2c82003f/contract.json' with { type: 'json' };
import { Migration, MigrationCLI, col, lit, sql } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropColumn({ schema: 'public', table: 'Document', column: 'type' }),
      this.addColumn({
        schema: 'public',
        table: 'Document',
        column: col('error', 'text', { codecRef: { codecId: 'pg/text@1' } }),
      }),
      this.addColumn({
        schema: 'public',
        table: 'Document',
        column: col('status', 'text', {
          notNull: true,
          default: lit('pending_upload'),
          codecRef: { codecId: 'pg/text@1' },
        }),
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Document',
        column: 'contentType',
        type: 'text',
        temporaryDefault: sql`''`,
      }),
      this.addRequiredColumnToEmptyTable({
        schema: 'public',
        table: 'Document',
        column: 's3Key',
        type: 'text',
      }),
      this.addColumnWithTemporaryDefault({
        schema: 'public',
        table: 'Document',
        column: 'sizeBytes',
        type: 'int4',
        temporaryDefault: sql`0`,
      }),
      this.addCheckConstraint({
        schema: 'public',
        table: 'Document',
        constraint: 'Document_status_check_2229ff56',
        expression: sql`"status" IN ('pending_upload', 'uploaded', 'processing', 'done', 'failed')`,
      }),
      this.addUnique({
        schema: 'public',
        table: 'Document',
        constraint: 'Document_s3Key_key',
        columns: ['s3Key'],
      }),
      this.createIndex({
        schema: 'public',
        table: 'Document',
        index: 'Document_userId_createdAt_idx_f726f04a',
        columns: ['userId', 'createdAt'],
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
