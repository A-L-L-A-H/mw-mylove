import type { StateMachineDefinition } from "./state-definitions";

export class TransitionError extends Error {
  readonly code: "INVALID_TRANSITION" | "GUARD_REJECTED";

  constructor(code: "INVALID_TRANSITION" | "GUARD_REJECTED", message: string) {
    super(message);
    this.name = "TransitionError";
    this.code = code;
  }
}

export interface TransitionRequest<TContext = unknown> {
  readonly machine: StateMachineDefinition;
  readonly currentState: string;
  readonly event: string;
  readonly context?: TContext;
  readonly guard?: (ctx: TContext | undefined) => boolean;
}

export function applyTransition<TContext = unknown>(
  req: TransitionRequest<TContext>,
): string {
  const rule = req.machine.transitions.find(
    (t) => t.from === req.currentState && t.event === req.event,
  );
  if (!rule) {
    throw new TransitionError(
      "INVALID_TRANSITION",
      `No transition from '${req.currentState}' on event '${req.event}'`,
    );
  }
  if (req.guard && !req.guard(req.context)) {
    throw new TransitionError(
      "GUARD_REJECTED",
      `Guard rejected transition '${req.event}' from '${req.currentState}'`,
    );
  }
  return rule.to;
}
