export class NoupdateError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "NoupdateError";
  }
}

export interface RecordState {
  readonly externalId: string;
  readonly values: Record<string, unknown>;
}

export interface UpgradePlan {
  readonly externalId: string;
  readonly values: Record<string, unknown>;
  readonly noupdate: boolean;
}

const RECORD_ID = /^[a-z][a-z0-9_]*(\.[a-z][a-z0-9_]*)*$/;

export class NoupdateApplier {
  private readonly records = new Map<string, RecordState>();

  seed(state: RecordState): RecordState {
    this.assertExternalId(state.externalId);
    const stored: RecordState = {
      externalId: state.externalId,
      values: { ...state.values },
    };
    this.records.set(stored.externalId, stored);
    return stored;
  }

  apply(plan: UpgradePlan): RecordState {
    this.assertExternalId(plan.externalId);
    const current = this.records.get(plan.externalId);
    if (!current) {
      throw new NoupdateError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: ${plan.externalId}`,
      );
    }
    if (plan.noupdate) {
      return current;
    }
    const updated: RecordState = {
      externalId: plan.externalId,
      values: { ...plan.values },
    };
    this.records.set(updated.externalId, updated);
    return updated;
  }

  get(externalId: string): RecordState {
    const state = this.records.get(externalId);
    if (!state) {
      throw new NoupdateError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: ${externalId}`,
      );
    }
    return state;
  }

  private assertExternalId(externalId: string): void {
    if (!RECORD_ID.test(externalId)) {
      throw new NoupdateError(
        "EXTERNAL_ID_INVALID",
        `EXTERNAL_ID_INVALID: ${externalId}`,
      );
    }
  }
}
