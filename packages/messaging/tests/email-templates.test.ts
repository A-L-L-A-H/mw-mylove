import { describe, expect, it } from "bun:test";
import {
  EmailTemplateError,
  renderEmailTemplate,
} from "../src/email-templates";

describe("renderEmailTemplate", () => {
  it("interpolates subject and body variables", () => {
    const rendered = renderEmailTemplate(
      {
        id: "welcome",
        subject: "Hello {{name}}",
        body: "Order {{orderId}} is ready.",
      },
      { name: "Alice", orderId: "SO-10" },
    );
    expect(rendered).toEqual({
      subject: "Hello Alice",
      body: "Order SO-10 is ready.",
    });
  });

  it("throws MISSING_VARIABLE when a placeholder has no value", () => {
    expect(() =>
      renderEmailTemplate({ id: "t", subject: "Hi {{name}}", body: "" }, {}),
    ).toThrow(EmailTemplateError);
  });
});
