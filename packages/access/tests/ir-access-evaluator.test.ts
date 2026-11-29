import { describe, expect, test } from "bun:test";
import {
  AccessEvaluator,
  AccessEvalError,
} from "../src/ir-access-evaluator.ts";
import type { AccessRow } from "../src/ir-access-parser.ts";

const grant = (
  model: string,
  group: string,
  operations: AccessRow["operations"],
): AccessRow => ({
  model,
  group,
  operations,
});

describe("ir-access-evaluator (W064)", () => {
  test("no matching grant denies", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("res.partner", "sales", ["r"]));
    expect(evaluator.check("res.partner", "u", ["sales"])).toBe(false);
    expect(evaluator.check("res.partner", "r", ["unknown-group"])).toBe(false);
  });

  test("matching grant allows", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("res.partner", "sales", ["r", "u"]));
    expect(evaluator.check("res.partner", "r", ["sales"])).toBe(true);
    expect(evaluator.check("res.partner", "u", ["sales"])).toBe(true);
  });

  test("group grants are OR-ed", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("res.partner", "readers", ["r"]));
    evaluator.addGrant(grant("res.partner", "admins", ["d"]));
    expect(evaluator.check("res.partner", "r", ["admins", "readers"])).toBe(
      true,
    );
    expect(evaluator.check("res.partner", "d", ["admins", "other"])).toBe(true);
  });

  test("global restrictions are AND-ed", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("res.partner", "users", ["d"]));
    evaluator.addGlobalRule({
      model: "res.partner",
      appliesToGroups: ["restricted"],
      forbiddenOperation: "d",
    });

    expect(evaluator.check("res.partner", "d", ["users"])).toBe(true);
    expect(evaluator.check("res.partner", "d", ["users", "restricted"])).toBe(
      false,
    );
  });

  test("global rule applies to all groups when list empty", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("ir.config", "admins", ["d"]));
    evaluator.addGlobalRule({
      model: "ir.config",
      appliesToGroups: [],
      forbiddenOperation: "d",
    });
    expect(evaluator.check("ir.config", "d", ["admins"])).toBe(false);
  });

  test("assertAllowed throws ACCESS_DENIED", () => {
    const evaluator = new AccessEvaluator();
    expect(() => evaluator.assertAllowed("m", "r", ["g"])).toThrow(
      AccessEvalError,
    );
    expect(() => evaluator.assertAllowed("m", "r", ["g"])).toThrow(
      "ACCESS_DENIED",
    );
  });

  test("different models do not cross-match", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("a.model", "g", ["r"]));
    expect(evaluator.check("b.model", "r", ["g"])).toBe(false);
  });

  test("granted but globally restricted denies", () => {
    const evaluator = new AccessEvaluator();
    evaluator.addGrant(grant("payroll", "hr", ["u"]));
    evaluator.addGlobalRule({
      model: "payroll",
      appliesToGroups: ["intern"],
      forbiddenOperation: "u",
    });
    expect(evaluator.check("payroll", "u", ["hr", "intern"])).toBe(false);
    expect(evaluator.check("payroll", "u", ["hr"])).toBe(true);
  });
});
