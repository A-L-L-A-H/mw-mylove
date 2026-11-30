import { describe, expect, it } from "bun:test";
import {
  assertMoveBalanced,
  postMove,
  type JournalMove,
  type PeriodLock,
} from "../src/account-ledger";

const openLock: PeriodLock = { lockedThrough: "2026-10-31" };

const balancedMove: JournalMove = {
  id: "MOVE-1",
  postedOn: "2026-11-15",
  entries: [
    { accountId: "1000", debit: 100.5, credit: 0 },
    { accountId: "2000", debit: 0, credit: 100.5 },
  ],
};

describe("accounting ledger", () => {
  it("posted move balances debit and credit", () => {
    const totals = assertMoveBalanced(balancedMove);

    expect(totals.totalDebit).toBe(10050);
    expect(totals.totalCredit).toBe(10050);

    const posted = postMove(balancedMove, openLock);

    expect(posted.kind).toBe("account.move.posted");
    expect(posted.totalDebit).toBe(100.5);
    expect(posted.totalCredit).toBe(100.5);
    expect(posted.entries).toHaveLength(2);
  });

  it("rejects unbalanced and degenerate moves", () => {
    expect(() =>
      assertMoveBalanced({
        ...balancedMove,
        entries: [
          { accountId: "1000", debit: 100, credit: 0 },
          { accountId: "2000", debit: 0, credit: 99 },
        ],
      }),
    ).toThrow("LEDGER_UNBALANCED");

    expect(() =>
      assertMoveBalanced({
        ...balancedMove,
        entries: [{ accountId: "1000", debit: 0, credit: 0 }],
      }),
    ).toThrow("LEDGER_ENTRIES_MIN");

    expect(() =>
      assertMoveBalanced({
        ...balancedMove,
        entries: [
          { accountId: "1000", debit: 50, credit: 50 },
          { accountId: "2000", debit: 0, credit: 0 },
        ],
      }),
    ).toThrow("LEDGER_ENTRY_INVALID");

    expect(() =>
      assertMoveBalanced({
        ...balancedMove,
        entries: [
          { accountId: "1000", debit: 0, credit: 0 },
          { accountId: "2000", debit: 0, credit: 0 },
        ],
      }),
    ).toThrow("LEDGER_ENTRY_INVALID");
  });

  it("locked period rejects backdated posting", () => {
    const backdated: JournalMove = { ...balancedMove, postedOn: "2026-10-15" };

    expect(() => postMove(backdated, openLock)).toThrow(
      "LEDGER_PERIOD_LOCKED",
    );
    // Boundary day itself is locked; only strictly later dates post.
    expect(() =>
      postMove({ ...balancedMove, postedOn: "2026-10-31" }, openLock),
    ).toThrow("LEDGER_PERIOD_LOCKED");
    expect(postMove(balancedMove, openLock).postedOn).toBe("2026-11-15");
  });
});
