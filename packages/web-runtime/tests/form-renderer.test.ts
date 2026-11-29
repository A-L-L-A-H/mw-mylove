import { describe, expect, test } from "bun:test";
import {
  renderForm,
  type FormActionDescriptor,
  type FormButtonDescriptor,
  type FormFieldDescriptor,
  type FormGroupDescriptor,
} from "../src/form-renderer.ts";

const fields: readonly FormFieldDescriptor[] = Object.freeze([
  { name: "title", label: "Title", widget: "text", required: true, help: "Record title" },
  { name: "amount", label: "Amount", widget: "number" },
]);

const groups: readonly FormGroupDescriptor[] = Object.freeze([
  { name: "general", label: "General", fields: ["title", "amount"] },
]);

const actions: readonly FormActionDescriptor[] = Object.freeze([
  { name: "save", label: "Save" },
  { name: "discard", label: "Discard" },
]);

const buttons: readonly FormButtonDescriptor[] = Object.freeze([{ label: "Save", action: "save" }]);

describe("form renderer (W104)", () => {
  test("W5.5 form renders required fields and groups", () => {
    const renderedForm = renderForm({ fields, groups, actions, buttons });

    expect(renderedForm.fields).toEqual([
      { name: "title", label: "Title", widget: "text", required: true, help: "Record title" },
      { name: "amount", label: "Amount", widget: "number", required: false },
    ]);
    expect(renderedForm.groups).toEqual([{ name: "general", label: "General", fields: ["title", "amount"] }]);
    expect(renderedForm.server).toEqual({ applied: true });
  });

  test("W5.5 button bound to named action only", () => {
    const renderedForm = renderForm({ fields, groups, actions, buttons });

    expect(renderedForm.buttons).toEqual([{ label: "Save", action: "save", bound: true }]);
    expect(renderedForm.actions).toEqual([
      { name: "save", label: "Save", bound: true },
      { name: "discard", label: "Discard", bound: false },
    ]);
  });

  test("W5.5 unknown button action is rejected", () => {
    expect(() =>
      renderForm({
        fields,
        groups,
        actions,
        buttons: [{ label: "Delete", action: "delete" }],
      }),
    ).toThrow(/FORM_RENDER_ACTION_UNKNOWN/);
  });

  test("W5.5 required field must belong to a group", () => {
    expect(() =>
      renderForm({
        fields,
        groups: [{ name: "general", label: "General", fields: ["amount"] }],
        actions,
        buttons,
      }),
    ).toThrow(/FORM_RENDER_REQUIRED_FIELD_UNMAPPED/);
  });

  test("W5.5 group cannot reference unknown field", () => {
    expect(() =>
      renderForm({
        fields,
        groups: [{ name: "general", label: "General", fields: ["missing"] }],
        actions,
        buttons,
      }),
    ).toThrow(/FORM_RENDER_GROUP_FIELD_UNKNOWN/);
  });
});
