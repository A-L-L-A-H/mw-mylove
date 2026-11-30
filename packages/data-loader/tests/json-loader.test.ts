import { describe, expect, test } from "bun:test";
import { JsonRecordStore } from "../src/json-loader.ts";

const SCHEMA = { fields: ["name", "qty", "parent_ref"] };

const ORDER_JSON = JSON.stringify({
  id: "order_1",
  model: "sale.order",
  fields: { name: "SO-001", qty: 3 },
  children: [
    {
      id: "line_1",
      model: "sale.order.line",
      fields: { name: "Widget", qty: 3 },
    },
    {
      id: "line_2",
      model: "sale.order.line",
      fields: { name: "Gadget", qty: 1 },
    },
  ],
});

describe("JsonRecordStore", () => {
  test("structured record creates linked rows", () => {
    const store = new JsonRecordStore();
    const rows = store.load(ORDER_JSON, SCHEMA, "/data/order.json");
    expect(rows.map((r) => r.externalId)).toEqual([
      "order_1",
      "line_1",
      "line_2",
    ]);
    expect(rows[1].parentExternalId).toBe("order_1");
    expect(rows[2].parentExternalId).toBe("order_1");
    expect(store.get("line_1").model).toBe("sale.order.line");
  });

  test("invalid field name fails load", () => {
    const store = new JsonRecordStore();
    const bad = JSON.stringify({ id: "r1", model: "m", fields: { "1bad": 1 } });
    expect(() => store.load(bad, SCHEMA, "/data/bad.json")).toThrow(
      "FIELD_NAME_INVALID",
    );
  });

  test("field outside schema fails load", () => {
    const store = new JsonRecordStore();
    const bad = JSON.stringify({
      id: "r1",
      model: "m",
      fields: { unknown_field: 1 },
    });
    expect(() => store.load(bad, SCHEMA, "/data/bad.json")).toThrow(
      "FIELD_NOT_IN_SCHEMA",
    );
  });

  test("nested child field validation applies", () => {
    const store = new JsonRecordStore();
    const bad = JSON.stringify({
      id: "o",
      model: "m",
      fields: {},
      children: [{ id: "c", model: "m", fields: { "bad name": 1 } }],
    });
    expect(() => store.load(bad, SCHEMA, "/data/bad.json")).toThrow(
      "FIELD_NAME_INVALID",
    );
  });

  test("rejects invalid JSON", () => {
    const store = new JsonRecordStore();
    expect(() => store.load("{oops", SCHEMA, "/data/bad.json")).toThrow(
      "JSON_INVALID",
    );
  });

  test("rejects record without id", () => {
    const store = new JsonRecordStore();
    const bad = JSON.stringify({ model: "m", fields: {} });
    expect(() => store.load(bad, SCHEMA, "/data/bad.json")).toThrow(
      "RECORD_ID_REQUIRED",
    );
  });

  test("rejects record without model", () => {
    const store = new JsonRecordStore();
    const bad = JSON.stringify({ id: "r", fields: {} });
    expect(() => store.load(bad, SCHEMA, "/data/bad.json")).toThrow(
      "RECORD_MODEL_REQUIRED",
    );
  });

  test("unknown record throws", () => {
    const store = new JsonRecordStore();
    expect(() => store.get("ghost")).toThrow("RECORD_NOT_FOUND");
  });
});
