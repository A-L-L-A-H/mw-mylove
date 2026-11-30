import type { ViewDescriptor, ViewNode } from "./view-descriptor-parser.ts";

export interface ViewFieldDefinition {
  readonly type: string;
  readonly label?: string;
}

export interface ViewModelDefinition {
  readonly name: string;
  readonly fields: Readonly<Record<string, ViewFieldDefinition>>;
}

export interface ViewModelRegistry {
  getModel(name: string): ViewModelDefinition | undefined;
}

export interface ValidateViewDescriptorOptions {
  readonly modelName: string;
  readonly registry: ViewModelRegistry;
  readonly allowedWidgets?: readonly string[];
}

export interface ValidatedFieldReference {
  readonly name: string;
  readonly type: string;
  readonly widget?: string;
}

export interface ValidatedViewDescriptor {
  readonly modelName: string;
  readonly descriptor: ViewDescriptor;
  readonly fields: readonly ValidatedFieldReference[];
}

const DEFAULT_ALLOWED_WIDGETS: readonly string[] = [
  "char",
  "text",
  "integer",
  "float",
  "boolean",
  "selection",
  "many2one",
  "one2many",
  "many2many",
  "date",
  "datetime",
  "badge",
  "statusbar",
  "monetary",
];

function validateFieldNode(
  node: ViewNode,
  model: ViewModelDefinition,
  allowedWidgets: ReadonlySet<string>,
  collected: ValidatedFieldReference[],
): void {
  const fieldName = node.attrs.name;
  if (typeof fieldName !== "string" || fieldName.trim().length === 0) {
    throw new TypeError(
      `VIEW_VALIDATION_ERROR: field node in model '${model.name}' is missing ` +
        `required 'name' attribute`,
    );
  }

  const fieldDef = model.fields[fieldName];
  if (!fieldDef) {
    throw new Error(
      `VIEW_FIELD_NOT_FOUND: field '${fieldName}' is not registered on model '${model.name}'`,
    );
  }

  const widget = node.attrs.widget;
  if (widget !== undefined && !allowedWidgets.has(widget)) {
    throw new Error(
      `VIEW_WIDGET_INVALID: widget '${widget}' on field '${fieldName}' is not registered`,
    );
  }

  collected.push({
    name: fieldName,
    type: fieldDef.type,
    ...(widget === undefined ? {} : { widget }),
  });
}

function walkViewNode(
  node: ViewNode,
  model: ViewModelDefinition,
  allowedWidgets: ReadonlySet<string>,
  collected: ValidatedFieldReference[],
): void {
  if (node.tag === "field") {
    validateFieldNode(node, model, allowedWidgets, collected);
  }
  for (const child of node.children) {
    walkViewNode(child, model, allowedWidgets, collected);
  }
}

export function validateViewDescriptor(
  descriptor: ViewDescriptor,
  options: ValidateViewDescriptorOptions,
): ValidatedViewDescriptor {
  const model = options.registry.getModel(options.modelName);
  if (!model) {
    throw new Error(
      `VIEW_MODEL_NOT_FOUND: model '${options.modelName}' is not registered`,
    );
  }

  const allowedWidgets = new Set(
    options.allowedWidgets ?? DEFAULT_ALLOWED_WIDGETS,
  );
  const collected: ValidatedFieldReference[] = [];

  walkViewNode(descriptor.root, model, allowedWidgets, collected);

  return {
    modelName: model.name,
    descriptor,
    fields: Object.freeze(collected),
  };
}
