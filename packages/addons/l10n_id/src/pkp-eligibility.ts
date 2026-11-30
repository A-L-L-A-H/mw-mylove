import { validateNpwp } from "./partner-id-validation.ts";

export interface TaxParty {
  readonly id: string;
  readonly npwp?: string;
  readonly pkpStatus: "pkp" | "non_pkp";
}

export interface TaxInvoiceGate {
  readonly kind: "tax.invoice.gate";
  readonly allowed: boolean;
  readonly partyId: string;
  readonly reason?: string;
}

/** PKP status and a valid NPWP jointly gate tax invoice issuance. */
export function gateTaxInvoice(party: TaxParty): TaxInvoiceGate {
  if (party.pkpStatus !== "pkp") {
    return {
      kind: "tax.invoice.gate",
      allowed: false,
      partyId: party.id,
      reason: "PARTY_NOT_PKP",
    };
  }
  if (party.npwp === undefined || !validateNpwp(party.npwp).valid) {
    return {
      kind: "tax.invoice.gate",
      allowed: false,
      partyId: party.id,
      reason: "PARTY_NPWP_INVALID",
    };
  }
  return { kind: "tax.invoice.gate", allowed: true, partyId: party.id };
}

/** Counterparty without PKP cannot be assigned to a tax field. */
export function assertTaxFieldEligible(party: TaxParty): void {
  const gate = gateTaxInvoice(party);
  if (!gate.allowed) {
    throw new Error(
      `TAX_FIELD_INELIGIBLE: '${party.id}' rejected (${String(gate.reason)})`,
    );
  }
}
