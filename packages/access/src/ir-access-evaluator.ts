import type { AccessRow, AccessOperation } from "./ir-access-parser.ts";

export class AccessEvalError extends Error {
  readonly code: string;

  constructor(code: string, message: string) {
    super(`${code}: ${message}`);
    this.name = "AccessEvalError";
    this.code = code;
  }
}

export interface GlobalRule {
  readonly model: string;
  readonly appliesToGroups: readonly string[];
  readonly forbiddenOperation: AccessOperation;
}

export class AccessEvaluator {
  readonly #grants: AccessRow[] = [];
  readonly #globalRules: GlobalRule[] = [];

  addGrant(row: AccessRow): void {
    this.#grants.push(row);
  }

  addGlobalRule(rule: GlobalRule): void {
    this.#globalRules.push(rule);
  }

  check(
    model: string,
    operation: AccessOperation,
    userGroups: readonly string[],
  ): boolean {
    const groupSet = new Set(userGroups);

    const matchingGrants = this.#grants.filter(
      (grant) => grant.model === model && grant.operations.includes(operation),
    );

    const granted = matchingGrants.some((grant) => groupSet.has(grant.group));
    if (!granted) {
      return false;
    }

    const violatedRules = this.#globalRules.filter(
      (rule) =>
        rule.model === model &&
        rule.forbiddenOperation === operation &&
        (rule.appliesToGroups.length === 0 ||
          rule.appliesToGroups.some((g) => groupSet.has(g))),
    );

    return violatedRules.length === 0;
  }

  assertAllowed(
    model: string,
    operation: AccessOperation,
    userGroups: readonly string[],
  ): void {
    if (!this.check(model, operation, userGroups)) {
      throw new AccessEvalError(
        "ACCESS_DENIED",
        `Operation '${operation}' denied on ${model} for groups [${userGroups.join(", ")}]`,
      );
    }
  }
}
