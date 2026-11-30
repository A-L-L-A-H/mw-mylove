export interface AutomationRule<TContext = unknown> {
  readonly id: string;
  readonly event: string;
  readonly condition: (ctx: TContext) => boolean;
  readonly action: (ctx: TContext) => void;
}

export function evaluateAutomationRules<TContext = unknown>(
  rules: readonly AutomationRule<TContext>[],
  event: string,
  context: TContext,
): readonly string[] {
  const executed: string[] = [];
  for (const rule of rules) {
    if (rule.event === event && rule.condition(context)) {
      rule.action(context);
      executed.push(rule.id);
    }
  }
  return executed;
}
