import { describe, expect, it } from "bun:test";
import {
  closePosSession,
  openPosSession,
  type PosSession,
} from "../src/pos-session";

const openSession: PosSession = {
  kind: "pos.session",
  id: "POS-1",
  state: "open",
  cashboxId: "CASH-1",
  openingCash: 100,
};

describe("POS session", () => {
  it("session open records cashbox", () => {
    const receipt = openPosSession(openSession);

    expect(receipt.kind).toBe("pos.session.open");
    expect(receipt.sessionId).toBe("POS-1");
    expect(receipt.cashboxId).toBe("CASH-1");
    expect(receipt.openingCash).toBe(100);
  });

  it("session close computes difference", () => {
    const result = closePosSession(openSession, 140.5, 40.5);

    expect(result.kind).toBe("pos.session.close");
    expect(result.expectedCash).toBe(140.5);
    expect(result.countedCash).toBe(140.5);
    expect(result.difference).toBe(0);

    const short = closePosSession(openSession, 139, 40.5);
    expect(short.difference).toBe(-1.5);
  });

  it("rejects invalid session state and cashbox", () => {
    expect(() => openPosSession({ ...openSession, state: "closed" })).toThrow(
      "POS_SESSION_NOT_OPEN",
    );

    expect(() => openPosSession({ ...openSession, cashboxId: "  " })).toThrow(
      "POS_CASHBOX_REQUIRED",
    );

    expect(() =>
      closePosSession({ ...openSession, state: "closed" }, 100, 0),
    ).toThrow("POS_SESSION_ALREADY_CLOSED");

    expect(() => closePosSession(openSession, -1, 0)).toThrow(
      "POS_AMOUNT_INVALID",
    );
  });
});
