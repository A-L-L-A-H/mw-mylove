export interface FormFieldDescriptor {
  readonly name: string;
  readonly label: string;
  readonly widget?: string;
  readonly required?: boolean;
  readonly help?: string;
}

export interface FormGroupDescriptor {
  readonly name: string;
  readonly label: string;
  readonly fields: readonly string[];
}

export interface FormActionDescriptor {
  readonly name: string;
  readonly label: string;
}

export interface FormButtonDescriptor {
  readonly label: string;
  readonly action: string;
}

export interface FormRenderRequest {
  readonly fields: readonly FormFieldDescriptor[];
  readonly groups: readonly FormGroupDescriptor[];
  readonly actions: readonly FormActionDescriptor[];
  readonly buttons: readonly FormButtonDescriptor[];
}

export interface RenderedFormField {
  readonly name: string;
  readonly label: string;
  readonly widget: string;
  readonly required: boolean;
  readonly help?: string;
}

export interface RenderedFormGroup {
  readonly name: string;
  readonly label: string;
  readonly fields: readonly string[];
}

export interface RenderedFormAction {
  readonly name: string;
  readonly label: string;
  readonly bound: boolean;
}

export interface RenderedFormButton {
  readonly label: string;
  readonly action: string;
  readonly bound: true;
}

export interface RenderedForm {
  readonly fields: readonly RenderedFormField[];
  readonly groups: readonly RenderedFormGroup[];
  readonly actions: readonly RenderedFormAction[];
  readonly buttons: readonly RenderedFormButton[];
  readonly server: {
    readonly applied: true;
  };
}

export function renderForm(request: FormRenderRequest): RenderedForm {
  const fieldNames = new Set<string>();
  for (const field of request.fields) {
    if (field.name.length === 0 || fieldNames.has(field.name)) {
      throw new Error("FORM_RENDER_FIELD_NAME_INVALID");
    }
    fieldNames.add(field.name);
  }

  const groupNames = new Set<string>();
  const groupedFieldNames = new Set<string>();
  for (const group of request.groups) {
    if (group.name.length === 0 || groupNames.has(group.name)) {
      throw new Error("FORM_RENDER_GROUP_NAME_INVALID");
    }
    groupNames.add(group.name);
    for (const fieldName of group.fields) {
      if (!fieldNames.has(fieldName)) {
        throw new Error("FORM_RENDER_GROUP_FIELD_UNKNOWN");
      }
      groupedFieldNames.add(fieldName);
    }
  }

  for (const field of request.fields) {
    if (field.required === true && !groupedFieldNames.has(field.name)) {
      throw new Error("FORM_RENDER_REQUIRED_FIELD_UNMAPPED");
    }
  }

  const actionNames = new Set<string>();
  for (const action of request.actions) {
    if (action.name.length === 0 || actionNames.has(action.name)) {
      throw new Error("FORM_RENDER_ACTION_NAME_INVALID");
    }
    actionNames.add(action.name);
  }

  const boundActionNames = new Set<string>();
  for (const button of request.buttons) {
    if (!actionNames.has(button.action)) {
      throw new Error("FORM_RENDER_ACTION_UNKNOWN");
    }
    boundActionNames.add(button.action);
  }

  return {
    fields: Object.freeze(
      request.fields.map((field) =>
        Object.freeze({
          name: field.name,
          label: field.label,
          widget: field.widget ?? "text",
          required: field.required === true,
          ...(field.help === undefined ? {} : { help: field.help }),
        }),
      ),
    ),
    groups: Object.freeze(
      request.groups.map((group) =>
        Object.freeze({
          name: group.name,
          label: group.label,
          fields: Object.freeze([...group.fields]),
        }),
      ),
    ),
    actions: Object.freeze(
      request.actions.map((action) =>
        Object.freeze({
          name: action.name,
          label: action.label,
          bound: boundActionNames.has(action.name),
        }),
      ),
    ),
    buttons: Object.freeze(
      request.buttons.map((button) =>
        Object.freeze({
          label: button.label,
          action: button.action,
          bound: true as const,
        }),
      ),
    ),
    server: Object.freeze({ applied: true as const }),
  };
}
