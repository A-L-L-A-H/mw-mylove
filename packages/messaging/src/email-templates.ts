export class EmailTemplateError extends Error {
  readonly code: "MISSING_VARIABLE";

  constructor(code: "MISSING_VARIABLE", message: string) {
    super(message);
    this.name = "EmailTemplateError";
    this.code = code;
  }
}

export interface EmailTemplate {
  readonly id: string;
  readonly subject: string;
  readonly body: string;
}

export function renderEmailTemplate(
  template: EmailTemplate,
  variables: Record<string, string>,
): { subject: string; body: string } {
  const replace = (input: string) =>
    input.replaceAll(/\{\{\s*([a-zA-Z0-9_]+)\s*\}\}/g, (_, key: string) => {
      if (!(key in variables)) {
        throw new EmailTemplateError(
          "MISSING_VARIABLE",
          `Missing template variable '${key}'`,
        );
      }
      return variables[key] ?? "";
    });

  return {
    subject: replace(template.subject),
    body: replace(template.body),
  };
}
