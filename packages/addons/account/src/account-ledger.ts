export interface LedgerEntry {
  readonly accountId: string;
  readonly debit: number;
  readonly credit: number;
}

export interface JournalMove {
  readonly id: string;
  readonly postedOn: string;
  readonly entries: readonly LedgerEntry[];
}

export interface PostedMove {
  readonly kind: "account.move.posted";
  readonly id: string;
  readonly postedOn: string;
  readonly totalDebit: number;
  readonly totalCredit: number;
  readonly entries: readonly LedgerEntry[];
}

/** ISO-date boundary through which posting is permitted. */
export interface PeriodLock {
  readonly lockedThrough: string;
}

function toCents(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`LEDGER_AMOUNT_INVALID: '${String(value)}'`);
  }
  return Math.round(value * 100);
}

export function assertMoveBalanced(move: JournalMove): {
  readonly totalDebit: number;
  readonly totalCredit: number;
} {
  if (move.entries.length < 2) {
    throw new Error(
      `LEDGER_ENTRIES_MIN: '${move.id}' needs at least 2 entries, ` +
        `got ${String(move.entries.length)}`,
    );
  }
  const invalid = move.entries.find(
    (entry) => entry.debit < 0 || entry.credit < 0 || entry.debit === entry.credit,
  );
  if (invalid) {
    throw new Error(
      `LEDGER_ENTRY_INVALID: account '${invalid.accountId}' must carry ` +
        `exactly one positive side`,
    );
  }
  const totalDebit = move.entries.reduce(
    (sum, entry) => sum + toCents(entry.debit),
    0,
  );
  const totalCredit = move.entries.reduce(
    (sum, entry) => sum + toCents(entry.credit),
    0,
  );
  if (totalDebit !== totalCredit) {
    throw new Error(
      `LEDGER_UNBALANCED: '${move.id}' debit ${String(totalDebit / 100)} ` +
        `!= credit ${String(totalCredit / 100)}`,
    );
  }
  return { totalDebit, totalCredit };
}

export function postMove(
  move: JournalMove,
  lock: PeriodLock,
): PostedMove {
  const totals = assertMoveBalanced(move);
  if (move.postedOn <= lock.lockedThrough) {
    throw new Error(
      `LEDGER_PERIOD_LOCKED: '${move.id}' posted on ${move.postedOn}, ` +
        `locked through ${lock.lockedThrough}`,
    );
  }
  return {
    kind: "account.move.posted",
    id: move.id,
    postedOn: move.postedOn,
    totalDebit: totals.totalDebit / 100,
    totalCredit: totals.totalCredit / 100,
    entries: move.entries,
  };
}
