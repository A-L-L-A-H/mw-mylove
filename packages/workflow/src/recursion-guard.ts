export class RecursionGuardError extends Error {
  readonly code: "MAX_DEPTH_EXCEEDED" | "CYCLE_DETECTED";

  constructor(code: "MAX_DEPTH_EXCEEDED" | "CYCLE_DETECTED", message: string) {
    super(message);
    this.name = "RecursionGuardError";
    this.code = code;
  }
}

export class RecursionGuard {
  private readonly maxDepth: number;

  constructor(maxDepth = 5) {
    this.maxDepth = maxDepth;
  }

  run<TResult>(
    key: string,
    stack: readonly string[],
    fn: (nextStack: readonly string[]) => TResult,
  ): TResult {
    if (stack.includes(key)) {
      throw new RecursionGuardError(
        "CYCLE_DETECTED",
        `Cycle detected at '${key}'`,
      );
    }
    if (stack.length >= this.maxDepth) {
      throw new RecursionGuardError(
        "MAX_DEPTH_EXCEEDED",
        `Max recursion depth ${String(this.maxDepth)} exceeded`,
      );
    }
    return fn([...stack, key]);
  }
}
