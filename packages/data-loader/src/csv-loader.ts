export class CsvLoaderError extends Error {
  constructor(
    readonly code: string,
    message: string,
  ) {
    super(message);
    this.name = "CsvLoaderError";
  }
}

export interface CsvRow {
  readonly id: string;
  readonly fields: Record<string, string>;
}

/** RFC-4180-ish CSV parsing with header row; quoted fields supported. */
export function parseCsv(raw: string): CsvRow[] {
  const lines = splitLines(raw);
  if (raw === "" || lines.length === 0) {
    throw new CsvLoaderError("CSV_EMPTY", "CSV_EMPTY: csv content is empty");
  }
  const header = splitLine(lines[0]);
  if (!header.includes("id")) {
    throw new CsvLoaderError(
      "CSV_HEADER_INVALID",
      "CSV_HEADER_INVALID: header must contain an id column",
    );
  }
  const rows: CsvRow[] = [];
  for (let lineIndex = 1; lineIndex < lines.length; lineIndex += 1) {
    if (lines[lineIndex] === "") {
      continue;
    }
    const cells = splitLine(lines[lineIndex]);
    if (cells.length !== header.length) {
      throw new CsvLoaderError(
        "CSV_ROW_MALFORMED",
        `CSV_ROW_MALFORMED: row ${lineIndex + 1} has ${cells.length} cells, ` +
          `expected ${header.length}`,
      );
    }
    const fields: Record<string, string> = {};
    for (const [index, column] of header.entries()) {
      fields[column] = cells[index];
    }
    if (!fields.id) {
      throw new CsvLoaderError(
        "CSV_ID_MISSING",
        `CSV_ID_MISSING: row ${lineIndex + 1} has empty id`,
      );
    }
    rows.push({ id: fields.id, fields });
  }
  const seen = new Set<string>();
  for (const row of rows) {
    if (seen.has(row.id)) {
      throw new CsvLoaderError(
        "CSV_DUPLICATE_ID",
        `CSV_DUPLICATE_ID: duplicate external id: ${row.id}`,
      );
    }
    seen.add(row.id);
  }
  return rows;
}

function splitLines(raw: string): string[] {
  return raw.replaceAll("\r\n", "\n").replace(/\n$/, "").split("\n");
}

function splitLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;
  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (inQuotes && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (char === "," && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += char;
    }
  }
  cells.push(current);
  return cells;
}

export interface LoadResult {
  readonly inserted: string[];
  readonly updated: string[];
  readonly duplicates: number;
}

export class CsvRecordStore {
  private readonly rows = new Map<string, Record<string, string>>();

  load(csvRows: CsvRow[]): LoadResult {
    const inserted: string[] = [];
    const updated: string[] = [];
    for (const row of csvRows) {
      if (this.rows.has(row.id)) {
        updated.push(row.id);
      } else {
        inserted.push(row.id);
      }
      this.rows.set(row.id, { ...row.fields });
    }
    return { inserted, updated, duplicates: 0 };
  }

  get(id: string): Record<string, string> {
    const row = this.rows.get(id);
    if (!row) {
      throw new CsvLoaderError(
        "RECORD_NOT_FOUND",
        `RECORD_NOT_FOUND: no record with external id: ${id}`,
      );
    }
    return row;
  }

  get size(): number {
    return this.rows.size;
  }
}
