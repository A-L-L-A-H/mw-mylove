import { describe, expect, test, beforeEach } from "bun:test";
import { createMigrationExecutor } from "../src/migration-executor.ts";

describe("MigrationExecutor", () => {
  let executor: ReturnType<typeof createMigrationExecutor>;

  beforeEach(() => {
    executor = createMigrationExecutor();
  });

  describe("nullable column added before backfill", () => {
    test("adds nullable column before backfill", async () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.1.0/001-add-email",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:abc123",
        tables: [
          {
            tableName: "customers",
            addColumns: [
              {
                name: "email",
                type: "varchar(255)",
                nullable: true,
                defaultValue: "",
              },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.checksumVerified).toBe(true);
      expect(result.executedSteps).toContain("add_column:customers.email");
      expect(result.executedSteps).toContain("backfill:customers.email");
    });

    test("adds nullable column with custom default", async () => {
      const context = {
        moduleId: "inventory",
        migrationId: "inventory/2.0.0/001-add-status",
        fromVersion: "1.0.0",
        toVersion: "2.0.0",
        checksum: "sha256:def456",
        tables: [
          {
            tableName: "products",
            addColumns: [
              {
                name: "status",
                type: "varchar(50)",
                nullable: true,
                defaultValue: "active",
              },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.executedSteps).toContain("add_column:products.status");
      expect(result.executedSteps).toContain("backfill:products.status");
    });

    test("does not set not null for nullable columns", async () => {
      const context = {
        moduleId: "hr",
        migrationId: "hr/1.0.0/001-add-notes",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:ghi789",
        tables: [
          {
            tableName: "employees",
            addColumns: [{ name: "notes", type: "text", nullable: true }],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.executedSteps).not.toContain(
        "set_not_null:employees.notes",
      );
    });
  });

  describe("not null added after backfill validation", () => {
    test("sets not null after backfill for non-nullable columns", async () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.2.0/001-add-required-email",
        fromVersion: "1.1.0",
        toVersion: "1.2.0",
        checksum: "sha256:abc123",
        tables: [
          {
            tableName: "customers",
            addColumns: [
              {
                name: "email",
                type: "varchar(255)",
                nullable: false,
                defaultValue: "unknown@example.com",
              },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      const addIdx = result.executedSteps.indexOf("add_column:customers.email");
      const backfillIdx = result.executedSteps.indexOf(
        "backfill:customers.email",
      );
      const notNullIdx = result.executedSteps.indexOf(
        "set_not_null:customers.email",
      );

      expect(addIdx).toBeLessThan(backfillIdx);
      expect(backfillIdx).toBeLessThan(notNullIdx);
    });

    test("sets not null for alterColumns with nullable false", async () => {
      const context = {
        moduleId: "inventory",
        migrationId: "inventory/2.1.0/001-make-sku-required",
        fromVersion: "2.0.0",
        toVersion: "2.1.0",
        checksum: "sha256:def456",
        tables: [
          {
            tableName: "products",
            addColumns: [],
            alterColumns: [
              { name: "sku", nullable: false, type: "varchar(100)" },
            ],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.executedSteps).toContain("alter_not_null:products.sku");
    });

    test("handles multiple columns in correct order", async () => {
      const context = {
        moduleId: "finance",
        migrationId: "finance/1.0.0/001-add-required-fields",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:fin123",
        tables: [
          {
            tableName: "transactions",
            addColumns: [
              {
                name: "amount",
                type: "decimal(10,2)",
                nullable: false,
                defaultValue: "0.00",
              },
              {
                name: "currency",
                type: "char(3)",
                nullable: false,
                defaultValue: "USD",
              },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.executedSteps).toContain("add_column:transactions.amount");
      expect(result.executedSteps).toContain(
        "add_column:transactions.currency",
      );
      expect(result.executedSteps).toContain("backfill:transactions.amount");
      expect(result.executedSteps).toContain("backfill:transactions.currency");
      expect(result.executedSteps).toContain(
        "set_not_null:transactions.amount",
      );
      expect(result.executedSteps).toContain(
        "set_not_null:transactions.currency",
      );
    });
  });

  describe("verifyChecksum", () => {
    test("returns true for matching checksum", () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.0.0/001",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:abc123",
        tables: [],
      };

      expect(executor.verifyChecksum(context, "sha256:abc123")).toBe(true);
    });

    test("returns false for mismatched checksum", () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.0.0/001",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:abc123",
        tables: [],
      };

      expect(executor.verifyChecksum(context, "sha256:different")).toBe(false);
    });
  });

  describe("execute - failure cases", () => {
    test("fails when checksum verification fails", async () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.0.0/001",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:abc123",
        tables: [
          {
            tableName: "customers",
            addColumns: [
              { name: "email", type: "varchar(255)", nullable: true },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute({
        ...context,
        expectedChecksum: "sha256:wrong",
      });

      expect(result.success).toBe(false);
      expect(result.checksumVerified).toBe(false);
      expect(result.errors).toContain("Checksum verification failed");
    });

    test("returns no executed steps when checksum fails before any work", async () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.0.0/001",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:abc123",
        tables: [
          {
            tableName: "customers",
            addColumns: [
              { name: "email", type: "varchar(255)", nullable: true },
            ],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute({
        ...context,
        expectedChecksum: "sha256:wrong",
      });

      expect(result.executedSteps.length).toBe(0);
    });
  });

  describe("complete migration lifecycle", () => {
    test("executes full migration with nullable then not null pattern", async () => {
      const context = {
        moduleId: "sales",
        migrationId: "sales/1.3.0/001-complete",
        fromVersion: "1.2.0",
        toVersion: "1.3.0",
        checksum: "sha256:full123",
        tables: [
          {
            tableName: "orders",
            addColumns: [
              { name: "customer_id", type: "int", nullable: true },
              {
                name: "total",
                type: "decimal(10,2)",
                nullable: false,
                defaultValue: "0.00",
              },
            ],
            alterColumns: [{ name: "status", nullable: false }],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.checksumVerified).toBe(true);

      const addCustomerIdx = result.executedSteps.indexOf(
        "add_column:orders.customer_id",
      );
      const addTotalIdx = result.executedSteps.indexOf(
        "add_column:orders.total",
      );
      const backfillTotalIdx = result.executedSteps.indexOf(
        "backfill:orders.total",
      );
      const notNullTotalIdx = result.executedSteps.indexOf(
        "set_not_null:orders.total",
      );
      const alterStatusIdx = result.executedSteps.indexOf(
        "alter_not_null:orders.status",
      );

      expect(addCustomerIdx).toBeGreaterThanOrEqual(0);
      expect(addTotalIdx).toBeGreaterThanOrEqual(0);
      expect(backfillTotalIdx).toBeGreaterThan(addTotalIdx);
      expect(notNullTotalIdx).toBeGreaterThan(backfillTotalIdx);
      expect(alterStatusIdx).toBeGreaterThanOrEqual(0);
    });

    test("handles multiple tables", async () => {
      const context = {
        moduleId: "erp",
        migrationId: "erp/1.0.0/001-multi-table",
        fromVersion: "1.0.0",
        toVersion: "1.1.0",
        checksum: "sha256:multi",
        tables: [
          {
            tableName: "users",
            addColumns: [
              {
                name: "email",
                type: "varchar(255)",
                nullable: false,
                defaultValue: "",
              },
            ],
            alterColumns: [],
            dropColumns: [],
          },
          {
            tableName: "roles",
            addColumns: [{ name: "description", type: "text", nullable: true }],
            alterColumns: [],
            dropColumns: [],
          },
        ],
      };

      const result = await executor.execute(context);

      expect(result.success).toBe(true);
      expect(result.executedSteps).toContain("add_column:users.email");
      expect(result.executedSteps).toContain("backfill:users.email");
      expect(result.executedSteps).toContain("set_not_null:users.email");
      expect(result.executedSteps).toContain("add_column:roles.description");
    });
  });
});
