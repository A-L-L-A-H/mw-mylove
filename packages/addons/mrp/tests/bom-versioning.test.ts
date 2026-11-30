import { describe, expect, it } from "bun:test";
import {
  BomVersioningError,
  incrementBomVersion,
  selectActiveVersion,
} from "../src/bom-versioning";

describe("bom-versioning", () => {
  it("increments the version while preserving prior rows", () => {
    const bom = {
      productId: "bike",
      versions: [
        {
          version: 1,
          effectiveDate: "2026-01-01",
          components: ["frame", "wheel"],
        },
      ],
    };
    const next = incrementBomVersion(bom, "2026-02-01", ["frame", "tire"]);
    expect(next.versions).toHaveLength(2);
    expect(next.versions[0]).toEqual(bom.versions[0]);
    expect(next.versions[1]).toEqual({
      version: 2,
      effectiveDate: "2026-02-01",
      components: ["frame", "tire"],
    });
  });

  it("rejects incrementing a BOM with no base version", () => {
    expect(() =>
      incrementBomVersion(
        { productId: "bike", versions: [] },
        "2026-01-01",
        [],
      ),
    ).toThrow(BomVersioningError);
  });

  it("selects the active version by effective date", () => {
    const bom = {
      productId: "bike",
      versions: [
        {
          version: 1,
          effectiveDate: "2026-01-01",
          components: ["frame", "wheel"],
        },
        {
          version: 2,
          effectiveDate: "2026-02-01",
          components: ["frame", "tire"],
        },
      ],
    };
    expect(selectActiveVersion(bom, "2026-03-01")).toEqual(bom.versions[1]);
  });

  it("falls back to the earliest applicable version", () => {
    const bom = {
      productId: "bike",
      versions: [
        {
          version: 1,
          effectiveDate: "2026-01-01",
          components: ["frame", "wheel"],
        },
        {
          version: 2,
          effectiveDate: "2026-02-01",
          components: ["frame", "tire"],
        },
      ],
    };
    expect(selectActiveVersion(bom, "2026-01-15").version).toBe(1);
  });

  it("rejects a date before any effective version", () => {
    const bom = {
      productId: "bike",
      versions: [
        {
          version: 1,
          effectiveDate: "2026-01-01",
          components: ["frame", "wheel"],
        },
      ],
    };
    expect(() => selectActiveVersion(bom, "2025-12-01")).toThrow(
      BomVersioningError,
    );
  });
});
