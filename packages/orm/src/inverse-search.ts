import type { DomainNode, DomainLeaf } from "./domain-ast.ts";

export interface InverseHandler {
  readonly field: string;
  readonly path: readonly string[];
  readonly write: (
    value: unknown,
    sourceRecord: Record<string, unknown>,
  ) => Record<string, unknown>;
}

export interface SearchHandler {
  readonly field: string;
  readonly path: readonly string[];
  readonly search: (value: unknown, operator: string) => DomainNode;
}

export function createInverseHandler(
  field: string,
  path: readonly string[],
  writeFn: (
    value: unknown,
    sourceRecord: Record<string, unknown>,
  ) => Record<string, unknown>,
): InverseHandler {
  return { field, path, write: writeFn };
}

export function createSearchHandler(
  field: string,
  path: readonly string[],
  searchFn: (value: unknown, operator: string) => DomainNode,
): SearchHandler {
  return { field, path, search: searchFn };
}

export function applyInverseWrite(
  handlers: readonly InverseHandler[],
  field: string,
  value: unknown,
  sourceRecord: Record<string, unknown>,
): Record<string, unknown> | null {
  const handler = handlers.find((h) => h.field === field);
  if (!handler) {
    return null;
  }
  return handler.write(value, sourceRecord);
}

export function applySearchHandler(
  handlers: readonly SearchHandler[],
  field: string,
  value: unknown,
  operator: string,
): DomainNode | null {
  const handler = handlers.find((h) => h.field === field);
  if (!handler) {
    return null;
  }
  return handler.search(value, operator);
}

export function buildDefaultInverseWrite(
  path: readonly string[],
): (
  value: unknown,
  sourceRecord: Record<string, unknown>,
) => Record<string, unknown> {
  return (value: unknown, _sourceRecord: Record<string, unknown>) => {
    const result: Record<string, unknown> = {};
    let current = result;

    for (let i = 0; i < path.length - 1; i++) {
      current[path[i]] = {};
      current = current[path[i]] as Record<string, unknown>;
    }

    current[path.at(-1)] = value;
    return result;
  };
}

export function buildDefaultSearch(
  path: readonly string[],
): (value: unknown, operator: string) => DomainNode {
  return (value: unknown, operator: string) => {
    const validOperators = [
      "=",
      "!=",
      ">",
      ">=",
      "<",
      "<=",
      "=like",
      "=ilike",
      "in",
      "not in",
    ];
    const op = validOperators.includes(operator) ? operator : "=";
    const leaf: DomainLeaf = [path.join("."), op, value];
    return leaf;
  };
}
