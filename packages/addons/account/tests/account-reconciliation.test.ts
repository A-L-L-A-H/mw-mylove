import { describe, expect, it } from "bun:test";
import {
  amendPostedEntry,
  reconcileOpenItems,
  reversePostedEntry,
  type OpenItem,
  type PostedEntry,
} from "../src/account-reconciliation";

const openItems: readonly OpenItem[] = [
  { id: "INV-1", direction: "debit", amount: 40, state: "open" },
  { id: "INV-2", direction: "credit", amount: 30, state: "open" },
  { id: "INV-3", direction: "debit", amount: 50, state: "open" },
];

const posted: PostedEntry = {
  id: "MOVE-77",
  state: "posted",
  reversalId: null,
};

describe("reconciliation", () => {
  it("reconciliation matches open items", () => {
    const result = reconcileOpenItems(openItems, { total: 70 });

    expect(result.kind).toBe("account.reconciliation");
    expect(result.matchedItemIds).toEqual(["INV-1", "INV-2"]);
    expect(result.allocated).toBe(70);
    expect(result.residual).toBe(0);
  });

  it("stops at the first uncovered item and keeps residual", () => {
    const result = reconcileOpenItems(openItems, { total: 55 });

    expect(result.matchedItemIds).toEqual(["INV-1"]);
    expect(result.allocated).toBe(40);
    expect(result.residual).toBe(15);
  });

  it("rejects already matched and non-positive items", () => {
    expect(() =>
      reconcileOpenItems(
        [
          { id: "INV-1", direction: "debit", amount: 10, state: "matched" },
        ],
        { total: 10 },
      ),
    ).toThrow("RECON_ITEM_NOT_OPEN");

    expect(() =>
      reconcileOpenItems(
        [{ id: "INV-0", direction: "debit", amount: 0, state: "open" }],
        { total: 10 },
      ),
    ).toThrow("RECON_AMOUNT_INVALID");
  });

  it("posted entry immutable except reversal", () => {
    expect(() => amendPostedEntry(posted)).toThrow("RECON_POSTED_IMMUTABLE");

    const reversal = reversePostedEntry(posted);

    expect(reversal.kind).toBe("account.reversal");
    expect(reversal.sourceId).toBe("MOVE-77");
    expect(reversal.state).toBe("posted");

    expect(() =>
      reversePostedEntry({ ...posted, reversalId: "MOVE-78" }),
    ).toThrow("RECON_ALREADY_REVERSED");
  });
});
