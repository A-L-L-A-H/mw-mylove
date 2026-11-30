import { describe, expect, it } from "bun:test";
import { readFileSync } from "node:fs";
import path from "node:path";

const runbookPath = path.join(
  import.meta.dir,
  "../../docs/ops/operation-runbooks.md",
);
const runbook = readFileSync(runbookPath, "utf8");

describe("operation runbooks", () => {
  it("covers install, upgrade, rollback and uninstall procedures", () => {
    const tokens = ["install", "upgrade", "rollback", "uninstall"];
    for (const token of tokens) {
      expect(runbook).toContain(`## ${token}`);
    }
  });

  it("states verification for every procedure", () => {
    const verificationLines = runbook.match(/^Verification:/gm) ?? [];
    expect(verificationLines).toHaveLength(4);
  });

  it("documents provenance and validation before publish", () => {
    expect(runbook).toContain("provenance");
    expect(runbook).toContain("smoke tests");
  });
});
