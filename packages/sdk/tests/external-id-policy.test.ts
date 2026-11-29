import { describe, expect, test } from "bun:test";
import {
  InvalidExternalIdError,
  parseExternalId,
} from "../src/external-id-policy.ts";

describe("external ID policy", () => {
  test("parses module.record_key", () => {
    expect(parseExternalId("sales.invoice_line")).toEqual({
      module: "sales",
      key: "invoice_line",
    });
  });

  test("rejects a key without a module prefix", () => {
    expect(() => parseExternalId("invoice_line")).toThrow(
      "INVALID_EXTERNAL_ID",
    );
    expect(() => parseExternalId("invoice_line")).toThrow(
      InvalidExternalIdError,
    );
  });
});
