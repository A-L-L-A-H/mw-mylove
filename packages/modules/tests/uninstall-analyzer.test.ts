import { describe, expect, test, beforeEach } from "bun:test";
import { createUninstallAnalyzer } from "../src/uninstall-analyzer.ts";

describe("UninstallAnalyzer", () => {
  let analyzer: ReturnType<typeof createUninstallAnalyzer>;

  beforeEach(() => {
    analyzer = createUninstallAnalyzer();
  });

  test("reports dependent closure", () => {
    const report = analyzer.analyze({
      moduleId: "sales",
      dependentModuleIds: ["sales-report", "sales-portal"],
      tables: [{ name: "sales_orders", rowCount: 100 }],
      sharedTables: [],
      policy: "drop",
    });

    expect(report.dependentClosure).toEqual(["sales-portal", "sales-report"]);
    expect(report.blocked).toBe(true);
  });

  test("reports row counts in impact report", () => {
    const report = analyzer.analyze({
      moduleId: "inventory",
      dependentModuleIds: [],
      tables: [
        { name: "products", rowCount: 50 },
        { name: "stock_moves", rowCount: 250 },
      ],
      sharedTables: [],
      policy: "drop",
    });

    expect(report.totalRowsAffected).toBe(300);
    expect(report.tables).toHaveLength(2);
  });

  test("flags shared table as preserve", () => {
    const report = analyzer.analyze({
      moduleId: "hr",
      dependentModuleIds: [],
      tables: [{ name: "employees", rowCount: 80 }],
      sharedTables: [{ name: "employees", sharedWithModuleIds: ["payroll"] }],
      policy: "drop",
    });

    const employees = report.tables.find((t) => t.name === "employees");
    expect(employees?.policy).toBe("preserve");
    expect(report.totalRowsAffected).toBe(0);
  });

  test("applies drop policy to non-shared tables", () => {
    const report = analyzer.analyze({
      moduleId: "crm",
      dependentModuleIds: [],
      tables: [
        { name: "leads", rowCount: 10 },
        { name: "contacts", rowCount: 40 },
      ],
      sharedTables: [{ name: "contacts", sharedWithModuleIds: ["email"] }],
      policy: "drop",
    });

    const leads = report.tables.find((t) => t.name === "leads");
    const contacts = report.tables.find((t) => t.name === "contacts");
    expect(leads?.policy).toBe("drop");
    expect(contacts?.policy).toBe("preserve");
    expect(report.totalRowsAffected).toBe(10);
  });

  test("not blocked without dependents", () => {
    const report = analyzer.analyze({
      moduleId: "solo",
      dependentModuleIds: [],
      tables: [],
      sharedTables: [],
      policy: "preserve",
    });

    expect(report.blocked).toBe(false);
    expect(report.dependentClosure).toEqual([]);
  });
});
