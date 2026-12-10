import { expect, it } from "vitest";
import { validateChecks } from "../../../src/checks";
import type { Check } from "../../../src/checks";
import { runChecks } from "../../../src/run-checks";
import { warehouseChecks } from "../../../src/suite";
import { openWarehouse } from "../../../src/warehouse";

const now = new Date("2026-12-09T12:00:00Z");

it("runChecks reports every check of the team's suite, in order", () => {
  const report = runChecks(openWarehouse(), warehouseChecks, { now });
  const r = (
    id: string,
    type: Check["type"],
    severity: string,
    failingRows: number,
    sampleKeys: (string | number)[],
  ) => ({
    id,
    type,
    severity,
    status: failingRows > 0 ? "fail" : "pass",
    failingRows,
    sampleKeys,
  });
  expect(report).toEqual({
    passed: false,
    errors: 5,
    warnings: 3,
    results: [
      r("customers_email_not_null", "not_null", "error", 2, [3, 8]),
      r("customers_email_unique", "unique", "error", 2, [1, 5]),
      r("customers_country_values", "accepted_values", "warn", 1, [4]),
      r("orders_customer_fk", "foreign_key", "error", 1, [103]),
      r("orders_customer_not_null", "not_null", "warn", 1, [104]),
      r("orders_status_values", "accepted_values", "error", 1, [105]),
      r("orders_amount_range", "range", "error", 2, [106, 108]),
      r("orders_fresh", "freshness", "error", 0, []),
      r("refunds_order_fk", "foreign_key", "warn", 1, ["R-002"]),
    ],
  });
});

it("a run where only warn checks fail still passes", () => {
  const warnOnly = warehouseChecks.filter((c) => c.severity === "warn");
  const report = runChecks(openWarehouse(), warnOnly, { now });
  expect(report.passed).toBe(true);
  expect(report.errors).toBe(0);
  expect(report.warnings).toBe(3);
});

it("validateChecks catches a typo in a table or column name", () => {
  const checks: Check[] = [
    { id: "a", type: "not_null", table: "customer", column: "email", severity: "error" },
    { id: "b", type: "unique", table: "customers", column: "e_mail", severity: "warn" },
  ];
  expect(validateChecks(openWarehouse(), checks)).toEqual([
    "a: unknown table customer",
    "b: unknown column customers.e_mail",
  ]);
});
