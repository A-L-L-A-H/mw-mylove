import { describe, expect, test } from "bun:test";
import {
  createInMemoryStorage,
  createRecord,
  unlinkRecord,
  readRecord,
  writeRecord,
  unlinkRecords,
} from "../src/crud-single.ts";
import { defineModel, fields } from "../src/model-dsl.ts";

describe("crud-single (W037)", () => {
  test("create returns record with id", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: {
        title: fields.char({ required: true }),
        seats: fields.integer({ default: 10 }),
      },
    });

    const created = createRecord(storage, courseModel, "academy.course", {
      title: "Math 101",
      seats: 20,
    });

    expect(created.id).toBeDefined();
    expect(typeof created.id).toBe("number");
    expect(created.title).toBe("Math 101");
    expect(created.seats).toBe(20);

    const read = readRecord(storage, "academy.course", created.id);
    expect(read).toEqual(created);
  });

  test("create multiple records gets sequential ids", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const c1 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 1",
    });
    const c2 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 2",
    });
    const c3 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 3",
    });

    expect(c1.id).toBe(1);
    expect(c2.id).toBe(2);
    expect(c3.id).toBe(3);
  });

  test("unlink removes row and returns count 1", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const created = createRecord(storage, courseModel, "academy.course", {
      title: "To Delete",
    });
    expect(readRecord(storage, "academy.course", created.id)).toBeDefined();

    const result = unlinkRecord(storage, "academy.course", created.id);
    expect(result.count).toBe(1);
    expect(readRecord(storage, "academy.course", created.id)).toBeUndefined();
  });

  test("unlink non-existent returns count 0", () => {
    const storage = createInMemoryStorage();
    const result = unlinkRecord(storage, "academy.course", 999);
    expect(result.count).toBe(0);
  });

  test("write updates existing record", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char", seats: "Integer" },
    });

    const created = createRecord(storage, courseModel, "academy.course", {
      title: "Original",
      seats: 10,
    });
    const updated = writeRecord(storage, "academy.course", created.id, {
      title: "Updated",
      seats: 20,
    });

    expect(updated).toBeDefined();
    expect(updated?.title).toBe("Updated");
    expect(updated?.seats).toBe(20);
    expect(updated?.id).toBe(created.id);

    const read = readRecord(storage, "academy.course", created.id);
    expect(read?.title).toBe("Updated");
  });

  test("write non-existent returns undefined", () => {
    const storage = createInMemoryStorage();
    defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const result = writeRecord(storage, "academy.course", 999, {
      title: "New",
    });
    expect(result).toBeUndefined();
  });

  test("unlinkRecords handles multiple ids", () => {
    const storage = createInMemoryStorage();
    const courseModel = defineModel({
      name: "academy.course",
      fields: { title: "Char" },
    });

    const c1 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 1",
    });
    const c2 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 2",
    });
    const c3 = createRecord(storage, courseModel, "academy.course", {
      title: "Course 3",
    });

    const result = unlinkRecords(storage, "academy.course", [c1.id, c3.id]);
    expect(result.count).toBe(2);
    expect(readRecord(storage, "academy.course", c1.id)).toBeUndefined();
    expect(readRecord(storage, "academy.course", c2.id)).toBeDefined();
    expect(readRecord(storage, "academy.course", c3.id)).toBeUndefined();
  });
});
