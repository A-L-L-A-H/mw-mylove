import type { ViewDescriptor, ViewNode } from "../../views/src/view-descriptor-parser.ts";

export interface FormFieldMeta {
  readonly string?: string;
  readonly type?: string;
  readonly required?: boolean;
}

export interface RenderedFormField {
  readonly kind: "field";
  readonly name: string;
  readonly label: string;
  readonly type: string;
  readonly required: boolean;
  readonly value: unknown;
}

export interface RenderedFormButton {
  readonly kind: "button";
  readonly name: string;
  readonly label: string;
  readonly actionName: string;
}

export interface RenderedFormGroup {
  readonly kind: "group";
  readonly title?: string;
  readonly items: readonly (RenderedFormField | RenderedFormButton | RenderedFormGroup)[];
}

export type RenderedFormItem =
  | RenderedFormField
  | RenderedFormButton
  | RenderedFormGroup;

export interface RenderedFormView {
  readonly model: string;
  readonly items: readonly RenderedFormItem[];
}

export interface FormRenderInput {
  readonly descriptor: ViewDescriptor;
  readonly fieldsMeta: Readonly<Record<string, FormFieldMeta>>;
  readonly record: Readonly<Record<string, unknown>>;
}

function renderNode(
  node: ViewNode,
  fieldsMeta: Readonly<Record<string, FormFieldMeta>>,
  record: Readonly<Record<string, unknown>>,
): RenderedFormItem | null {
  if (node.tag === "field") {
    const name = node.attrs.name;
    if (!name) return null;
    const meta = fieldsMeta[name];
    return {
      kind: "field",
      name,
      label: node.attrs.string ?? meta?.string ?? name,
      type: meta?.type ?? "char",
      required: node.attrs.required === "1" || node.attrs.required === "true" || meta?.required === true,
      value: record[name] ?? null,
    };
  }

  if (node.tag === "button") {
    const actionName = node.attrs.name;
    if (!actionName) {
      throw new Error("FORM_BUTTON_ACTION_REQUIRED: button must bind to a named action");
    }
    return {
      kind: "button",
      name: actionName,
      label: node.attrs.string ?? actionName,
      actionName,
    };
  }

  if (node.tag === "group" || node.tag === "sheet" || node.tag === "header") {
    const items: RenderedFormItem[] = [];
    for (const child of node.children) {
      const rendered = renderNode(child, fieldsMeta, record);
      if (rendered) items.push(rendered);
    }
    return {
      kind: "group",
      title: node.attrs.string,
      items,
    };
  }

  return null;
}

export function renderFormView(input: FormRenderInput): RenderedFormView {
  const items: RenderedFormItem[] = [];
  for (const child of input.descriptor.root.children) {
    const rendered = renderNode(child, input.fieldsMeta, input.record);
    if (rendered) items.push(rendered);
  }
  return {
    model: input.descriptor.model,
    items,
  };
}
