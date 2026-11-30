export class InboxDedupError extends Error {
  readonly code: "INVALID_EVENT_ID";

  constructor(code: "INVALID_EVENT_ID", message: string) {
    super(message);
    this.name = "InboxDedupError";
    this.code = code;
  }
}

export interface InboxMessage<TPayload = unknown> {
  readonly eventId: string;
  readonly topic: string;
  readonly payload: TPayload;
}

export interface InboxDedupResult<TResult> {
  readonly processed: boolean;
  readonly duplicate: boolean;
  readonly result?: TResult;
}

export class InboxDeduplicator {
  private readonly seenIds = new Set<string>();

  hasSeen(eventId: string): boolean {
    return this.seenIds.has(eventId);
  }

  process<TPayload, TResult>(
    message: InboxMessage<TPayload>,
    handler: (msg: InboxMessage<TPayload>) => TResult,
  ): InboxDedupResult<TResult> {
    if (!message.eventId) {
      throw new InboxDedupError(
        "INVALID_EVENT_ID",
        "Inbox message requires eventId",
      );
    }
    if (this.seenIds.has(message.eventId)) {
      return { processed: false, duplicate: true };
    }
    const result = handler(message);
    this.seenIds.add(message.eventId);
    return { processed: true, duplicate: false, result };
  }
}
