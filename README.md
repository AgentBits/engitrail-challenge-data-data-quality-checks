# EngiTrail data challenge: Data quality checks

A practice challenge from the [EngiTrail](https://engitrail.com) data track. Level: **Intermediate**.
Interview type: **coding**.

## The problem

The shop's data team finds bad data the hard way: a finance report double-counts a customer with
two accounts, a dashboard shows refunds for orders that don't exist, and last week nobody noticed
the orders table had stopped loading for two days. They want a small check runner that runs every
morning before the reports, says exactly what's wrong, and only stops the pipeline for problems that
matter.

Checks are written as config (`src/suite.ts` has the team's real suite), not as SQL. Because that
config is typed by people, a table or column name in it can be wrong, or even hostile. Build:

| Module              | What you build                                                                                                          |
| ------------------- | ----------------------------------------------------------------------------------------------------------------------- |
| `src/checks.ts`     | `quoteIdent(name)` and `validateChecks(db, checks)`: every problem with a config, checked against the real schema.      |
| `src/run-checks.ts` | `runChecks(db, checks, { now })`: validates, runs each check against the `node:sqlite` database and returns the report. |

The warehouse (`data/warehouse.sql`, opened by `openWarehouse()` in `src/warehouse.ts`) has
`customers`, `orders` and `refunds`. Timestamps are ISO 8601 UTC text like `2026-12-08T22:15:00Z`.

### The six checks

Every check has an `id`, a `table`, a `column` and a `severity` (`warn` or `error`). A row-level
check counts its **failing rows**:

| Type              | Extra fields                    | A row fails when                                                                                      |
| ----------------- | ------------------------------- | ----------------------------------------------------------------------------------------------------- |
| `not_null`        |                                 | the column is NULL.                                                                                   |
| `unique`          |                                 | its non-NULL value appears in more than one row. **Every** such row fails (`a, a, a` is 3 rows).      |
| `accepted_values` | `values` (strings or numbers)   | its non-NULL value is not one of `values` (SQLite's `=`, so `1` and `'1'` differ).                    |
| `range`           | `min` and/or `max` (numbers)    | its non-NULL value is below `min` or above `max`. Both bounds are inclusive; a missing bound is open. |
| `foreign_key`     | `references: { table, column }` | its non-NULL value has no row in `references.table` with that value in `references.column`.           |

**NULLs** follow the SQL convention: `unique`, `accepted_values`, `range` and `foreign_key` ignore
NULL values (a missing value is `not_null`'s job, so it's never reported twice). Two NULLs are not
duplicates.

**`freshness`** (extra field `maxAgeHours`) is table-level. Take the newest (`MAX`) value of the
column. The table is fresh when `now - newest <= maxAgeHours` hours (exactly on the limit is still
fresh, and a timestamp in the future is fresh). It's stale when it's older, when the table has no
non-NULL value, or when the newest value isn't a readable timestamp. `now` comes from the caller:
never read the real clock.

### The report

`runChecks` returns `{ passed, errors, warnings, results }`:

- `results` has one entry per check, **in config order**: `{ id, type, severity, status, failingRows, sampleKeys }`.
- `status` is `"fail"` when `failingRows > 0`, else `"pass"`.
- `sampleKeys` holds the keys of up to **3** failing rows, smallest first (SQL `ORDER BY`). The key
  is the table's one-column primary key; a table without one uses `rowid`. A passing check has `[]`.
- `freshness` has `failingRows` 1 when stale and 0 when fresh, and `sampleKeys` is always `[]`.
- `errors` and `warnings` count the failed checks of each severity.
- `passed` is `false` **only** when an `error` check fails. Failed `warn` checks are reported but
  never fail the run.

### Validating the config

`validateChecks(db, checks)` returns every problem as a list of strings (empty means fine). It goes
through the checks in order and, for each one, reports in this order, with exactly this wording:

| Problem                                                    | Message                                          |
| ---------------------------------------------------------- | ------------------------------------------------ |
| The id was already used by an earlier check                | `<id>: duplicate id`                             |
| `type` isn't one of the six (skip the rest of this check)  | `<id>: unknown type <type>`                      |
| `severity` isn't `warn` or `error`                         | `<id>: severity must be warn or error`           |
| `table` doesn't exist                                      | `<id>: unknown table <table>`                    |
| `table` exists but `column` isn't in it                    | `<id>: unknown column <table>.<column>`          |
| `foreign_key`: the referenced table / column doesn't exist | the same two messages, with the referenced names |
| `accepted_values` with no values                           | `<id>: accepted_values needs at least one value` |
| `range` with neither `min` nor `max`                       | `<id>: range needs min or max`                   |
| `range` with `min` greater than `max`                      | `<id>: min is greater than max`                  |
| `freshness` whose `maxAgeHours` isn't a number above 0     | `<id>: maxAgeHours must be a positive number`    |

Names must match the schema **exactly** (same case). Tables come from `sqlite_schema` (user
tables only), columns from `pragma_table_info(?)` with the table name passed as a parameter.

`runChecks` calls `validateChecks` first. If there's any problem, it throws a `ConfigError` (in
`src/checks.ts`) whose `problems` is that list, and runs nothing.

## Constraints

- Work in `src/checks.ts` and `src/run-checks.ts`. Don't change `src/warehouse.ts`, `src/suite.ts`,
  the data, or the exported names and types.
- Never put text from the config into SQL before it's validated against the schema. After that,
  table and column names go in through `quoteIdent` (they may contain spaces or be SQL keywords);
  values such as accepted values, `min` and `max` go in as `?` parameters.
- Use the built-in `node:sqlite` and plain TypeScript: no extra packages.
- No real clock: freshness uses only the `now` you're given.
- Don't write answers in for particular rows: EngiTrail runs the checks on other tables and data.

## Done means

- All six check types count the right failing rows, ignore NULLs as stated, and give up to three
  sample keys, smallest first.
- Freshness uses the injected `now`, with the limit itself counting as fresh.
- The report lists every check in config order, and only failed `error` checks fail the run.
- Bad config is caught before anything runs, with every problem in the stated order and wording,
  and no config text reaches SQL unvalidated.
- The starter tests and the template's own tests pass, and `npm run typecheck` is clean.

## Getting started

New to this? You need [Node.js](https://nodejs.org) 22.18 or newer. Then:

```sh
npm ci
npm test            # the starter tests fail until you build the runner
npm run typecheck
```

1. On GitHub, click **Use this template** to make your own copy of this repository.
2. In EngiTrail, open the challenge and connect your copy.
3. Plan your approach on the challenge's Plan board, then build it on the branch EngiTrail
   creates and open a pull request.

When you submit, EngiTrail runs these tests plus extra checks of the same rules on the commit you
submit. Their code isn't shown, so build to the rules above rather than to the tests.
