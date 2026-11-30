import { describe, expect, it } from "bun:test";
import {
  QualityCheckError,
  createControlPoint,
  createQualityCheck,
  recordDisposition,
} from "../src/quality-checks";

describe("quality-checks", () => {
  it("creates a check from a control point", () => {
    const point = createControlPoint({ id: "cp-1", name: "Incoming" });
    const check = createQualityCheck(
      { id: "qc-1", controlPointId: "cp-1", status: "pending" },
      [point],
    );
    expect(check.controlPointId).toBe("cp-1");
    expect(check.status).toBe("pending");
  });

  it("rejects a check with an unknown control point", () => {
    expect(() =>
      createQualityCheck(
        { id: "qc-2", controlPointId: "missing", status: "pending" },
        [],
      ),
    ).toThrow(QualityCheckError);
  });

  it("records a failure disposition", () => {
    const check = recordDisposition(
      { id: "qc-3", controlPointId: "cp-1", status: "failed" },
      "scrap",
    );
    expect(check.disposition).toBe("scrap");
  });

  it("rejects recording a disposition on a non-failed check", () => {
    expect(() =>
      recordDisposition(
        { id: "qc-4", controlPointId: "cp-1", status: "passed" },
        "scrap",
      ),
    ).toThrow(QualityCheckError);
  });

  it("preserves the original check when recording a disposition", () => {
    const check = { id: "qc-5", controlPointId: "cp-1", status: "failed" };
    const updated = recordDisposition(check, "rework");
    expect(updated).not.toBe(check);
    expect(updated.disposition).toBe("rework");
  });
});
