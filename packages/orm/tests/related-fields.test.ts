import { describe, expect, test } from "bun:test";
import {
  parseRelatedPath,
  resolveRelatedPath,
  getRelatedValue,
  setRelatedValue,
  buildRelatedFieldsDefinitions,
  computeStoredRelatedFields,
  type RelatedFieldConfig,
} from "../src/related-fields.ts";

describe("related-fields (W048)", () => {
  test("related path resolves value from target", () => {
    const record = {
      partner_id: {
        name: "Test Partner",
        email: "test@example.com",
        country_id: {
          name: "USA",
          code: "US",
        },
      },
    };

    expect(getRelatedValue(record, { path: "partner_id.name" })).toBe(
      "Test Partner",
    );
    expect(getRelatedValue(record, { path: "partner_id.email" })).toBe(
      "test@example.com",
    );
    expect(
      getRelatedValue(record, { path: "partner_id.country_id.name" }),
    ).toBe("USA");
    expect(
      getRelatedValue(record, { path: "partner_id.country_id.code" }),
    ).toBe("US");
  });

  test("related path returns undefined for missing intermediate", () => {
    const record = {
      partner_id: {
        name: "Test Partner",
      },
    };

    expect(
      getRelatedValue(record, { path: "partner_id.country_id.name" }),
    ).toBeUndefined();
  });

  test("related path returns undefined for null intermediate", () => {
    const record = {
      partner_id: null,
    };

    expect(
      getRelatedValue(record, { path: "partner_id.name" }),
    ).toBeUndefined();
  });

  test("stored related field updates on source write", () => {
    const sourceRecord = {
      partner_id: {
        name: "Old Name",
      },
      partner_name: "New Name",
    };

    const config: RelatedFieldConfig = {
      path: "name", // relative to targetRecord
      stored: true,
    };

    const targetRecords = new Map([["partner_id", { name: "Old Name" }]]);

    const result = setRelatedValue(
      sourceRecord,
      config,
      "New Name",
      targetRecords.get("partner_id")!,
    );

    expect(result).toBe(true);
    expect(targetRecords.get("partner_id")!.name).toBe("New Name");
  });

  test("stored related field with nested path updates target", () => {
    const sourceRecord = {
      partner_id: {
        country_id: {
          name: "Old Country",
        },
      },
      partner_country: "New Country",
    };

    const config: RelatedFieldConfig = {
      path: "country_id.name", // relative to targetRecord
      stored: true,
    };

    const targetRecords = new Map([
      [
        "partner_id",
        {
          country_id: {
            name: "Old Country",
          },
        },
      ],
    ]);

    const result = setRelatedValue(
      sourceRecord,
      config,
      "New Country",
      targetRecords.get("partner_id")!,
    );

    expect(result).toBe(true);
    expect(targetRecords.get("partner_id")!.country_id.name).toBe(
      "New Country",
    );
  });

  test("readonly related field does not update target", () => {
    const sourceRecord = {
      partner_id: { name: "Old" },
      partner_name: "New",
    };

    const config: RelatedFieldConfig = {
      path: "partner_id.name",
      stored: true,
      readonly: true,
    };

    const targetRecord = { name: "Old" };
    const result = setRelatedValue(sourceRecord, config, "New", targetRecord);

    expect(result).toBe(false);
    expect(targetRecord.name).toBe("Old");
  });

  test("inverse function called on stored write", () => {
    let inverseCalled = false;
    let inverseValue: unknown = null;

    const config: RelatedFieldConfig = {
      path: "partner_id.name",
      stored: true,
      inverse: (value, _source) => {
        inverseCalled = true;
        inverseValue = value;
      },
    };

    const targetRecord = { name: "Old" };
    setRelatedValue({ partner_name: "New" }, config, "New", targetRecord);

    expect(inverseCalled).toBe(true);
    expect(inverseValue).toBe("New");
  });

  test("buildRelatedFieldsDefinitions extracts related fields", () => {
    const fields = {
      name: {},
      partner_name: { related: { path: "partner_id.name", stored: true } },
      partner_email: { related: { path: "partner_id.email" } },
      country_name: {
        related: {
          path: "partner_id.country_id.name",
          stored: true,
          readonly: true,
        },
      },
    };

    const definitions = buildRelatedFieldsDefinitions(fields);

    expect(definitions).toHaveLength(3);
    expect(definitions.map((d) => d.name)).toEqual([
      "partner_name",
      "partner_email",
      "country_name",
    ]);
    expect(
      definitions.find((d) => d.name === "partner_name")!.config.stored,
    ).toBe(true);
    expect(
      definitions.find((d) => d.name === "country_name")!.config.readonly,
    ).toBe(true);
  });

  test("computeStoredRelatedFields updates multiple targets", () => {
    const sourceRecord = {
      partner_name: "Updated Partner",
      partner_country: "Updated Country",
    };

    const relatedFields = [
      {
        name: "partner_name",
        config: { path: "partner_id.name", stored: true },
      },
      {
        name: "partner_country",
        config: { path: "partner_id.country_id.name", stored: true },
      },
    ];

    const targetRecords = new Map([
      [
        "partner_id",
        {
          name: "Old Partner",
          country_id: { name: "Old Country" },
        },
      ],
    ]);

    const updates = computeStoredRelatedFields(
      sourceRecord,
      relatedFields,
      targetRecords,
    );

    expect(updates.has("partner_id")).toBe(true);
    expect(updates.get("partner_id")!.name).toBe("Updated Partner");
    expect(updates.get("partner_id")!.country_id!.name).toBe("Updated Country");
  });

  test("computeStoredRelatedFields skips non-stored fields", () => {
    const sourceRecord = {
      partner_name: "Updated",
      partner_email: "email@test.com",
    };

    const relatedFields = [
      {
        name: "partner_name",
        config: { path: "partner_id.name", stored: true },
      },
      {
        name: "partner_email",
        config: { path: "partner_id.email", stored: false },
      },
    ];

    const targetRecords = new Map([
      ["partner_id", { name: "Old", email: "old@test.com" }],
    ]);

    const updates = computeStoredRelatedFields(
      sourceRecord,
      relatedFields,
      targetRecords,
    );

    expect(updates.get("partner_id")!.name).toBe("Updated");
    expect(updates.get("partner_id")!.email).toBe("old@test.com"); // unchanged
  });

  test("computeStoredRelatedFields skips undefined values", () => {
    const sourceRecord = {
      partner_name: "Updated",
    };

    const relatedFields = [
      {
        name: "partner_name",
        config: { path: "partner_id.name", stored: true },
      },
      {
        name: "partner_email",
        config: { path: "partner_id.email", stored: true },
      },
    ];

    const targetRecords = new Map([
      ["partner_id", { name: "Old", email: "old@test.com" }],
    ]);

    const updates = computeStoredRelatedFields(
      sourceRecord,
      relatedFields,
      targetRecords,
    );

    expect(updates.get("partner_id")!.name).toBe("Updated");
    expect(updates.get("partner_id")!.email).toBe("old@test.com"); // unchanged
  });

  test("parseRelatedPath handles empty segments", () => {
    expect(parseRelatedPath("a.b.c")).toEqual(["a", "b", "c"]);
    expect(parseRelatedPath("a..b")).toEqual(["a", "b"]);
    expect(parseRelatedPath(".a.b.")).toEqual(["a", "b"]);
    expect(parseRelatedPath("")).toEqual([]);
  });

  test("resolveRelatedPath handles array values", () => {
    const record = { items: [{ name: "first" }, { name: "second" }] };
    expect(resolveRelatedPath(record, ["items"])).toEqual([
      { name: "first" },
      { name: "second" },
    ]);
    expect(resolveRelatedPath(record, ["items", "0"])).toBeUndefined(); // arrays not traversed
  });
});
