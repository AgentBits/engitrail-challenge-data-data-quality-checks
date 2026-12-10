// Runs a validated suite of checks and builds the report. Every rule is in the README.
import type { DatabaseSync } from "node:sqlite";
import type { Check, Severity } from "./checks.ts";

export type Key = string | number;

export type CheckResult = {
  id: string;
  type: Check["type"];
  severity: Severity;
  status: "pass" | "fail";
  /** How many rows fail the check (freshness: 0 when fresh, 1 when stale). */
  failingRows: number;
  /** Up to 3 keys of failing rows, smallest first (freshness: always empty). */
  sampleKeys: Key[];
};

export type Report = {
  /** false only when at least one error-severity check fails. */
  passed: boolean;
  /** How many error-severity checks failed. */
  errors: number;
  /** How many warn-severity checks failed. */
  warnings: number;
  /** One result per check, in config order. */
  results: CheckResult[];
};

export type RunOptions = {
  /** The moment freshness is measured against. Never read the real clock. */
  now: Date;
};

/**
 * Validates the checks (throwing ConfigError with every problem, before running anything), then
 * runs each one and returns the report.
 */
export function runChecks(db: DatabaseSync, checks: Check[], options: RunOptions): Report {
  // Hint: per row-level check, build one WHERE condition for a failing row, then run
  // SELECT COUNT(*) and SELECT <key> ... ORDER BY ... LIMIT 3 with it. Names go through
  // quoteIdent after validation; values (accepted values, min, max) go in as ? parameters.
  throw new Error("runChecks isn't built yet");
}
