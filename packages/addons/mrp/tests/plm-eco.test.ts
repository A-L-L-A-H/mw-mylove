import { describe, expect, it } from "bun:test";
import { EcoError, applyEco, approveEco, createEco } from "../src/plm-eco";

describe("plm-eco", () => {
  it("records a change and its approval", () => {
    const eco = approveEco(
      createEco({
        id: "eco-1",
        title: "Update frame",
        approved: false,
        applied: false,
      }),
    );
    expect(eco.approved).toBe(true);
    expect(eco.applied).toBe(false);
  });

  it("rejects approving an already approved ECO", () => {
    expect(() =>
      approveEco({
        id: "eco-2",
        title: "Update frame",
        approved: true,
        applied: false,
      }),
    ).toThrow(EcoError);
  });

  it("applies an approved ECO and updates the BOM version", () => {
    const eco = approveEco(
      createEco({
        id: "eco-3",
        title: "Update frame",
        approved: false,
        applied: false,
      }),
    );
    const result = applyEco(eco, { productId: "bike", version: "v2" });
    expect(result.eco.applied).toBe(true);
    expect(result.eco.bomVersion).toBe("v2");
    expect(result.bom.version).toBe("v2");
  });

  it("rejects applying an unapproved ECO", () => {
    expect(() =>
      applyEco(
        { id: "eco-4", title: "Update frame", approved: false, applied: false },
        { productId: "bike", version: "v2" },
      ),
    ).toThrow(EcoError);
  });

  it("rejects applying an already applied ECO", () => {
    expect(() =>
      applyEco(
        { id: "eco-5", title: "Update frame", approved: true, applied: true },
        { productId: "bike", version: "v2" },
      ),
    ).toThrow(EcoError);
  });
});
