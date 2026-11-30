import { describe, expect, test } from "bun:test";
import type { ViewNode } from "../src/view-descriptor-parser.ts";
import { locateAllXPath, locateXPath } from "../src/xpath-locator.ts";

const sampleTree: ViewNode = {
  tag: "form",
  attrs: { string: "Order" },
  children: [
    {
      tag: "header",
      attrs: {},
      children: [
        {
          tag: "button",
          attrs: { name: "action_confirm", string: "Confirm" },
          children: [],
        },
      ],
    },
    {
      tag: "sheet",
      attrs: {},
      children: [
        {
          tag: "group",
          attrs: { name: "main_group" },
          children: [
            {
              tag: "field",
              attrs: { name: "partner_id" },
              children: [],
            },
            {
              tag: "field",
              attrs: { name: "order_date" },
              children: [],
            },
          ],
        },
      ],
    },
  ],
};

describe("W5.3 XPath locator", () => {
  test("finds target node by descendant attribute predicate", () => {
    const match = locateXPath(sampleTree, "//field[@name='partner_id']");
    expect(match).not.toBeNull();
    expect(match?.node.tag).toBe("field");
    expect(match?.node.attrs.name).toBe("partner_id");
    expect(match?.path).toEqual([1, 0, 0]);
  });

  test("finds target node by absolute child path", () => {
    const match = locateXPath(
      sampleTree,
      '/form/header/button[@name="action_confirm"]',
    );
    expect(match).not.toBeNull();
    expect(match?.node.tag).toBe("button");
    expect(match?.path).toEqual([0, 0]);
  });

  test("locateAllXPath returns all matching nodes", () => {
    const matches = locateAllXPath(sampleTree, "//field");
    expect(matches.length).toBe(2);
    expect(matches.map((m) => m.node.attrs.name)).toEqual([
      "partner_id",
      "order_date",
    ]);
  });

  test("throws when target node is missing and optional is not flagged", () => {
    expect(() => locateXPath(sampleTree, "//field[@name='missing']")).toThrow(
      "XPATH_NOT_FOUND",
    );
    expect(() =>
      locateXPath(sampleTree, "//field[@name='missing']", { optional: false }),
    ).toThrow("XPATH_NOT_FOUND");
  });

  test("tolerates missing target node only when optional is flagged", () => {
    const match = locateXPath(sampleTree, "//field[@name='missing']", {
      optional: true,
    });
    expect(match).toBeNull();
  });

  test("throws on invalid XPath syntax", () => {
    expect(() => locateXPath(sampleTree, "field[@name='partner_id']")).toThrow(
      "XPATH_INVALID",
    );
  });
});
