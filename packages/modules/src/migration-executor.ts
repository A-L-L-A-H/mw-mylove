export interface ColumnDefinition {
  readonly name: string;
  readonly type: string;
  readonly nullable: boolean;
  readonly defaultValue?: string;
}

export interface TableMigration {
  readonly tableName: string;
  readonly addColumns: readonly ColumnDefinition[];
  readonly alterColumns: readonly {
    readonly name: string;
    readonly nullable: boolean;
    readonly type?: string;
  }[];
  readonly dropColumns: readonly string[];
}

export interface MigrationContext {
  readonly moduleId: string;
  readonly migrationId: string;
  readonly fromVersion: string;
  readonly toVersion: string;
  readonly checksum: string;
  readonly expectedChecksum?: string;
  readonly tables: readonly TableMigration[];
}

export interface MigrationResult {
  readonly success: boolean;
  readonly executedSteps: readonly string[];
  readonly errors: readonly string[];
  readonly checksumVerified: boolean;
}

export interface MigrationExecutor {
  execute(context: MigrationContext): Promise<MigrationResult>;
  verifyChecksum(context: MigrationContext, expectedChecksum: string): boolean;
  addNullableColumn(tableName: string, column: ColumnDefinition): Promise<void>;
  backfillColumn(
    tableName: string,
    columnName: string,
    compute: (row: Record<string, unknown>) => unknown,
  ): Promise<void>;
  setNotNull(tableName: string, columnName: string): Promise<void>;
}

export function createMigrationExecutor(): MigrationExecutor {
  const executedSteps: string[] = [];
  const record = (step: string): Promise<void> =>
    Promise.resolve().then(() => {
      executedSteps.push(step);
    });

  return {
    async execute(context): Promise<MigrationResult> {
      const errors: string[] = [];
      const localExecuted: string[] = [];

      try {
        const expected = context.expectedChecksum ?? context.checksum;
        if (!this.verifyChecksum(context, expected)) {
          errors.push("Checksum verification failed");
          return {
            success: false,
            executedSteps: localExecuted,
            errors,
            checksumVerified: false,
          };
        }

        for (const table of context.tables) {
          for (const column of table.addColumns) {
            await this.addNullableColumn(table.tableName, column);
            localExecuted.push(`add_column:${table.tableName}.${column.name}`);

            if (!column.nullable) {
              await this.backfillColumn(
                table.tableName,
                column.name,
                (_row) => column.defaultValue ?? null,
              );
              localExecuted.push(`backfill:${table.tableName}.${column.name}`);
              await this.setNotNull(table.tableName, column.name);
              localExecuted.push(
                `set_not_null:${table.tableName}.${column.name}`,
              );
            } else if (column.defaultValue !== undefined) {
              await this.backfillColumn(
                table.tableName,
                column.name,
                (_row) => column.defaultValue,
              );
              localExecuted.push(`backfill:${table.tableName}.${column.name}`);
            }
          }

          for (const alter of table.alterColumns) {
            if (!alter.nullable) {
              await this.setNotNull(table.tableName, alter.name);
              localExecuted.push(
                `alter_not_null:${table.tableName}.${alter.name}`,
              );
            }
          }
        }

        return {
          success: errors.length === 0,
          executedSteps: localExecuted,
          errors,
          checksumVerified: true,
        };
      } catch (error) {
        errors.push(error instanceof Error ? error.message : "Unknown error");
        return {
          success: false,
          executedSteps: localExecuted,
          errors,
          checksumVerified: false,
        };
      }
    },

    verifyChecksum(context, expectedChecksum): boolean {
      return context.checksum === expectedChecksum;
    },

    addNullableColumn(tableName, column): Promise<void> {
      return record(`add_column:${tableName}.${column.name}`);
    },

    backfillColumn(tableName, columnName, _compute): Promise<void> {
      return record(`backfill:${tableName}.${columnName}`);
    },

    setNotNull(tableName, columnName): Promise<void> {
      return record(`set_not_null:${tableName}.${columnName}`);
    },
  };
}
