export interface ExternalId {
  module: string;
  key: string;
}

const EXTERNAL_ID_PATTERN = /^([a-z][a-z0-9_]*)\.([a-z][a-z0-9_]*)$/;

export class InvalidExternalIdError extends Error {
  readonly code = "INVALID_EXTERNAL_ID";

  constructor(value: string) {
    super(
      `INVALID_EXTERNAL_ID: expected module.record_key, received ${JSON.stringify(value)}`,
    );
    this.name = "InvalidExternalIdError";
  }
}

export function parseExternalId(value: string): ExternalId {
  const [, module, key] = EXTERNAL_ID_PATTERN.exec(value) ?? [];
  if (module === undefined || key === undefined)
    throw new InvalidExternalIdError(value);
  return { module, key };
}
