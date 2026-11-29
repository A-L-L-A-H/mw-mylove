import { describe, expect, test } from "bun:test";
import * as addonApi from "../src/addon-sdk-api.ts";

describe("addon SDK API", () => {
  test("exports the five blueprint primitives", () => {
    expect(Object.keys(addonApi).sort()).toEqual([
      "Char",
      "Many2one",
      "One2many",
      "Text",
      "model",
    ]);
    expect(Object.keys(addonApi)).toHaveLength(5);
  });

  test("creates field definitions and model declarations", () => {
    expect(addonApi.Char({ required: true })).toEqual({
      type: "Char",
      required: true,
    });
    expect(addonApi.Text()).toEqual({ type: "Text" });
    expect(addonApi.Many2one("res.partner")).toEqual({
      relatedModel: "res.partner",
      type: "Many2one",
    });
    expect(addonApi.One2many("sale.order", "partner_id")).toEqual({
      relatedModel: "sale.order",
      inverseField: "partner_id",
      type: "One2many",
    });
    expect(addonApi.model({ name: "res.partner", fields: {} })).toEqual({
      name: "res.partner",
      fields: {},
    });
  });
});
