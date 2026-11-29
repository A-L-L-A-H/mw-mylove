import { describe, expect, test } from "bun:test";
import { createInMemoryStorage, createRecord } from "../src/crud-single.ts";
import { defineModel } from "../src/model-dsl.ts";
import {
  createRecordset,
  withUser,
  sudo,
  filtered,
  sorted,
  limited,
  first,
  ensureOne,
  getScalar,
  mapped,
  exists,
  count,
} from "../src/recordset.ts";

describe("recordset (W043)", () => {
  test("recordset preserves environment and ordering", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = {
      user: 1,
      company: 1,
      context: { lang: "en_US" },
      sudo: false,
    };

    const r1 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 10,
    });
    const r2 = createRecord(storage, model, "test.model", {
      name: "B",
      value: 20,
    });
    const r3 = createRecord(storage, model, "test.model", {
      name: "C",
      value: 30,
    });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
      r3.id,
    ]);

    expect(rs.env.user).toBe(1);
    expect(rs.env.company).toBe(1);
    expect(rs.env.context.lang).toBe("en_US");
    expect(rs.env.sudo).toBe(false);
    expect(rs.ordering).toEqual([r1.id, r2.id, r3.id]);
  });

  test("withUser returns new environment", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, [1, 2]);

    const rs2 = withUser(rs, 2);

    expect(rs2.env.user).toBe(2);
    expect(rs.env.user).toBe(1); // Original unchanged
    expect(rs2.ids).toEqual(rs.ids);
  });

  test("sudo equivalent requires capability and audit reason", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, [1]);

    // Valid audit reason
    const rsSudo = sudo(rs, "admin action");
    expect(rsSudo.env.sudo).toBe(true);
    expect(rsSudo.env.auditReason).toBe("admin action");

    // Empty audit reason throws
    expect(() => sudo(rs, "")).toThrow("sudo requires audit reason");
    expect(() => sudo(rs, "   ")).toThrow("sudo requires audit reason");
  });

  test("filtered applies domain", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 10,
    });
    const r2 = createRecord(storage, model, "test.model", {
      name: "B",
      value: 20,
    });
    const r3 = createRecord(storage, model, "test.model", {
      name: "C",
      value: 5,
    });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
      r3.id,
    ]);
    const filteredRs = filtered(rs, {
      field: "value",
      operator: ">",
      value: 10,
    });

    expect(filteredRs.ids).toEqual([r2.id]);
    expect(filteredRs.env).toEqual(rs.env);
  });

  test("sorted reorders records", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", {
      name: "C",
      value: 30,
    });
    const r2 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 10,
    });
    const r3 = createRecord(storage, model, "test.model", {
      name: "B",
      value: 20,
    });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
      r3.id,
    ]);
    const sortedRs = sorted(rs, "value ASC");

    expect(sortedRs.ordering).toEqual([r2.id, r3.id, r1.id]);
  });

  test("sorted descending", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 10,
    });
    const r2 = createRecord(storage, model, "test.model", {
      name: "B",
      value: 20,
    });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);
    const sortedRs = sorted(rs, "value DESC");

    expect(sortedRs.ordering).toEqual([r2.id, r1.id]);
  });

  test("limited applies limit and offset", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const r2 = createRecord(storage, model, "test.model", { name: "B" });
    const r3 = createRecord(storage, model, "test.model", { name: "C" });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
      r3.id,
    ]);
    const limitedRs = limited(rs, 2, 1);

    expect(limitedRs.limit).toBe(2);
    expect(limitedRs.offset).toBe(1);
    expect(limitedRs.ids).toEqual([r1.id, r2.id, r3.id]); // IDs unchanged, limit/offset for query
  });

  test("limited with invalid limit throws", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, [1]);

    expect(() => limited(rs, -1)).toThrow("Limit must be non-negative integer");
    expect(() => limited(rs, 1.5)).toThrow(
      "Limit must be non-negative integer",
    );
  });

  test("limited with invalid offset throws", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, [1]);

    expect(() => limited(rs, 10, -1)).toThrow(
      "Offset must be non-negative integer",
    );
  });

  test("first returns first record or undefined", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });

    const rs = createRecordset(storage, model, "test.model", env, [r1.id]);
    expect(first(rs)?.name).toBe("A");

    const emptyRs = createRecordset(storage, model, "test.model", env, []);
    expect(first(emptyRs)).toBeUndefined();
  });

  test("ensureOne returns single record", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });

    const rs = createRecordset(storage, model, "test.model", env, [r1.id]);
    const record = ensureOne(rs);
    expect(record.name).toBe("A");
  });

  test("ensureOne throws on zero records", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, []);

    expect(() => ensureOne(rs)).toThrow("Expected exactly one record, got 0");
  });

  test("ensureOne throws on multiple records", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const r2 = createRecord(storage, model, "test.model", { name: "B" });
    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);

    expect(() => ensureOne(rs)).toThrow("Expected exactly one record, got 2");
  });

  test("getScalar returns field value from singleton", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 42,
    });

    const rs = createRecordset(storage, model, "test.model", env, [r1.id]);
    expect(getScalar(rs, "name")).toBe("A");
    expect(getScalar(rs, "value")).toBe(42);
  });

  test("getScalar throws on non-singleton", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const r2 = createRecord(storage, model, "test.model", { name: "B" });
    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);

    expect(() => getScalar(rs, "name")).toThrow(
      "Expected exactly one record, got 2",
    );
  });

  test("mapped applies function to each record", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({
      name: "test.model",
      fields: { name: "Char", value: "Integer" },
    });

    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", {
      name: "A",
      value: 10,
    });
    const r2 = createRecord(storage, model, "test.model", {
      name: "B",
      value: 20,
    });

    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);
    const names = mapped(rs, (r) => r.name);
    const doubled = mapped(rs, (r) => r.value * 2);

    expect(names).toEqual(["A", "B"]);
    expect(doubled).toEqual([20, 40]);
  });

  test("exists returns true for non-empty recordset", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const rs = createRecordset(storage, model, "test.model", env, [r1.id]);

    expect(exists(rs)).toBe(true);
  });

  test("exists returns false for empty recordset", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const rs = createRecordset(storage, model, "test.model", env, []);

    expect(exists(rs)).toBe(false);
  });

  test("count returns number of records", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const r2 = createRecord(storage, model, "test.model", { name: "B" });
    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);

    expect(count(rs)).toBe(2);
  });

  test("singleton scalar access on two rows throws", () => {
    const storage = createInMemoryStorage();
    const model = defineModel({ name: "test.model", fields: { name: "Char" } });
    const env = { user: 1, company: 1, context: {}, sudo: false };
    const r1 = createRecord(storage, model, "test.model", { name: "A" });
    const r2 = createRecord(storage, model, "test.model", { name: "B" });
    const rs = createRecordset(storage, model, "test.model", env, [
      r1.id,
      r2.id,
    ]);

    expect(() => getScalar(rs, "name")).toThrow(
      "Expected exactly one record, got 2",
    );
  });
});
