import { describe, expect, test } from "bun:test";
import type { ViewDescriptor } from "../../views/src/view-descriptor-parser.ts";
import { renderFormView } from "../src/form-renderer.ts";

describe("W5.5 form renderer", () => {
  test("form renders required fields and groups", () => {
    const descriptor: ViewDescriptor = {
      viewType: "form",
      model: "res.partner",
      root: {
        tag: "form",
        attrs: { string: "Partner" },
        children: [
          {
            tag: "sheet",
            attrs: {},
            children: [
              {
                tag: "group",
                attrs: { string: "Details" },
                children: [
                  {
                    tag: "field",
                    attrs: { name: "name", required: "1" },
                    children: [],
                  },
                  { tag: "field", attrs: { name: "email" }, children: [] },
                ],
              },
            ],
          },
        ],
      },
    };

    const rendered = renderFormView({
      descriptor,
      fieldsMeta: {
        name: { string: "Name", type: "char" },
        email: { string: "Email", type: "char", required: false },
      },
      record: { name: "Acme", email: "info@acme.test" },
    });

    expect(rendered.model).toBe("res.partner");
    expect(rendered.items.length).toBe(1);
    const sheet = rendered.items[0]!;
    expect(sheet.kind).toBe("group");
    if (sheet.kind === "group") {
      const group = sheet.items[0]!;
      expect(group.kind).toBe("group");
      if (group.kind === "group") {
        expect(group.title).toBe("Details");
        expect(group.items[0]).toEqual({
          kind: "field",
          name: "name",
          label: "Name",
          type: "char",
          required: true,
          value: "Acme",
        });
      }
    }
  });

  test("button bound to named action only", () => {
    const validDescriptor: ViewDescriptor = {
      viewType: "form",
      model: "sale.order",
      root: {
        tag: "form",
        attrs: {},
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
        ],
      },
    };

    const rendered = renderFormView({
      descriptor: validDescriptor,
      fieldsMeta: {},
      record: {},
    });

    const header = rendered.items[0];
    expect(header?.kind).toBe("group");
    if (header?.kind === "group") {
      expect(header.items[0]).toEqual({
        kind: "button",
        name: "action_confirm",
        label: "Confirm",
        actionName: "action_confirm",
      });
    }

    const invalidDescriptor: ViewDescriptor = {
      viewType: "form",
      model: "sale.order",
      root: {
        tag: "form",
        attrs: {},
        children: [
          { tag: "button", attrs: { string: "No Action" }, children: [] },
        ],
      },
    };

    expect(() =>
      renderFormView({
        descriptor: invalidDescriptor,
        fieldsMeta: {},
        record: {},
      }),
    ).toThrow("FORM_BUTTON_ACTION_REQUIRED");
  });
});
