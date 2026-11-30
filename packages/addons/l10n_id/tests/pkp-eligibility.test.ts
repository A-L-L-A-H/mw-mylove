import { describe, expect, it } from "bun:test";
import {
  assertTaxFieldEligible,
  gateTaxInvoice,
  type TaxParty,
} from "../src/pkp-eligibility";

const pkpParty: TaxParty = {
  id: "PARTY-1",
  npwp: "01.234.567.8-901.000",
  pkpStatus: "pkp",
};

describe("PKP eligibility", () => {
  it("PKP status gates tax invoice", () => {
    const gate = gateTaxInvoice(pkpParty);

    expect(gate.kind).toBe("tax.invoice.gate");
    expect(gate.allowed).toBe(true);
    expect(gate.partyId).toBe("PARTY-1");
    expect(gate.reason).toBeUndefined();

    expect(gateTaxInvoice({ ...pkpParty, pkpStatus: "non_pkp" })).toMatchObject(
      { allowed: false, reason: "PARTY_NOT_PKP" },
    );
  });

  it("counterparty ineligibility blocks tax field", () => {
    expect(() => assertTaxFieldEligible(pkpParty)).not.toThrow();

    expect(() =>
      assertTaxFieldEligible({ ...pkpParty, pkpStatus: "non_pkp" }),
    ).toThrow("TAX_FIELD_INELIGIBLE");

    expect(() =>
      assertTaxFieldEligible({ ...pkpParty, npwp: "INVALID" }),
    ).toThrow("PARTY_NPWP_INVALID");
  });

  it("rejects PKP party without NPWP", () => {
    expect(gateTaxInvoice({ id: "PARTY-2", pkpStatus: "pkp" })).toMatchObject({
      allowed: false,
      reason: "PARTY_NPWP_INVALID",
    });
  });
});
