import { expect, it } from "vitest";
import { ConfigError } from "../src/checks";
import { warehouseChecks } from "../src/suite";
import { all, openWarehouse } from "../src/warehouse";

it("loads the warehouse with its three tables", () => {
  const db = openWarehouse();
  expect(all(db, "SELECT COUNT(*) AS n FROM customers")).toEqual([{ n: 8 }]);
  expect(all(db, "SELECT COUNT(*) AS n FROM orders")).toEqual([{ n: 10 }]);
  expect(all(db, "SELECT COUNT(*) AS n FROM refunds")).toEqual([{ n: 3 }]);
});

it("gives every check in the team's suite its own id", () => {
  const ids = warehouseChecks.map((c) => c.id);
  expect(new Set(ids).size).toBe(ids.length);
});

it("ConfigError carries every problem", () => {
  const error = new ConfigError(["a: unknown table x", "b: duplicate id"]);
  expect(error).toBeInstanceOf(Error);
  expect(error.problems).toEqual(["a: unknown table x", "b: duplicate id"]);
});
