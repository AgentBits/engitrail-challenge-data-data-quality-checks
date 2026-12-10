// The checks the data team wants on the warehouse every morning. You don't need to change this
// file; it's ordinary config, so a typo in a table or column name here must be caught, not run.
import type { Check } from "./checks.ts";

export const warehouseChecks: Check[] = [
  {
    id: "customers_email_not_null",
    type: "not_null",
    table: "customers",
    column: "email",
    severity: "error",
  },
  {
    id: "customers_email_unique",
    type: "unique",
    table: "customers",
    column: "email",
    severity: "error",
  },
  {
    id: "customers_country_values",
    type: "accepted_values",
    table: "customers",
    column: "country",
    values: ["GB", "IE"],
    severity: "warn",
  },
  {
    id: "orders_customer_fk",
    type: "foreign_key",
    table: "orders",
    column: "customer_id",
    references: { table: "customers", column: "customer_id" },
    severity: "error",
  },
  {
    id: "orders_customer_not_null",
    type: "not_null",
    table: "orders",
    column: "customer_id",
    severity: "warn",
  },
  {
    id: "orders_status_values",
    type: "accepted_values",
    table: "orders",
    column: "status",
    values: ["placed", "paid", "shipped", "cancelled"],
    severity: "error",
  },
  {
    id: "orders_amount_range",
    type: "range",
    table: "orders",
    column: "amount_cents",
    min: 0,
    max: 1000000,
    severity: "error",
  },
  {
    id: "orders_fresh",
    type: "freshness",
    table: "orders",
    column: "created_at",
    maxAgeHours: 24,
    severity: "error",
  },
  {
    id: "refunds_order_fk",
    type: "foreign_key",
    table: "refunds",
    column: "order_id",
    references: { table: "orders", column: "order_id" },
    severity: "warn",
  },
];
