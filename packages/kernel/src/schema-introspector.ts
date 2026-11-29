export interface ColumnInfo {
  readonly name: string;
  readonly type: string;
}

export interface TableInfo {
  readonly name: string;
  readonly columns: readonly ColumnInfo[];
}

export interface IntrospectionConnection {
  query(sql: string, params?: readonly unknown[]): Promise<unknown[]>;
}

interface IntrospectionRow {
  table_name: string;
  column_name: string;
  data_type: string;
}

export async function introspectSchema(
  conn: IntrospectionConnection,
): Promise<readonly TableInfo[]> {
  const rows = (await conn.query(
    "SELECT table_name, column_name, data_type " +
      "FROM information_schema.columns " +
      "ORDER BY table_name, ordinal_position",
  )) as readonly IntrospectionRow[];

  const tables = new Map<string, ColumnInfo[]>();
  for (const row of rows) {
    const columns = tables.get(row.table_name) ?? [];
    columns.push({ name: row.column_name, type: row.data_type });
    tables.set(row.table_name, columns);
  }
  return [...tables.entries()].map(([name, columns]) => ({ name, columns }));
}
