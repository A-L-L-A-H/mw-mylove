export class OutboxWriteError extends Error {
  readonly code: "TX_FAILED" | "INVALID_EVENT";

  constructor(code: "TX_FAILED" | "INVALID_EVENT", message: string) {
    super(message);
    this.name = "OutboxWriteError";
    this.code = code;
  }
}

export interface OutboxEvent<TPayload = unknown> {
  readonly id: string;
  readonly topic: string;
  readonly payload: TPayload;
  readonly createdAt: string;
}

export interface TransactionContext<TRow, TPayload> {
  insertBusinessRow(row: TRow): void;
  insertOutboxEvent(event: OutboxEvent<TPayload>): void;
}

export interface OutboxStore<TRow, TPayload> {
  transaction<TResult>(
    fn: (tx: TransactionContext<TRow, TPayload>) => TResult,
  ): TResult;
}

export interface WriteWithOutboxInput<TRow, TPayload> {
  store: OutboxStore<TRow, TPayload>;
  row: TRow;
  event: OutboxEvent<TPayload>;
  onBeforeCommit?: () => void;
}

export function writeWithOutbox<TRow, TPayload>(
  input: WriteWithOutboxInput<TRow, TPayload>,
): { row: TRow; event: OutboxEvent<TPayload> } {
  const { store, row, event, onBeforeCommit } = input;
  if (!event.id || !event.topic) {
    throw new OutboxWriteError(
      "INVALID_EVENT",
      "Outbox event requires id and topic",
    );
  }

  return store.transaction((tx) => {
    tx.insertBusinessRow(row);
    tx.insertOutboxEvent(event);
    if (onBeforeCommit) {
      onBeforeCommit();
    }
    return { row, event };
  });
}
