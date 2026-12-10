// The warehouse and a small helper for your own checks. You don't need to change this file.
import { readFileSync } from "node:fs";
import { DatabaseSync } from "node:sqlite";

export type Row = Record<string, string | number | null>;

/** A fresh in-memory copy of the warehouse (data/warehouse.sql). Changes never touch the file. */
export function openWarehouse(): DatabaseSync {
  const db = new DatabaseSync(":memory:");
  db.exec(readFileSync(new URL("../data/warehouse.sql", import.meta.url), "utf8"));
  return db;
}

/** Runs one SQL statement with optional parameters and returns its rows as plain objects. */
export function all(db: DatabaseSync, sql: string, ...params: (string | number | null)[]): Row[] {
  return db
    .prepare(sql)
    .all(...params)
    .map((row) => ({ ...row }) as Row);
}
