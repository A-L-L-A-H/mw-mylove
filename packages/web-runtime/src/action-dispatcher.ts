export type ActionFamily = "act_window" | "server" | "url" | "client";

export interface ActionDefinition {
  readonly id: string;
  readonly family: ActionFamily;
  readonly target: string;
}

export interface ActionDispatchResult {
  readonly ok: true;
  readonly action: ActionDefinition;
}

export class ActionDispatcher {
  private readonly registered = new Map<string, ActionDefinition>();

  public register(action: ActionDefinition): void {
    this.registered.set(action.id, action);
  }

  public dispatch(actionId: string): ActionDispatchResult {
    const action = this.registered.get(actionId);
    if (!action) {
      throw new Error(`ACTION_UNREGISTERED: '${actionId}' is not registered`);
    }
    return { ok: true, action };
  }
}
