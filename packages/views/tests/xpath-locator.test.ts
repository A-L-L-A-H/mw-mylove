import { describe, expect, test } from "bun:test";
import { parseViewDescriptor } from "../src/view-descriptor-parser.ts";
import { locateNode } from "../src/xpath-locator.ts";

function descriptor() {
  return parseViewDescriptor([
    {
      tag: "form",
      attrs: { string: "course.form" },
      children: [
        {
          tag: "sheet",
          attrs: { name: "general" },
          children: [
            {
              tag: "field",
              attrs: { name: "title", widget: "char" },
              children: [],
            },
            {
              tag: "field",
              attrs: { name: "notes", widget: "text" },
              children: [],
            },
          ],
        },
        {
          tag: "sheet",
          attrs: { name: "advanced" },
          children: [
            {
              tag: "field",
              attrs: { name: "notes", widget: "html" },
              children: [],
            },
          ],
        },
      ],
    },
  ]);
}

describe("xpath locator (W100)", () => {
  test("W5.3 locator finds target node", () => {
    const root = descriptor();
    const target = root.root.children[0]?.children[1];
    if (target === undefined) {
      throw new Error("W100 fixture is missing the target node");
    }

    const found = locateNode(root.root, "//sheet[@name='general']/field[@name='notes']");

    expect(found).toBe(target);
  });

  test("W5.3 child axis resolves root and position predicate", () => {
    const root = descriptor();

    const found = locateNode(root.root, "/form/sheet[2]/field[1]");

    expect(found?.attrs.name).toBe("notes");
    expect(found?.attrs.widget).toBe("html");
  });

  test("W5.3 missing optional locator tolerated only when flagged", () => {
    const root = descriptor();
    const xpath = "//field[@name='missing']";

    expect(() => locateNode(root.root, xpath)).toThrow(/XPATH_LOCATOR_NOT_FOUND/);
    expect(locateNode(root.root, xpath, { optional: true })).toBeNull();
  });

  test("W5.3 ambiguous locator fails when optional is flagged", () => {
    const root = descriptor();

    expect(() => locateNode(root.root, "//field", { optional: true })).toThrow(
      /XPATH_LOCATOR_AMBIGUOUS/,
    );
  });
});
