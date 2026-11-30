import { describe, expect, it } from "bun:test";
import {
  validateNik,
  validateNpwp,
} from "../src/partner-id-validation";

describe("Indonesia partner ID validation", () => {
  it("NPWP format validated", () => {
    const formatted = validateNpwp("01.234.567.8-901.000");

    expect(formatted.valid).toBe(true);
    expect(formatted.kind).toBe("NPWP");
    expect(formatted.normalized).toBe("01.234.567.8-901.000");

    const bare = validateNpwp("012345678901000");
    expect(bare.valid).toBe(true);
    expect(bare.normalized).toBe("01.234.567.8-901.000");
  });

  it("NIK format validated", () => {
    const nik = validateNik("3174051203980003");

    expect(nik.valid).toBe(true);
    expect(nik.kind).toBe("NIK");
    expect(nik.normalized).toBe("3174051203980003");
  });

  it("rejects malformed NPWP and NIK", () => {
    expect(validateNpwp("0123456789").valid).toBe(false);
    expect(validateNpwp("01.ABC.567.8-901.000").reason).toBe(
      "NPWP must contain exactly 15 digits",
    );
    expect(validateNik("317405120398000").valid).toBe(false);
    expect(validateNik("31740512039800034").valid).toBe(false);
  });
});
