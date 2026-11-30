import { describe, expect, it } from "bun:test";
import { createPartner } from "../src/partner-model";

describe("partner-model", () => {
  it("stores person and company flag with base address fields", () => {
    const company = createPartner({
      id: "p-1",
      name: "Acme Corp",
      isCompany: true,
      street: "123 Main St",
      city: "Jakarta",
      countryCode: "ID",
    });
    const person = createPartner({
      id: "p-2",
      name: "Budi",
      parentId: "p-1",
    });

    expect(company.isCompany).toBe(true);
    expect(company.countryCode).toBe("ID");
    expect(person.isCompany).toBe(false);
    expect(person.parentId).toBe("p-1");
  });
});
