export interface OpenItem {
  readonly id: string;
  readonly direction: "debit" | "credit";
  readonly amount: number;
  readonly state: "open" | "matched";
}

export interface PaymentPool {
  readonly total: number;
}

export interface ReconciliationResult {
  readonly kind: "account.reconciliation";
  readonly matchedItemIds: readonly string[];
  readonly allocated: number;
  readonly residual: number;
}

export interface PostedEntry {
  readonly id: string;
  readonly state: "posted";
  readonly reversalId: string | null;
}

/** Structural view; state widened so the posted-guard stays live. */
export interface ReversalEligibleEntry {
  readonly id: string;
  readonly state: string;
  readonly reversalId: string | null;
}

export interface ReversedEntry {
  readonly kind: "account.reversal";
  readonly sourceId: string;
  readonly state: "posted";
}

function toCents(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`RECON_AMOUNT_INVALID: '${String(value)}'`);
  }
  return Math.round(value * 100);
}

/** Allocates a payment across open items in order, stopping at the first
 * item the remainder cannot cover; residual is the unallocated rest. */
export function reconcileOpenItems(
  open: readonly OpenItem[],
  payment: PaymentPool,
): ReconciliationResult {
  const poolCents = toCents(payment.total);
  let remainingCents = poolCents;
  let allocatedCents = 0;
  const matched: string[] = [];

  for (const item of open) {
    if (item.state !== "open") {
      throw new Error(`RECON_ITEM_NOT_OPEN: '${item.id}' is '${item.state}'`);
    }
    const amountCents = toCents(item.amount);
    if (amountCents <= 0) {
      throw new Error(
        `RECON_AMOUNT_INVALID: item '${item.id}' amount ${String(item.amount)}`,
      );
    }
    if (amountCents > remainingCents) {
      break;
    }
    remainingCents -= amountCents;
    allocatedCents += amountCents;
    matched.push(item.id);
  }

  return {
    kind: "account.reconciliation",
    matchedItemIds: matched,
    allocated: allocatedCents / 100,
    residual: remainingCents / 100,
  };
}

/** Posted entries are immutable; the only mutation path is reversal. */
export function amendPostedEntry(entry: PostedEntry): never {
  throw new Error(
    `RECON_POSTED_IMMUTABLE: '${entry.id}' is posted; only reversal allowed`,
  );
}

export function reversePostedEntry(
  entry: ReversalEligibleEntry,
): ReversedEntry {
  if (entry.state !== "posted") {
    throw new Error(
      `RECON_REVERSAL_SOURCE_STATE: '${entry.id}' is '${entry.state}'`,
    );
  }
  if (entry.reversalId !== null) {
    throw new Error(
      `RECON_ALREADY_REVERSED: '${entry.id}' reversed as ` +
        `'${entry.reversalId}'`,
    );
  }
  return {
    kind: "account.reversal",
    sourceId: entry.id,
    state: "posted",
  };
}
