export class WizardError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "WizardError";
  }
}

export interface AddonRow {
  readonly name: string;
  readonly version: string;
}

export class ModuleListRefreshWizard {
  private readonly addons = new Map<string, AddonRow>();
  readonly history: string[] = [];

  refresh(entries: AddonRow[]): void {
    if (entries.length === 0) {
      throw new WizardError(
        "ADDON_LIST_EMPTY",
        "ADDON_LIST_EMPTY: no addons to register",
      );
    }
    for (const entry of entries) {
      if (!entry.name || !entry.version) {
        throw new WizardError(
          "ADDON_ROW_INVALID",
          `ADDON_ROW_INVALID: addon name and version required: ${entry.name}`,
        );
      }
      this.addons.set(entry.name, entry);
    }
    this.history.push(`refresh:${entries.length}`);
  }

  registered(name: string): AddonRow {
    const row = this.addons.get(name);
    if (!row) {
      throw new WizardError(
        "ADDON_NOT_FOUND",
        `ADDON_NOT_FOUND: addon not registered: ${name}`,
      );
    }
    return row;
  }

  get list(): AddonRow[] {
    return [...this.addons.values()];
  }
}

export interface PartnerReference {
  readonly table: string;
  readonly column: string;
  readonly partnerId: number;
}

export class PartnerMergeWizard {
  readonly resolved: {
    from: number;
    to: number;
    references: PartnerReference[];
  }[] = [];

  constructor(private readonly references: PartnerReference[]) {}

  merge(fromPartnerId: number, intoPartnerId: number): number {
    if (fromPartnerId === intoPartnerId) {
      throw new WizardError(
        "MERGE_SAME_PARTNER",
        `MERGE_SAME_PARTNER: cannot merge partner ${fromPartnerId} into itself`,
      );
    }
    const affected = this.references.filter(
      (r) => r.partnerId === fromPartnerId,
    );
    if (affected.length === 0) {
      throw new WizardError(
        "NO_REFERENCES",
        `NO_REFERENCES: partner ${fromPartnerId} has no references to resolve`,
      );
    }
    this.resolved.push({
      from: fromPartnerId,
      to: intoPartnerId,
      references: affected,
    });
    return affected.length;
  }

  /** Returns the surviving partner id for any recorded merge. */
  resolvePartner(partnerId: number): number {
    for (const merge of this.resolved) {
      if (merge.from === partnerId) {
        return this.resolvePartner(merge.to);
      }
    }
    return partnerId;
  }
}
