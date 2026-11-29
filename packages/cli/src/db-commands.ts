import type { DbConfig, Pool } from "../../kernel/src/connector.ts";
import { validateDbConfig, openPool } from "../../kernel/src/connector.ts";
import { ApplicationError } from "../../kernel/src/error-taxonomy.ts";
import type { IntrospectionConnection } from "../../kernel/src/schema-introspector.ts";
import { introspectSchema } from "../../kernel/src/schema-introspector.ts";

export interface TableRecord {
  readonly name: string;
  readonly columns: readonly { readonly name: string; readonly type: string }[];
}

export interface CliContext {
  readonly pool: Pool;
  readonly tables: Map<string, TableRecord>;
  readonly backups: Set<string>;
}

export function createCliContext(config: DbConfig): Promise<CliContext> {
  return Promise.resolve().then(() => {
    validateDbConfig(config);
    const pool = openPool(config);
    return { pool, tables: new Map(), backups: new Set() };
  });
}

export async function destroyCliContext(ctx: CliContext): Promise<void> {
  await ctx.pool.close();
}

export interface InitResult {
  readonly success: boolean;
  readonly tablesCreated: number;
}

export function dbInit(ctx: CliContext): Promise<InitResult> {
  return Promise.resolve().then(() => {
    if (ctx.tables.size > 0) {
      throw new ApplicationError(
        "CONFLICT",
        "CONFLICT: database already initialized",
        {
          tables: [...ctx.tables.keys()],
        },
      );
    }

    const migrationLedger: TableRecord = {
      name: "_migration_ledger",
      columns: [
        { name: "id", type: "integer" },
        { name: "name", type: "text" },
        { name: "applied_at", type: "timestamp with time zone" },
      ],
    };

    const schemaVersion: TableRecord = {
      name: "_schema_version",
      columns: [{ name: "version", type: "integer" }],
    };

    ctx.tables.set(migrationLedger.name, migrationLedger);
    ctx.tables.set(schemaVersion.name, schemaVersion);

    return { success: true, tablesCreated: ctx.tables.size };
  });
}

function createIntrospectionConnection(
  ctx: CliContext,
): IntrospectionConnection {
  return {
    query(sql: string): Promise<unknown[]> {
      if (sql.includes("information_schema.columns")) {
        const rows: {
          table_name: string;
          column_name: string;
          data_type: string;
        }[] = [];
        for (const [, table] of ctx.tables) {
          for (const col of table.columns) {
            rows.push({
              table_name: table.name,
              column_name: col.name,
              data_type: col.type,
            });
          }
        }
        return Promise.resolve(rows);
      }
      if (sql.includes("_migration_ledger") && sql.includes("INSERT")) {
        return Promise.resolve([]);
      }
      if (sql.includes("_migration_ledger") && sql.includes("SELECT")) {
        const backupName = sql.match(/backup:([^'"]+)/)?.[1];
        if (backupName && ctx.tables.has("_migration_ledger")) {
          return Promise.resolve([{ name: `backup:${backupName}` }]);
        }
        return Promise.resolve([]);
      }
      return Promise.resolve([]);
    },
  };
}

export interface CheckResult {
  readonly success: boolean;
  readonly initialized: boolean;
  readonly tableCount: number;
}

export async function dbCheck(ctx: CliContext): Promise<CheckResult> {
  const conn = createIntrospectionConnection(ctx);
  const tables = await introspectSchema(conn);
  const initialized = tables.length > 0;

  return {
    success: true,
    initialized,
    tableCount: tables.length,
  };
}

export interface BackupResult {
  readonly success: boolean;
  readonly backupId: string;
}

export async function dbBackup(
  ctx: CliContext,
  backupId: string,
): Promise<BackupResult> {
  const conn = createIntrospectionConnection(ctx);
  const tables = await introspectSchema(conn);
  if (tables.length === 0) {
    throw new ApplicationError(
      "NOT_FOUND",
      "NOT_FOUND: no tables to backup",
      {},
    );
  }

  ctx.backups.add(backupId);

  await ctx.pool.query(
    "INSERT INTO _migration_ledger (name, applied_at) VALUES ($1, NOW())",
    [`backup:${backupId}`],
  );

  return { success: true, backupId };
}

export interface RestoreCheckResult {
  readonly success: boolean;
  readonly valid: boolean;
  readonly backupId: string;
}

export async function dbRestoreCheck(
  ctx: CliContext,
  backupId: string,
): Promise<RestoreCheckResult> {
  const conn = createIntrospectionConnection(ctx);
  const rows = await conn.query(
    "SELECT name FROM _migration_ledger WHERE name = $1",
    [`backup:${backupId}`],
  );

  const valid = ctx.backups.has(backupId) || rows.length > 0;

  return { success: true, valid, backupId };
}
