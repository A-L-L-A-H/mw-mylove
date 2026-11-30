import { describe, expect, it } from "bun:test";
import {
  OutboxWriteError,
  writeWithOutbox,
  type OutboxEvent,
  type OutboxStore,
  type TransactionContext,
} from "../src/outbox-writer";

interface OrderRow {
  id: string;
  total: number;
}

function createInMemoryOutboxStore<TRow, TPayload>() {
  const businessRows: TRow[] = [];
  const outboxEvents: OutboxEvent<TPayload>[] = [];

  const store: OutboxStore<TRow, TPayload> = {
    transaction(fn) {
      const stagedRows: TRow[] = [];
      const stagedEvents: OutboxEvent<TPayload>[] = [];
      const tx: TransactionContext<TRow, TPayload> = {
        insertBusinessRow(row) {
          stagedRows.push(row);
        },
        insertOutboxEvent(event) {
          stagedEvents.push(event);
        },
      };
      const result = fn(tx);
      businessRows.push(...stagedRows);
      outboxEvents.push(...stagedEvents);
      return result;
    },
  };

  return { store, businessRows, outboxEvents };
}

describe("writeWithOutbox", () => {
  it("commits business row and outbox event atomically in one transaction", () => {
    const { store, businessRows, outboxEvents } = createInMemoryOutboxStore<
      OrderRow,
      { orderId: string }
    >();

    const event: OutboxEvent<{ orderId: string }> = {
      id: "evt-1",
      topic: "order.created",
      payload: { orderId: "ord-1" },
      createdAt: "2026-11-30T00:00:00.000Z",
    };

    const result = writeWithOutbox({
      store,
      row: { id: "ord-1", total: 100 },
      event,
    });

    expect(result.row.id).toBe("ord-1");
    expect(businessRows).toHaveLength(1);
    expect(outboxEvents).toHaveLength(1);
    expect(outboxEvents[0]?.id).toBe("evt-1");
  });

  it("keeps outbox event invisible before commit and rolls back on failure", () => {
    const { store, businessRows, outboxEvents } = createInMemoryOutboxStore<
      OrderRow,
      { orderId: string }
    >();

    let visibleBeforeCommit = 0;

    expect(() =>
      writeWithOutbox({
        store,
        row: { id: "ord-2", total: 50 },
        event: {
          id: "evt-2",
          topic: "order.created",
          payload: { orderId: "ord-2" },
          createdAt: "2026-11-30T00:00:00.000Z",
        },
        onBeforeCommit: () => {
          visibleBeforeCommit = outboxEvents.length;
          throw new OutboxWriteError("TX_FAILED", "Simulated failure");
        },
      }),
    ).toThrow(OutboxWriteError);

    expect(visibleBeforeCommit).toBe(0);
    expect(businessRows).toHaveLength(0);
    expect(outboxEvents).toHaveLength(0);
  });
});
