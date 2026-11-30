import { describe, expect, test } from "bun:test";
import {
  validateExportAction,
  validateImportAction,
} from "../src/import-export-ui.ts";

describe("W5.10 import/export UI contract", () => {
  test("import action checks model policy", () => {
    expect(() =>
      validateImportAction({
        model: "res.partner",
        rows: [{ name: "Acme" }],
        policy: { allowImport: false, accessibleFields: ["name"] },
      }),
    ).toThrow("IMPORT_FORBIDDEN");

    const ok = validateImportAction({
      model: "res.partner",
      rows: [{ name: "Acme" }],
      policy: { allowImport: true, accessibleFields: ["name"] },
    });
    expect(ok.ok).toBe(true);
    expect(ok.rowCount).toBe(1);
  });

  test("export rejects inaccessible field", () => {
    expect(() =>
      validateExportAction({
        model: "res.partner",
        fields: ["name", "secret_key"],
        policy: { allowImport: true, accessibleFields: ["name", "email"] },
      }),
    ).toThrow("EXPORT_FIELD_FORBIDDEN");

    const ok = validateExportAction({
      model: "res.partner",
      fields: ["name", "email"],
      policy: { allowImport: true, accessibleFields: ["name", "email"] },
    });
    expect(ok.ok).toBe(true);
  });
});
