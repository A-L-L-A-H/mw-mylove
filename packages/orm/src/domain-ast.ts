export type DomainOperator =
  | "="
  | "!="
  | ">"
  | "<"
  | ">="
  | "<="
  | "in"
  | "not in"
  | "like"
  | "ilike"
  | "not like"
  | "not ilike"
  | "=like"
  | "=ilike";

export interface DomainLeaf {
  readonly field: string;
  readonly operator: DomainOperator;
  readonly value: unknown;
}

export type DomainNode =
  | DomainLeaf
  | [DomainOperator, DomainNode, DomainNode]
  | [DomainOperator, DomainNode];

export class DomainError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "DomainError";
    this.code = code;
  }
}

const VALID_OPERATORS: readonly DomainOperator[] = [
  "=",
  "!=",
  ">",
  "<",
  ">=",
  "<=",
  "in",
  "not in",
  "like",
  "ilike",
  "not like",
  "not ilike",
  "=like",
  "=ilike",
];

const BINARY_OPS: readonly DomainOperator[] = ["&", "|"];
const UNARY_OPS: readonly DomainOperator[] = ["!", "not"];

export function isValidOperator(op: string): op is DomainOperator {
  return VALID_OPERATORS.includes(op as DomainOperator);
}

export function isBinaryOperator(op: string): op is DomainOperator {
  return BINARY_OPS.includes(op as DomainOperator);
}

export function isUnaryOperator(op: string): op is DomainOperator {
  return UNARY_OPS.includes(op as DomainOperator);
}

export function isLeaf(
  node: DomainNode | null | undefined,
): node is DomainLeaf {
  return (
    typeof node === "object" &&
    node !== null &&
    !Array.isArray(node) &&
    "field" in node &&
    "operator" in node &&
    "value" in node
  );
}

export function validateDomain(domain: DomainNode): void {
  if (isLeaf(domain)) {
    if (!isValidOperator(domain.operator)) {
      throw new DomainError(
        "DOMAIN_OPERATOR_INVALID",
        `Invalid operator: ${domain.operator}`,
      );
    }
    return;
  }

  if (Array.isArray(domain)) {
    const [op, ...args] = domain;
    if (isBinaryOperator(op)) {
      if (args.length !== 2) {
        throw new DomainError(
          "DOMAIN_INVALID",
          `Binary operator ${op} requires 2 arguments`,
        );
      }
      validateDomain(args[0]);
      validateDomain(args[1]);
    } else if (isUnaryOperator(op)) {
      if (args.length !== 1) {
        throw new DomainError(
          "DOMAIN_INVALID",
          `Unary operator ${op} requires 1 argument`,
        );
      }
      validateDomain(args[0]);
    } else if (domain.length === 3) {
      // Leaf-like array [field, operator, value]
      if (!isValidOperator(op)) {
        throw new DomainError(
          "DOMAIN_OPERATOR_INVALID",
          `Invalid operator: ${op}`,
        );
      }
      return;
    } else {
      throw new DomainError(
        "DOMAIN_OPERATOR_INVALID",
        `Invalid operator: ${op}`,
      );
    }
    return;
  }

  throw new DomainError("DOMAIN_INVALID", "Domain must be a leaf or array");
}

export function normalizeDomain(domain: DomainNode): DomainNode {
  if (isLeaf(domain)) {
    return domain;
  }

  if (Array.isArray(domain)) {
    const [op, ...args] = domain;
    if (isBinaryOperator(op) || isUnaryOperator(op)) {
      return [op, ...args.map(normalizeDomain)] as DomainNode;
    }
    // It's a leaf-like array [operator, field, value] - standard Odoo format
    if (domain.length === 3 && isValidOperator(op)) {
      return { field: String(args[0]), operator: op, value: args[1] };
    }
    // It's a leaf-like array [field, operator, value] - alternative format
    if (domain.length === 3 && isValidOperator(args[0] as string)) {
      return {
        field: String(op),
        operator: args[0] as DomainOperator,
        value: args[1],
      };
    }
  }

  throw new DomainError("DOMAIN_INVALID", "Invalid domain structure");
}

export function evaluateDomain(
  domain: DomainNode,
  record: Record<string, unknown>,
): boolean {
  const normalized = normalizeDomain(domain);
  validateDomain(normalized);

  if (isLeaf(normalized)) {
    const fieldValue = record[normalized.field];
    return evaluateLeaf(fieldValue, normalized.operator, normalized.value);
  }

  const [op, ...args] = normalized;
  if (isBinaryOperator(op)) {
    const left = evaluateDomain(args[0], record);
    const right = evaluateDomain(args[1], record);
    return op === "&" ? left && right : left || right;
  }

  if (isUnaryOperator(op)) {
    return !evaluateDomain(args[0], record);
  }

  throw new DomainError("DOMAIN_INVALID", `Unknown operator: ${op}`);
}

function evaluateLeaf(
  fieldValue: unknown,
  operator: DomainOperator,
  value: unknown,
): boolean {
  switch (operator) {
    case "=": {
      return fieldValue === value;
    }
    case "!=": {
      return fieldValue !== value;
    }
    case ">": {
      return (fieldValue as number) > (value as number);
    }
    case "<": {
      return (fieldValue as number) < (value as number);
    }
    case ">=": {
      return (fieldValue as number) >= (value as number);
    }
    case "<=": {
      return (fieldValue as number) <= (value as number);
    }
    case "in": {
      return (value as unknown[]).includes(fieldValue);
    }
    case "not in": {
      return !(value as unknown[]).includes(fieldValue);
    }
    case "like": {
      return String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "ilike": {
      return String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "not like": {
      return !String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "not ilike": {
      return !String(fieldValue)
        .toLowerCase()
        .includes(String(value).toLowerCase().replaceAll("%", ""));
    }
    case "=like": {
      return (
        String(fieldValue).toLowerCase() ===
        String(value).toLowerCase().replaceAll("%", "")
      );
    }
    case "=ilike": {
      return (
        String(fieldValue).toLowerCase() ===
        String(value).toLowerCase().replaceAll("%", "")
      );
    }
    default: {
      throw new DomainError(
        "DOMAIN_OPERATOR_INVALID",
        `Unsupported operator: ${operator}`,
      );
    }
  }
}
