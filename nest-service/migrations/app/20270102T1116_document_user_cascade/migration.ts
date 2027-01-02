#!/usr/bin/env -S node
import type { Contract as Start } from '../../snapshots/896fc79b61fe2c42b4c1487a80db92733e7c9c9e32ab25ccc73ea52011a7ade0/contract';
import startContract from '../../snapshots/896fc79b61fe2c42b4c1487a80db92733e7c9c9e32ab25ccc73ea52011a7ade0/contract.json' with { type: 'json' };
import type { Contract as End } from '../../snapshots/ba55cc5bd9589757b057ffd192437c476928c6f3ea051f79e439c4105cf1e635/contract';
import endContract from '../../snapshots/ba55cc5bd9589757b057ffd192437c476928c6f3ea051f79e439c4105cf1e635/contract.json' with { type: 'json' };
import { Migration, MigrationCLI } from '@prisma/orm-postgres/migration';

export default class M extends Migration<Start, End> {
  override readonly startContractJson = startContract;
  override readonly endContractJson = endContract;

  override get operations() {
    return [
      this.dropConstraint({
        schema: 'public',
        table: 'Document',
        constraint: 'Document_userId_fkey',
        kind: 'foreignKey',
      }),
      this.addForeignKey({
        schema: 'public',
        table: 'Document',
        foreignKey: {
          name: 'Document_userId_fkey',
          columns: ['userId'],
          references: { schema: 'public', table: 'User', columns: ['id'] },
          onDelete: 'cascade',
        },
      }),
    ];
  }
}

MigrationCLI.run(import.meta.url, M);
