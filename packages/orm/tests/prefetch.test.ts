import { describe, expect, test } from "bun:test";
import {
  createPrefetchPlan,
  createRelatedPrefetchPlan,
  applyPrefetchResults,
  applyRelatedPrefetchResults,
  prefetchScalarFields,
  prefetchRelatedFields,
  type PrefetchConfig,
} from "../src/prefetch.ts";

interface TestRecord {
  id: number;
  name?: string;
  email?: string;
  partner_id?: TestRecord | TestRecord[];
}

describe("prefetch (W051)", () => {
  test("scalar field read across 100 rows uses one query", () => {
    const records = Array.from({ length: 100 }, (_, i) => ({
      id: i + 1,
      name: `Record ${i + 1}`,
    }));

    let queryCount = 0;
    const fetchFn = (
      ids: readonly (string | number)[],
      fields: readonly string[],
    ) => {
      queryCount++;
      const values = new Map<string, Map<string | number, unknown>>();
      for (const field of fields) {
        const fieldMap = new Map<string | number, unknown>();
        for (const id of ids) {
          fieldMap.set(id, `value_${field}_${id}`);
        }
        values.set(field, fieldMap);
      }
      return values;
    };

    const result = prefetchScalarFields(records, ["email", "phone"], fetchFn);

    expect(queryCount).toBe(1);
    expect(result.queryCount).toBe(1);
    expect(result.prefetchedFields).toEqual(["email", "phone"]);
    expect(result.recordCount).toBe(100);
  });

  test("prefetchScalarFields returns 0 query count for empty records", () => {
    let queryCount = 0;
    const fetchFn = () => {
      queryCount++;
      return new Map();
    };

    const result = prefetchScalarFields([], ["field"], fetchFn);

    expect(queryCount).toBe(0);
    expect(result.queryCount).toBe(0);
  });

  test("prefetchScalarFields returns 0 query count for empty fields", () => {
    let queryCount = 0;
    const fetchFn = () => {
      queryCount++;
      return new Map();
    };

    const result = prefetchScalarFields([{ id: 1 }], [], fetchFn);

    expect(queryCount).toBe(0);
    expect(result.queryCount).toBe(0);
  });

  test("prefetchScalarFields skips records without id", () => {
    const records = [{ id: 1 }, { name: "no id" }, { id: 2 }];

    let queryCount = 0;
    const fetchFn = (
      ids: readonly (string | number)[],
      fields: readonly string[],
    ) => {
      queryCount++;
      const values = new Map<string, Map<string | number, unknown>>();
      for (const field of fields) {
        const fieldMap = new Map<string | number, unknown>();
        for (const id of ids) {
          fieldMap.set(id, `value_${field}_${id}`);
        }
        values.set(field, fieldMap);
      }
      return values;
    };

    const result = prefetchScalarFields(records, ["email"], fetchFn);

    expect(queryCount).toBe(1);
    expect(result.recordCount).toBe(2);
  });

  test("applyPrefetchResults applies fetched values to records", () => {
    const records: TestRecord[] = [
      { id: 1, name: "Record 1" },
      { id: 2, name: "Record 2" },
    ];

    const values = new Map<string, Map<string | number, unknown>>();
    const emailMap = new Map<string | number, unknown>([
      [1, "email1@test.com"],
      [2, "email2@test.com"],
    ]);
    values.set("email", emailMap);

    const result = applyPrefetchResults(records, ["email"], values);

    expect(result[0].email).toBe("email1@test.com");
    expect(result[1].email).toBe("email2@test.com");
    expect(result[0].name).toBe("Record 1"); // unchanged
  });

  test("applyPrefetchResults does not overwrite existing values", () => {
    const records: TestRecord[] = [
      { id: 1, name: "Original", email: "existing@test.com" },
    ];

    const values = new Map<string, Map<string | number, unknown>>();
    const emailMap = new Map<string | number, unknown>([[1, "new@test.com"]]);
    values.set("email", emailMap);

    const result = applyPrefetchResults(records, ["email"], values);

    expect(result[0].email).toBe("existing@test.com"); // keeps original
  });

  test("related recordset subscribes to second-level prefetch", () => {
    const records: TestRecord[] = [
      {
        id: 1,
        partner_id: { id: 10, name: "Partner 10" },
      },
      {
        id: 2,
        partner_id: [
          { id: 20, name: "Partner 20" },
          { id: 30, name: "Partner 30" },
        ],
      },
      {
        id: 3,
        partner_id: null,
      },
    ];

    let queryCount = 0;
    const fetchFn = (
      ids: readonly (string | number)[],
      fields: readonly string[],
    ) => {
      queryCount++;
      const values = new Map<string, Map<string | number, unknown>>();
      for (const field of fields) {
        const fieldMap = new Map<string | number, unknown>();
        for (const id of ids) {
          fieldMap.set(id, `value_${field}_${id}`);
        }
        values.set(field, fieldMap);
      }
      return values;
    };

    const result = prefetchRelatedFields(
      records,
      "partner_id",
      ["email", "phone"],
      fetchFn,
    );

    expect(queryCount).toBe(1);
    expect(result.queryCount).toBe(1);
    expect(result.prefetchedFields).toEqual(["email", "phone"]);
    expect(result.recordCount).toBe(3); // 3 related records (10, 20, 30)
  });

  test("prefetchRelatedFields handles single related record", () => {
    const records: TestRecord[] = [{ id: 1, partner_id: { id: 10 } }];

    let queryCount = 0;
    const fetchFn = () => {
      queryCount++;
      return new Map();
    };

    const result = prefetchRelatedFields(
      records,
      "partner_id",
      ["email"],
      fetchFn,
    );

    expect(queryCount).toBe(1);
    expect(result.recordCount).toBe(1);
  });

  test("prefetchRelatedFields returns 0 for no related records", () => {
    const records: TestRecord[] = [
      { id: 1, partner_id: null },
      { id: 2 }, // undefined
    ];

    let queryCount = 0;
    const fetchFn = () => {
      queryCount++;
      return new Map();
    };

    const result = prefetchRelatedFields(
      records,
      "partner_id",
      ["email"],
      fetchFn,
    );

    expect(queryCount).toBe(0);
    expect(result.recordCount).toBe(0);
  });

  test("prefetchRelatedFields returns 0 for empty fields", () => {
    const records: TestRecord[] = [{ id: 1, partner_id: { id: 10 } }];

    let queryCount = 0;
    const fetchFn = () => {
      queryCount++;
      return new Map();
    };

    const result = prefetchRelatedFields(records, "partner_id", [], fetchFn);

    expect(queryCount).toBe(0);
    expect(result.recordCount).toBe(0);
  });

  test("applyRelatedPrefetchResults applies values to related records", () => {
    const records: TestRecord[] = [
      {
        id: 1,
        partner_id: { id: 10, name: "Partner 10" },
      },
      {
        id: 2,
        partner_id: [
          { id: 20, name: "Partner 20" },
          { id: 30, name: "Partner 30" },
        ],
      },
    ];

    const values = new Map<string, Map<string | number, unknown>>();
    const emailMap = new Map<string | number, unknown>([
      [10, "p10@test.com"],
      [20, "p20@test.com"],
      [30, "p30@test.com"],
    ]);
    values.set("email", emailMap);

    const result = applyRelatedPrefetchResults(
      records,
      "partner_id",
      ["email"],
      values,
    );

    expect((result[0].partner_id as TestRecord).email).toBe("p10@test.com");
    expect((result[1].partner_id as TestRecord[])[0].email).toBe(
      "p20@test.com",
    );
    expect((result[1].partner_id as TestRecord[])[1].email).toBe(
      "p30@test.com",
    );
  });

  test("applyRelatedPrefetchResults handles missing related field", () => {
    const records: TestRecord[] = [{ id: 1, name: "No Partner" }];

    const values = new Map<string, Map<string | number, unknown>>();
    values.set("email", new Map([[10, "test@test.com"]]));

    const result = applyRelatedPrefetchResults(
      records,
      "partner_id",
      ["email"],
      values,
    );

    expect(result[0]).toEqual({ id: 1, name: "No Partner" });
  });

  test("createPrefetchPlan returns correct query count", () => {
    const mockRecordset = {
      toArray: () => [
        { id: 1, name: "A" },
        { id: 2, name: "B" },
      ],
    } as any;

    const config: PrefetchConfig = { fields: ["email", "phone"] };
    const result = createPrefetchPlan(mockRecordset, config);

    expect(result.queryCount).toBe(1);
    expect(result.prefetchedFields).toEqual(["email", "phone"]);
    expect(result.recordCount).toBe(2);
  });

  test("createPrefetchPlan returns 0 when all fields present", () => {
    const mockRecordset = {
      toArray: () => [
        { id: 1, name: "A", email: "a@test.com" },
        { id: 2, name: "B", email: "b@test.com" },
      ],
    } as any;

    const config: PrefetchConfig = { fields: ["email"] };
    const result = createPrefetchPlan(mockRecordset, config);

    expect(result.queryCount).toBe(0);
    expect(result.prefetchedFields).toEqual([]);
  });

  test("createRelatedPrefetchPlan extracts related records", () => {
    const mockRecordset = {
      toArray: () => [
        { id: 1, partner_id: { id: 10 } },
        { id: 2, partner_id: [{ id: 20 }, { id: 30 }] },
      ],
    } as any;

    const config: PrefetchConfig = { fields: ["email"] };
    const result = createRelatedPrefetchPlan(
      mockRecordset,
      "partner_id",
      config,
    );

    expect(result.queryCount).toBe(1);
    expect(result.recordCount).toBe(3);
  });
});
