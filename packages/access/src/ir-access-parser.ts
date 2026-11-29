export type AccessOperation = "c" | "r" | "u" | "d";

export interface AccessRow {
  readonly model: string;
  readonly group: string;
  readonly operations: readonly AccessOperation[];
}

export class AccessParserError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "AccessParserError";
    this.code = code;
  }
}

const VALID_OPERATIONS = new Set<string>(["c", "r", "u", "d"]);

export function parseOperations(token: string): AccessOperation[] {
  if (token.length === 0) {
    throw new AccessParserError(
      "ACCESS_OP_INVALID",
      "Invalid operation token: empty",
    );
  }

  const seen = new Set<AccessOperation>();
  const result: AccessOperation[] = [];

  for (const char of token.toLowerCase()) {
    if (!VALID_OPERATIONS.has(char)) {
      throw new AccessParserError(
        "ACCESS_OP_INVALID",
        `Invalid operation token '${char}' in '${token}'`,
      );
    }
    const op = char as AccessOperation;
    if (!seen.has(op)) {
      seen.add(op);
      result.push(op);
    }
  }
  return result;
}

export function parseIrAccessCsv(csv: string): AccessRow[] {
  const lines = csv.split(/\r?\n/).filter((line) => line.trim().length > 0);
  if (lines.length === 0) {
    throw new AccessParserError("ACCESS_CSV_EMPTY", "ir.access CSV is empty");
  }

  const header = lines[0].split(",").map((h) => h.trim());
  const modelIdx = header.indexOf("model");
  const groupIdx = header.indexOf("group");
  const opsIdx = header.indexOf("perm");

  if (modelIdx === -1 || groupIdx === -1 || opsIdx === -1) {
    throw new AccessParserError(
      "ACCESS_CSV_HEADER_INVALID",
      "ir.access CSV requires columns: model,group,perm",
    );
  }

  const rows: AccessRow[] = [];
  for (const line of lines.slice(1)) {
    const parts = line.split(",").map((p) => p.trim());
    rows.push({
      model: parts[modelIdx],
      group: parts[groupIdx],
      operations: parseOperations(parts[opsIdx]),
    });
  }
  return rows;
}
