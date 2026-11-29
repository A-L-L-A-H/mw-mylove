import { describe, expect, test } from "bun:test";
import {
  buildUniqueConstraintName,
  buildCheckConstraintName,
  buildForeignKeyConstraintName,
  createConstraintViolation,
  isConstraintViolation,
  parseConstraintError,
  type ConstraintViolation,
} from "../src/constraints.ts";

describe("constraints (W046)", () => {
  test("unique constraint maps to SQL constraint name", () => {
    const name = buildUniqueConstraintName("res_partner", ["email", "company_id"]);

    expect(name).toBe("uniq_res_partner_email_company_id");
  });

  test("unique constraint name with single column", () => {
    const name = buildUniqueConstraintName("product_product", ["default_code"]);

    expect(name).toBe("uniq_product_product_default_code");
  });

  test("check constraint maps to SQL constraint name", () => {
    const name = buildCheckConstraintName("account_move", "positive_amount");

    expect(name).toBe("check_account_move_positive_amount");
  });

  test("foreign key constraint maps to SQL constraint name", () => {
    const name = buildForeignKeyConstraintName(
      "sale_order",
      ["partner_id"],
      "res_partner"
    );

    expect(name).toBe("fk_sale_order_partner_id_res_partner");
  });

  test("foreign key constraint with multiple columns", () => {
    const name = buildForeignKeyConstraintName(
      "stock_move",
      ["product_id", "location_id"],
      "stock_location"
    );

    expect(name).toBe("fk_stock_move_product_id_location_id_stock_location");
  });

  test("constraint violation returns typed error", () => {
    const violation = createConstraintViolation(
      "uniq_res_partner_email",
      "res_partner",
      ["email"],
      "Key (email)=(test@example.com) already exists"
    );

    expect(violation).toBeInstanceOf(Error);
    expect(violation.name).toBe("ConstraintViolation");
    expect(violation.code).toBe("CONSTRAINT_VIOLATION");
    expect(violation.constraintName).toBe("uniq_res_partner_email");
    expect(violation.table).toBe("res_partner");
    expect(violation.columns).toEqual(["email"]);
    expect(violation.detail).toBe(
      "Key (email)=(test@example.com) already exists"
    );
  });

  test("isConstraintViolation identifies typed errors", () => {
    const violation = createConstraintViolation(
      "uniq_test",
      "test",
      ["col"]
    );
    const regularError = new Error("regular error");

    expect(isConstraintViolation(violation)).toBe(true);
    expect(isConstraintViolation(regularError)).toBe(false);
    expect(isConstraintViolation(null)).toBe(false);
    expect(isConstraintViolation(undefined)).toBe(false);
    expect(isConstraintViolation({})).toBe(false);
  });

  test("parseConstraintError extracts constraint info from DB error", () => {
    const dbError = {
      message: 'duplicate key value violates unique constraint "uniq_res_partner_email"',
      constraint: "uniq_res_partner_email",
      table: "res_partner",
      detail: "Key (email)=(test@example.com) already exists",
    };

    const violation = parseConstraintError(dbError);

    expect(violation).not.toBeNull();
    expect(violation!.constraintName).toBe("uniq_res_partner_email");
    expect(violation!.table).toBe("res_partner");
    expect(violation!.detail).toBe("Key (email)=(test@example.com) already exists");
  });

  test("parseConstraintError returns null for error without constraint", () => {
    const dbError = {
      message: "some other error",
    };

    const violation = parseConstraintError(dbError);

    expect(violation).toBeNull();
  });

  test("parseConstraintError handles missing table", () => {
    const dbError = {
      message: "constraint violation",
      constraint: "some_constraint",
      detail: "detail info",
    };

    const violation = parseConstraintError(dbError);

    expect(violation).not.toBeNull();
    expect(violation!.table).toBe("unknown");
  });
});