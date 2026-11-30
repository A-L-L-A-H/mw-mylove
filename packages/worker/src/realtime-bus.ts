export type BusListener<TPayload = unknown> = (payload: TPayload) => void;

export class RealtimeBus {
  private readonly listeners = new Map<string, Set<BusListener>>();

  subscribe<TPayload = unknown>(
    channel: string,
    listener: BusListener<TPayload>
  ): () => void {
    const set = this.listeners.get(channel) ?? new Set<BusListener>();
    set.add(listener as BusListener);
    this.listeners.set(channel, set);
    return () => {
      set.delete(listener as BusListener);
    };
  }

  publish<TPayload = unknown>(channel: string, payload: TPayload): number {
    const set = this.listeners.get(channel);
    if (!set) {
      return 0;
    }
    for (const listener of set) {
      listener(payload);
    }
    return set.size;
  }
}
