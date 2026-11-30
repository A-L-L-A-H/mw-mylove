export class ExternalIdOwnerError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "ExternalIdOwnerError";
  }
}

export interface ExternalIdRecord {
  readonly externalId: string;
  readonly model: string;
  readonly ownerAddon: string;
  readonly references: readonly string[];
}

const ADDON_NAME = /^[a-z][a-z0-9_]*$/;
const DOTTED_NAME = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/;

export class ExternalIdOwnerRegistry {
  private readonly records = new Map<string, ExternalIdRecord>();

  register(
    externalId: string,
    model: string,
    ownerAddon: string,
  ): ExternalIdRecord {
    this.assertIdentifier(externalId, "EXTERNAL_ID_INVALID");
    this.assertIdentifier(model, "MODEL_INVALID");
    this.assertIdentifier(ownerAddon, "OWNER_ADDON_INVALID");
    const existing = this.records.get(externalId);
    if (existing) {
      if (existing.ownerAddon !== ownerAddon) {
        throw new ExternalIdOwnerError(
          "OWNER_CONFLICT",
          `OWNER_CONFLICT: ${externalId} is owned by ${existing.ownerAddon}, not ${ownerAddon}`,
        );
      }
      return existing;
    }
    const created: ExternalIdRecord = {
      externalId,
      model,
      ownerAddon,
      references: [],
    };
    this.records.set(externalId, created);
    return created;
  }

  reference(externalId: string, referencingAddon: string): ExternalIdRecord {
    this.assertIdentifier(externalId, "EXTERNAL_ID_INVALID");
    this.assertIdentifier(referencingAddon, "OWNER_ADDON_INVALID");
    const record = this.records.get(externalId);
    if (!record) {
      throw new ExternalIdOwnerError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: ${externalId}`,
      );
    }
    if (record.references.includes(referencingAddon)) {
      return record;
    }
    const updated: ExternalIdRecord = {
      ...record,
      references: [...record.references, referencingAddon],
    };
    this.records.set(externalId, updated);
    return updated;
  }

  get(externalId: string): ExternalIdRecord {
    const record = this.records.get(externalId);
    if (!record) {
      throw new ExternalIdOwnerError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: ${externalId}`,
      );
    }
    return record;
  }

  ownerOf(externalId: string): string {
    return this.get(externalId).ownerAddon;
  }

  private assertIdentifier(value: string, code: string): void {
    const pattern = code === "OWNER_ADDON_INVALID" ? ADDON_NAME : DOTTED_NAME;
    if (!pattern.test(value)) {
      throw new ExternalIdOwnerError(
        code,
        `${code}: invalid identifier: ${value}`,
      );
    }
  }
}
