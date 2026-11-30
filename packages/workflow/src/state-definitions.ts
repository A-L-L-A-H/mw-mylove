export class StateDefinitionError extends Error {
  readonly code: "UNKNOWN_STATE" | "MISSING_INITIAL";

  constructor(code: "UNKNOWN_STATE" | "MISSING_INITIAL", message: string) {
    super(message);
    this.name = "StateDefinitionError";
    this.code = code;
  }
}

export interface StateNode {
  readonly name: string;
  readonly terminal?: boolean;
}

export interface StateTransitionRule {
  readonly from: string;
  readonly to: string;
  readonly event: string;
}

export interface StateMachineDefinition {
  readonly id: string;
  readonly initial: string;
  readonly states: readonly StateNode[];
  readonly transitions: readonly StateTransitionRule[];
}

export function validateStateMachine(
  def: StateMachineDefinition,
): StateMachineDefinition {
  const stateNames = new Set(def.states.map((s) => s.name));
  if (!stateNames.has(def.initial)) {
    throw new StateDefinitionError(
      "MISSING_INITIAL",
      `Initial state '${def.initial}' not found`,
    );
  }
  for (const rule of def.transitions) {
    if (!stateNames.has(rule.from) || !stateNames.has(rule.to)) {
      throw new StateDefinitionError(
        "UNKNOWN_STATE",
        `Transition '${rule.event}' references unknown state`,
      );
    }
  }
  return def;
}

export function isTerminalState(
  def: StateMachineDefinition,
  stateName: string,
): boolean {
  return def.states.some((s) => s.name === stateName && s.terminal === true);
}
