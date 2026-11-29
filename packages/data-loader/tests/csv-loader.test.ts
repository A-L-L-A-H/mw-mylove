import { describe, expect, test } from "bun:test";
import { CsvRecordStore, parseCsv } from "../src/csv-loader.ts";

const CSV = [
  "id,name,price",
  "product_a,Widget,10.00",
  'product_b,"Gadget, Pro",12.50',
].join("\n");

describe("parseCsv", () => {
  test("parses rows keyed by external id", () => {
    const rows = parseCsv(CSV);
    expect(rows.map((r) => r.id)).toEqual(["product_a", "product_b"]);
    expect(rows[1].fields.name).toBe("Gadget, Pro");
  });

  test("rejects empty csv", () => {
    expect(() => parseCsv("")).toThrow("CSV_EMPTY");
  });

  test("rejects header without id column", () => {
    expect(() => parseCsv("name,price\nWidget,10")).toThrow(
      "CSV_HEADER_INVALID",
    );
  });

  test("rejects malformed row length", () => {
    expect(() => parseCsv("id,name\nproduct_a,Widget,10")).toThrow(
      "CSV_ROW_MALFORMED",
    );
  });

  test("rejects empty id cell", () => {
    expect(() => parseCsv("id,name\n,Widget")).toThrow("CSV_ID_MISSING");
  });

  test("rejects duplicate external id", () => {
    expect(() => parseCsv("id,name\nproduct_a,A\nproduct_a,B")).toThrow(
      "CSV_DUPLICATE_ID",
    );
  });

  test("handles CRLF line endings", () => {
    const rows = parseCsv("id,name\r\nproduct_a,Widget\r\n");
    expect(rows).toHaveLength(1);
  });
});

describe("CsvRecordStore", () => {
  test("inserts rows by external id", () => {
    const store = new CsvRecordStore();
    const result = store.load(parseCsv(CSV));
    expect(result.inserted).toEqual(["product_a", "product_b"]);
    expect(result.duplicates).toBe(0);
    expect(store.get("product_a").name).toBe("Widget");
  });

  test("replay produces duplicate count zero", () => {
    const store = new CsvRecordStore();
    const rows = parseCsv(CSV);
    store.load(rows);
    const replay = store.load(rows);
    expect(replay.inserted).toEqual([]);
    expect(replay.updated).toEqual(["product_a", "product_b"]);
    expect(replay.duplicates).toBe(0);
    expect(store.size).toBe(2);
  });

  test("unknown record throws", () => {
    const store = new CsvRecordStore();
    expect(() => store.get("ghost")).toThrow("RECORD_NOT_FOUND");
  });
});
