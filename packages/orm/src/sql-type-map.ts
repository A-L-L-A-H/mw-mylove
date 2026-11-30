export type FieldType =
  | "Char"
  | "Text"
  | "Integer"
  | "Float"
  | "Boolean"
  | "Date"
  | "Datetime"
  | "Monetary"
  | "Selection"
  | "Many2one"
  | "One2many"
  | "Many2many"
  | "Binary"
  | "Html"
  | "Json";

export interface SqlTypeMapping {
  readonly pgType: string;
  readonly precision?: number;
  readonly scale?: number;
}

export const SQL_TYPE_MAP: Readonly<Record<FieldType, SqlTypeMapping>> = {
  Char: { pgType: "varchar(255)" },
  Text: { pgType: "text" },
  Integer: { pgType: "integer" },
  Float: { pgType: "double precision" },
  Boolean: { pgType: "boolean" },
  Date: { pgType: "date" },
  Datetime: { pgType: "timestamptz" },
  Monetary: { pgType: "numeric", precision: 16, scale: 4 },
  Selection: { pgType: "varchar(64)" },
  Many2one: { pgType: "integer" },
  One2many: { pgType: "integer" },
  Many2many: { pgType: "integer" },
  Binary: { pgType: "bytea" },
  Html: { pgType: "text" },
  Json: { pgType: "jsonb" },
} as const;

export function getSqlType(fieldType: FieldType): SqlTypeMapping {
  return SQL_TYPE_MAP[fieldType];
}

export function sqlTypeForMonetary(precision = 16, scale = 4): SqlTypeMapping {
  return { pgType: "numeric", precision, scale };
}

export function sqlTypeForDatetime(): SqlTypeMapping {
  return { pgType: "timestamptz" };
}
