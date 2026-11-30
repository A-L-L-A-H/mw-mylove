import { describe, expect, test } from "bun:test";
import { parseViewDescriptor } from "../src/view-descriptor-parser.ts";

describe("view descriptor parser (W097)", () => {
  test("builds node tree from arch", () => {
    const arch = [
      {
        tag: "form",
        attrs: { string: "course.form" },
        children: [
          {
            tag: "sheet",
            attrs: {},
            children: [
              {
                tag: "group",
                attrs: {},
                children: [
                  {
                    tag: "field",
                    attrs: { name: "title" },
                    children: [],
                  },
                  {
                    tag: "field",
                    attrs: { name: "internal_note" },
                    children: [],
                  },
                ],
              },
            ],
          },
        ],
      },
    ];

    const descriptor = parseViewDescriptor(arch);

    expect(descriptor.root.tag).toBe("form");
    expect(descriptor.root.attrs.string).toBe("course.form");
    expect(descriptor.root.children).toHaveLength(1);

    const sheet = descriptor.root.children[0];
    expect(sheet.tag).toBe("sheet");
    expect(sheet.children).toHaveLength(1);

    const group = sheet.children[0];
    expect(group.tag).toBe("group");
    expect(group.children).toHaveLength(2);

    const titleField = group.children[0];
    expect(titleField.tag).toBe("field");
    expect(titleField.attrs.name).toBe("title");
    expect(titleField.children).toHaveLength(0);

    const noteField = group.children[1];
    expect(noteField.tag).toBe("field");
    expect(noteField.attrs.name).toBe("internal_note");
  });

  test("unknown node tag fails parse", () => {
    const arch = [
      {
        tag: "form",
        attrs: {},
        children: [
          {
            tag: "unknown_tag",
            attrs: {},
            children: [],
          },
        ],
      },
    ];

    expect(() => parseViewDescriptor(arch)).toThrow(
      /VIEW_PARSE_ERROR: unknown or invalid node tag/,
    );
  });

  test("empty arch fails parse", () => {
    expect(() => parseViewDescriptor([])).toThrow(
      /VIEW_PARSE_ERROR: arch must be a non-empty array/,
    );
  });

  test("multiple root nodes fail parse", () => {
    const arch = [
      { tag: "form", attrs: {}, children: [] },
      { tag: "form", attrs: {}, children: [] },
    ];

    expect(() => parseViewDescriptor(arch)).toThrow(
      /VIEW_PARSE_ERROR: arch must contain exactly one root node/,
    );
  });

  test("invalid tag type fails parse", () => {
    const arch = [
      {
        tag: 123,
        attrs: {},
        children: [],
      },
    ];

    expect(() => parseViewDescriptor(arch)).toThrow(
      /VIEW_PARSE_ERROR: unknown or invalid node tag/,
    );
  });
});
