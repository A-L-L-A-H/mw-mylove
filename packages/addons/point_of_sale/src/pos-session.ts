export interface PosSession {
  readonly kind: "pos.session";
  readonly id: string;
  readonly state: "open" | "closed";
  readonly cashboxId: string;
  readonly openingCash: number;
  readonly closingCash?: number;
}

export interface SessionCloseResult {
  readonly kind: "pos.session.close";
  readonly sessionId: string;
  readonly expectedCash: number;
  readonly countedCash: number;
  readonly difference: number;
}

export interface SessionOpenReceipt {
  readonly kind: "pos.session.open";
  readonly sessionId: string;
  readonly cashboxId: string;
  readonly openingCash: number;
}

function toCents(value: number): number {
  if (!Number.isFinite(value) || value < 0) {
    throw new Error(`POS_AMOUNT_INVALID: '${String(value)}'`);
  }
  return Math.round(value * 100);
}

export function openPosSession(
  session: Omit<PosSession, "kind">,
): SessionOpenReceipt {
  if (session.state !== "open") {
    throw new Error(`POS_SESSION_NOT_OPEN: '${session.id}'`);
  }
  if (session.cashboxId.trim().length === 0) {
    throw new Error(`POS_CASHBOX_REQUIRED: '${session.id}'`);
  }
  toCents(session.openingCash);
  return {
    kind: "pos.session.open",
    sessionId: session.id,
    cashboxId: session.cashboxId,
    openingCash: session.openingCash,
  };
}

export function closePosSession(
  session: PosSession,
  countedCash: number,
  cardSales: number,
): SessionCloseResult {
  if (session.state !== "open") {
    throw new Error(`POS_SESSION_ALREADY_CLOSED: '${session.id}'`);
  }
  const opening = toCents(session.openingCash);
  const counted = toCents(countedCash);
  const card = toCents(cardSales);
  const expected = opening + card;
  return {
    kind: "pos.session.close",
    sessionId: session.id,
    expectedCash: expected / 100,
    countedCash: counted / 100,
    difference: (counted - expected) / 100,
  };
}
