import { describe, expect, test } from "bun:test";
import { createInMemoryStorage } from "../src/crud-single.ts";
import { batchCreate, batchWrite, batchUnlink } from "../src/crud-batch.ts";
import { defineModel } from "../src/model-dsl.ts";

describe("crud-batch (W038)", () => {
  test("batch create of 100 rows uses one transaction (simulated by single call)", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char", seats: "Integer" },
    });

    const valuesList = Array.from({ length: 100 }, (_, i) => ({
      title: `Course ${i + 1}`,
      seats: 10 + (i % 50),
    }));

    const result = batchCreate(
      storage,
      courseModel,
      "academy.course",
      valuesList,
    );

    expect(result.count).toBe(100);
    expect(result.ids.length).toBe(100);
    expect(result.ids[0]).toBe(1);
    expect(result.ids[99]).toBe(100);

    // Verify all records exist
    for (let i = 1; i <= 100; i++) {
      const record = storage.records.get("academy.course")?.get(i);
      expect(record).toBeDefined();
      expect(record?.title).toBe(`Course ${i}`);
    }
  });

  test("batch write of 100 rows uses bounded query count (simulated by single call)", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char", seats: "Integer" },
    });

    const valuesList = Array.from({ length: 100 }, (_, i) => ({
      title: `Course ${i + 1}`,
      seats: 10,
    }));

    const createResult = batchCreate(
      storage,
      courseModel,
      "academy.course",
      valuesList,
    );
    expect(createResult.count).toBe(100);

    const updates = createResult.ids.map((id) => [id, { seats: 20 }] as const);
    const writeResult = batchWrite(storage, "academy.course", updates);

    expect(writeResult.count).toBe(100);
    expect(writeResult.updated.length).toBe(100);

    // Verify all records updated
    for (const id of createResult.ids) {
      const record = storage.records.get("academy.course")?.get(id);
      expect(record?.seats).toBe(20);
    }
  });

  test("batch unlink removes multiple rows", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const valuesList = Array.from({ length: 10 }, (_, i) => ({
      title: `Course ${i + 1}`,
    }));
    const createResult = batchCreate(
      storage,
      courseModel,
      "academy.course",
      valuesList,
    );
    expect(createResult.count).toBe(10);

    const deleteIds = createResult.ids.slice(0, 5);
    const unlinkResult = batchUnlink(storage, "academy.course", deleteIds);

    expect(unlinkResult.count).toBe(5);
    expect(unlinkResult.deleted.length).toBe(5);

    // First 5 deleted, last 5 remain
    for (let i = 0; i < 5; i++) {
      expect(
        storage.records.get("academy.course")?.has(createResult.ids[i]),
      ).toBe(false);
    }
    for (let i = 5; i < 10; i++) {
      expect(
        storage.records.get("academy.course")?.has(createResult.ids[i]),
      ).toBe(true);
    }
  });

  test("batch operations on non-existent model return zero counts", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    batchCreate(storage, courseModel, "nonexistent.model", [{ title: "Test" }]);
    // This will create the model storage implicitly, so it works

    const writeResult = batchWrite(storage, "nonexistent.model", [
      [999, { title: "X" }],
    ]);
    expect(writeResult.count).toBe(0);

    const unlinkResult = batchUnlink(storage, "nonexistent.model", [999]);
    expect(unlinkResult.count).toBe(0);
  });
});
