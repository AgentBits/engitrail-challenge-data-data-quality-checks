// The check config and its validation. The types and ConfigError are done; build quoteIdent and
// validateChecks. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";

export type Severity = "warn" | "error";

type BaseCheck = {
  /** Unique within a suite; the report uses it. */
  id: string;
  table: string;
  severity: Severity;
};

/** Fails on every row where `column` is NULL. */
export type NotNullCheck = BaseCheck & { type: "not_null"; column: string };
/** Fails on every row whose non-NULL value appears more than once. NULLs are ignored. */
export type UniqueCheck = BaseCheck & { type: "unique"; column: string };
/** Fails on every row whose non-NULL value is not in `values`. NULLs are ignored. */
export type AcceptedValuesCheck = BaseCheck & {
  type: "accepted_values";
  column: string;
  values: (string | number)[];
};
/** Fails on every row whose non-NULL value is below `min` or above `max` (both inclusive). */
export type RangeCheck = BaseCheck & { type: "range"; column: string; min?: number; max?: number };
/** Fails on every row whose non-NULL value has no matching row in `references`. */
export type ForeignKeyCheck = BaseCheck & {
  type: "foreign_key";
  column: string;
  references: { table: string; column: string };
};
/** Fails when the newest `column` timestamp is more than `maxAgeHours` older than `now`. */
export type FreshnessCheck = BaseCheck & { type: "freshness"; column: string; maxAgeHours: number };

export type Check =
  NotNullCheck | UniqueCheck | AcceptedValuesCheck | RangeCheck | ForeignKeyCheck | FreshnessCheck;

export const CHECK_TYPES = [
  "not_null",
  "unique",
  "accepted_values",
  "range",
  "foreign_key",
  "freshness",
] as const;

/** Thrown by runChecks when the config has problems; nothing runs. */
export class ConfigError extends Error {
  readonly problems: string[];
  constructor(problems: string[]) {
    super(`the checks have ${problems.length} problem(s):\n${problems.join("\n")}`);
    this.name = "ConfigError";
    this.problems = problems;
  }
}

/** Wraps a name in double quotes for SQL, doubling any double quote inside it. */
export function quoteIdent(name: string): string {
  throw new Error("quoteIdent isn't built yet");
}

/**
 * Every problem with the config, in check order (an empty list means it's fine to run).
 * Table and column names are compared with the real schema: sqlite_schema for tables and
 * pragma_table_info(?) for columns, with the name passed as a parameter.
 */
export function validateChecks(db: DatabaseSync, checks: Check[]): string[] {
  throw new Error("validateChecks isn't built yet");
}
