import { describe, expect, test } from "bun:test";
import { ChecksumGate, SignaturePolicy } from "../src/checksum-policy.ts";

const SHA = (seed: string) => seed.padEnd(64, "0").slice(0, 64);

describe("ChecksumGate", () => {
  test("admits matching checksums", () => {
    const gate = new ChecksumGate([{ path: "sale/main.js", sha256: SHA("a") }]);
    expect(gate.admit([{ path: "sale/main.js", sha256: SHA("a") }])).toEqual(
      [],
    );
  });

  test("blocks discovery on checksum mismatch", () => {
    const gate = new ChecksumGate([{ path: "sale/main.js", sha256: SHA("a") }]);
    expect(gate.admit([{ path: "sale/main.js", sha256: SHA("b") }])).toEqual([
      "sale/main.js",
    ]);
  });

  test("blocks missing computed file", () => {
    const gate = new ChecksumGate([
      { path: "sale/removed.js", sha256: SHA("a") },
    ]);
    expect(gate.admit([])).toEqual(["sale/removed.js"]);
  });

  test("blocks unexpected extra file", () => {
    const gate = new ChecksumGate([]);
    expect(gate.admit([{ path: "sale/extra.js", sha256: SHA("a") }])).toEqual([
      "sale/extra.js",
    ]);
  });

  test("rejects malformed checksum format", () => {
    const gate = new ChecksumGate([{ path: "x", sha256: "nothex" }]);
    expect(() => gate.admit([])).toThrow("CHECKSUM_FORMAT_INVALID");
  });
});

describe("SignaturePolicy", () => {
  test("records verifier identity", () => {
    const policy = new SignaturePolicy(["release-bot"]);
    const verification = policy.verify("sale", "release-bot", 1000);
    expect(verification.verifierId).toBe("release-bot");
    expect(verification.accepted).toBe(true);
    expect(policy.recordOf("sale")).toBe(verification);
  });

  test("rejects untrusted verifier", () => {
    const policy = new SignaturePolicy(["release-bot"]);
    expect(policy.verify("sale", "ghost", 1000).accepted).toBe(false);
  });

  test("rejects empty trusted verifier list", () => {
    expect(() => new SignaturePolicy([])).toThrow("TRUSTED_VERIFIERS_EMPTY");
  });

  test("rejects negative timestamp", () => {
    const policy = new SignaturePolicy(["release-bot"]);
    expect(() => policy.verify("sale", "release-bot", -1)).toThrow(
      "TIMESTAMP_INVALID",
    );
  });

  test("unknown record throws", () => {
    const policy = new SignaturePolicy(["release-bot"]);
    expect(() => policy.recordOf("crm")).toThrow("SIGNATURE_NOT_RECORDED");
  });
});
