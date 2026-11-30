import { describe, expect, test } from "bun:test";
import { parseViewDescriptor } from "../src/view-descriptor-parser.ts";
import {
  resolveViewInheritance,
  type ViewInheritanceDefinition,
} from "../src/view-inheritance-resolver.ts";

function formWithAlpha(): ReturnType<typeof parseViewDescriptor> {
  return parseViewDescriptor([
    {
      tag: "form",
      attrs: { string: "course.form" },
      children: [
        {
          tag: "sheet",
          attrs: {},
          children: [
            {
              tag: "field",
              attrs: { name: "alpha", widget: "char", invisible: "1" },
              children: [],
            },
          ],
        },
      ],
    },
  ]);
}

describe("view inheritance resolver (W099)", () => {
  test("parent root applies before extensions ordered by priority", () => {
    const definition: ViewInheritanceDefinition = {
      name: "course.form.inherited",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "tag[sheet]",
          position: "inside",
          nodes: [
            {
              tag: "field",
              attrs: { name: "late", widget: "char" },
              children: [],
            },
          ],
          priority: 20,
        },
        {
          locator: "field[name=alpha]",
          position: "attributes",
          attributes: { string: "Alpha" },
          priority: 5,
        },
      ],
    };

    const resolved = resolveViewInheritance(definition);
    const sheet = resolved.descriptor.root.children[0];
    expect(sheet).toBeDefined();
    if (sheet === undefined) {
      return;
    }

    expect(resolved.name).toBe("course.form.inherited");
    expect(resolved.appliedLocators).toEqual([
      "field[name=alpha]",
      "tag[sheet]",
    ]);
    const fieldNames = sheet.children.map((child) => child.attrs.name);
    expect(fieldNames).toEqual(["alpha", "late"]);
    const alphaField = sheet.children[0];
    expect(alphaField?.attrs.string).toBe("Alpha");
  });

  test("equal priorities keep declaration order", () => {
    const resolved = resolveViewInheritance({
      name: "course.form.tie",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "field[name=alpha]",
          position: "attributes",
          attributes: { string: "First" },
        },
        {
          locator: "field[name=alpha]",
          position: "attributes",
          attributes: { string: "Second" },
        },
      ],
    });

    const alphaField =
      resolved.descriptor.root.children[0]?.children[0]?.attrs.string;
    expect(alphaField).toBe("Second");
  });

  test("inside appends children without replacing existing nodes", () => {
    const resolved = resolveViewInheritance({
      name: "course.form.inside",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "tag[sheet]",
          position: "inside",
          nodes: [
            {
              tag: "field",
              attrs: { name: "beta", widget: "char" },
              children: [],
            },
          ],
        },
      ],
    });

    const fieldNames = resolved.descriptor.root.children[0]?.children.map(
      (child) => child.attrs.name,
    );
    expect(fieldNames).toEqual(["alpha", "beta"]);
  });

  test("replace swaps the matched node", () => {
    const resolved = resolveViewInheritance({
      name: "course.form.replace",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "field[name=alpha]",
          position: "replace",
          nodes: [
            {
              tag: "button",
              attrs: { name: "save", string: "Save" },
              children: [],
            },
          ],
        },
      ],
    });

    const replacedField = resolved.descriptor.root.children[0]?.children[0];
    expect(replacedField?.tag).toBe("button");
    expect(replacedField?.attrs.name).toBe("save");
  });

  test("before and after insert siblings at the matched index", () => {
    const resolved = resolveViewInheritance({
      name: "course.form.siblings",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "field[name=alpha]",
          position: "before",
          nodes: [
            {
              tag: "button",
              attrs: { name: "prev" },
              children: [],
            },
          ],
        },
        {
          locator: "field[name=alpha]",
          position: "after",
          nodes: [
            {
              tag: "button",
              attrs: { name: "next" },
              children: [],
            },
          ],
        },
      ],
    });

    const siblingNames = resolved.descriptor.root.children[0]?.children.map(
      (child) => child.attrs.name,
    );
    expect(siblingNames).toEqual(["prev", "alpha", "next"]);
  });

  test("attributes overwrite, delete, and preserve untouched keys", () => {
    const resolved = resolveViewInheritance({
      name: "course.form.attributes",
      parent: formWithAlpha(),
      extensions: [
        {
          locator: "field[name=alpha]",
          position: "attributes",
          attributes: { widget: "selection", invisible: undefined },
        },
      ],
    });

    const alphaAttrs = resolved.descriptor.root.children[0]?.children[0]?.attrs;
    expect(alphaAttrs).toEqual({
      name: "alpha",
      widget: "selection",
    });
  });

  test("ambiguous locator fails install", () => {
    const parent = parseViewDescriptor([
      {
        tag: "form",
        attrs: {},
        children: [
          {
            tag: "field",
            attrs: { name: "alpha" },
            children: [],
          },
          {
            tag: "field",
            attrs: { name: "alpha" },
            children: [],
          },
        ],
      },
    ]);

    expect(() =>
      resolveViewInheritance({
        name: "course.form.ambiguous",
        parent,
        extensions: [
          {
            locator: "field[name=alpha]",
            position: "inside",
            nodes: [
              {
                tag: "field",
                attrs: { name: "beta" },
                children: [],
              },
            ],
          },
        ],
      }),
    ).toThrow(
      "VIEW_INHERITANCE_INSTALL_FAILED: ambiguous locator 'field[name=alpha]' matched 2 nodes",
    );
  });

  test("missing locator target fails install", () => {
    expect(() =>
      resolveViewInheritance({
        name: "course.form.missing",
        parent: formWithAlpha(),
        extensions: [
          {
            locator: "field[name=absent]",
            position: "inside",
            nodes: [
              {
                tag: "field",
                attrs: { name: "beta" },
                children: [],
              },
            ],
          },
        ],
      }),
    ).toThrow(
      "VIEW_INHERITANCE_INSTALL_FAILED: locator 'field[name=absent]' matched no node",
    );
  });

  test("unsupported locator fails with a type error", () => {
    expect(() =>
      resolveViewInheritance({
        name: "course.form.invalid",
        parent: formWithAlpha(),
        extensions: [
          {
            locator: "//field[@name='alpha']",
            position: "attributes",
            attributes: { string: "Alpha" },
          },
        ],
      }),
    ).toThrow(TypeError);
  });

  test("spec position guards reject missing nodes and attributes", () => {
    expect(() =>
      resolveViewInheritance({
        name: "course.form.no_nodes",
        parent: formWithAlpha(),
        extensions: [
          { locator: "field[name=alpha]", position: "inside", nodes: [] },
        ],
      }),
    ).toThrow("VIEW_INHERITANCE_SPEC_INVALID: 'inside' requires nodes");

    expect(() =>
      resolveViewInheritance({
        name: "course.form.no_attributes",
        parent: formWithAlpha(),
        extensions: [{ locator: "field[name=alpha]", position: "attributes" }],
      }),
    ).toThrow(
      "VIEW_INHERITANCE_SPEC_INVALID: 'attributes' requires attributes",
    );
  });

  test("root insertion and multi-node root replacement are rejected", () => {
    expect(() =>
      resolveViewInheritance({
        name: "course.form.root_before",
        parent: formWithAlpha(),
        extensions: [
          {
            locator: "tag[form]",
            position: "before",
            nodes: [
              {
                tag: "button",
                attrs: { name: "prev" },
                children: [],
              },
            ],
          },
        ],
      }),
    ).toThrow(
      "VIEW_INHERITANCE_INSTALL_FAILED: cannot insert 'before' the root",
    );

    expect(() =>
      resolveViewInheritance({
        name: "course.form.root_replace",
        parent: formWithAlpha(),
        extensions: [
          {
            locator: "tag[form]",
            position: "replace",
            nodes: [
              {
                tag: "form",
                attrs: {},
                children: [],
              },
              {
                tag: "form",
                attrs: {},
                children: [],
              },
            ],
          },
        ],
      }),
    ).toThrow(
      "VIEW_INHERITANCE_INSTALL_FAILED: root replacement needs one node",
    );
  });

  test("resolution freezes outputs and leaves the parent unchanged", () => {
    const parent = formWithAlpha();
    const parentBefore = JSON.stringify(parent);

    const resolved = resolveViewInheritance({
      name: "course.form.frozen",
      parent,
      extensions: [
        {
          locator: "tag[sheet]",
          position: "inside",
          nodes: [
            {
              tag: "field",
              attrs: { name: "beta" },
              children: [],
            },
          ],
        },
      ],
    });

    expect(JSON.stringify(parent)).toBe(parentBefore);
    expect(Object.isFrozen(resolved.descriptor.root)).toBe(true);
    expect(Object.isFrozen(resolved.descriptor.root.children)).toBe(true);
    expect(Object.isFrozen(resolved.appliedLocators)).toBe(true);
  });
});
