export const MAX_IDENTIFIER_LENGTH = 63;

export class IdentifierNormalizerError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(message);
    this.name = "IdentifierNormalizerError";
    this.code = code;
  }
}

export function normalizeIdentifier(input: string): string {
  if (input.length > MAX_IDENTIFIER_LENGTH) {
    throw new IdentifierNormalizerError(
      "IDENTIFIER_TOO_LONG",
      `Identifier "${input}" exceeds maximum length of ${MAX_IDENTIFIER_LENGTH} characters`,
    );
  }

  return input
    .toLowerCase()
    .replaceAll(".", "_")
    .replaceAll(/[^a-z0-9_]/g, "")
    .replaceAll(/^_+|_+$/g, "");
}

export function normalizeModelName(name: string): string {
  return normalizeIdentifier(name);
}

export function normalizeTableName(name: string): string {
  return normalizeIdentifier(name);
}

export function normalizeColumnName(name: string): string {
  return normalizeIdentifier(name);
}
