import type { DomainNode } from "./domain-ast.ts";
import { normalizeDomain, isLeaf } from "./domain-ast.ts";

export interface CompiledQuery {
  readonly sql: string;
  readonly params: readonly unknown[];
}

export class DomainSqlCompilerError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "DomainSqlCompilerError";
    this.code = code;
  }
}

const OPERATOR_MAP: Record<string, string> = {
  "=": "=",
  "!=": "!=",
  ">": ">",
  "<": "<",
  ">=": ">=",
  "<=": "<=",
  in: "IN",
  "not in": "NOT IN",
  like: "LIKE",
  ilike: "ILIKE",
  "not like": "NOT LIKE",
  "not ilike": "NOT ILIKE",
  "=like": "=",
  "=ilike": "=",
};

export function compileDomain(
  domain: DomainNode,
  options: {
    readonly tableAlias?: string;
    readonly allowedColumns?: readonly string[];
  } = {},
): CompiledQuery {
  const normalized = normalizeDomain(domain);
  const params: unknown[] = [];

  function addParam(value: unknown): string {
    params.push(value);
    return `$${params.length}`;
  }

  function compileNode(node: DomainNode): string {
    if (isLeaf(node)) {
      const column = options.tableAlias
        ? `${options.tableAlias}.${node.field}`
        : node.field;

      if (
        options.allowedColumns &&
        !options.allowedColumns.includes(node.field)
      ) {
        throw new DomainSqlCompilerError(
          "COLUMN_NOT_ALLOWED",
          `Column ${node.field} is not allowed in domain`,
        );
      }

      const sqlOp = OPERATOR_MAP[node.operator];
      if (!sqlOp) {
        throw new DomainSqlCompilerError(
          "DOMAIN_OPERATOR_INVALID",
          `Unknown operator: ${node.operator}`,
        );
      }

      if (node.operator === "in" || node.operator === "not in") {
        const values = node.value as readonly unknown[];
        if (!Array.isArray(values) || values.length === 0) {
          throw new DomainSqlCompilerError(
            "DOMAIN_INVALID",
            "IN/NOT IN requires non-empty array",
          );
        }
        const placeholders = values.map((v) => addParam(v)).join(", ");
        return `${column} ${sqlOp} (${placeholders})`;
      }

      if (
        node.operator === "like" ||
        node.operator === "ilike" ||
        node.operator === "not like" ||
        node.operator === "not ilike"
      ) {
        return `${column} ${sqlOp} ${addParam(node.value)}`;
      }

      if (node.operator === "=like" || node.operator === "=ilike") {
        return `${column} = ${addParam(node.value)}`;
      }

      return `${column} ${sqlOp} ${addParam(node.value)}`;
    }

    if (Array.isArray(node)) {
      const [op, ...args] = node;
      if (op === "&") {
        return `(${args.map(compileNode).join(" AND ")})`;
      }
      if (op === "|") {
        return `(${args.map(compileNode).join(" OR ")})`;
      }
      if (op === "!" || op === "not") {
        return `(NOT ${compileNode(args[0])})`;
      }
    }

    throw new DomainSqlCompilerError(
      "DOMAIN_INVALID",
      "Invalid domain structure",
    );
  }

  const whereClause = compileNode(normalized);
  return { sql: `WHERE ${whereClause}`, params };
}

export function compileSelect(
  domain: DomainNode,
  options: {
    readonly table: string;
    readonly tableAlias?: string;
    readonly columns?: readonly string[];
    readonly allowedColumns?: readonly string[];
    readonly orderBy?: string;
    readonly limit?: number;
    readonly offset?: number;
  },
): CompiledQuery {
  const { sql: whereSql, params } = compileDomain(domain, {
    tableAlias: options.tableAlias,
    allowedColumns: options.allowedColumns,
  });

  const columns = options.columns?.join(", ") || "*";
  const alias = options.tableAlias ? ` AS ${options.tableAlias}` : "";
  let sql = `SELECT ${columns} FROM ${options.table}${alias} ${whereSql}`;

  if (options.orderBy) {
    if (
      !/^[a-zA-Z_][a-zA-Z0-9_]*(\.[a-zA-Z_][a-zA-Z0-9_]*)?( (ASC|DESC))?$/.test(
        options.orderBy,
      )
    ) {
      throw new DomainSqlCompilerError(
        "INVALID_ORDER_BY",
        "Invalid ORDER BY clause",
      );
    }
    sql += ` ORDER BY ${options.orderBy}`;
  }

  if (options.limit !== undefined) {
    if (!Number.isInteger(options.limit) || options.limit < 0) {
      throw new DomainSqlCompilerError(
        "INVALID_LIMIT",
        "LIMIT must be non-negative integer",
      );
    }
    sql += ` LIMIT ${options.limit}`;
  }

  if (options.offset !== undefined) {
    if (!Number.isInteger(options.offset) || options.offset < 0) {
      throw new DomainSqlCompilerError(
        "INVALID_OFFSET",
        "OFFSET must be non-negative integer",
      );
    }
    sql += ` OFFSET ${options.offset}`;
  }

  return { sql, params };
}

export function compileCount(
  domain: DomainNode,
  options: {
    readonly table: string;
    readonly tableAlias?: string;
    readonly allowedColumns?: readonly string[];
  },
): CompiledQuery {
  const { sql: whereSql, params } = compileDomain(domain, {
    tableAlias: options.tableAlias,
    allowedColumns: options.allowedColumns,
  });

  const alias = options.tableAlias ? ` AS ${options.tableAlias}` : "";
  const sql = `SELECT COUNT(*) FROM ${options.table}${alias} ${whereSql}`;
  return { sql, params };
}
