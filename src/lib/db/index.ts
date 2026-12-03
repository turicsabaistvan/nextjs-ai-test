import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type SQLOutputValue } from "node:sqlite";

export interface Item {
  id: number;
  name: string;
  createdAt: string;
}

const DEFAULT_DATABASE_PATH = "data/app.db";

let sharedDatabase: DatabaseSync | undefined;

/**
 * Create the sample schema. Safe to call repeatedly.
 */
export function initializeDatabase(database: DatabaseSync): DatabaseSync {
  database.exec(`
    CREATE TABLE IF NOT EXISTS items (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      created_at TEXT NOT NULL DEFAULT (datetime('now'))
    );
  `);

  return database;
}

/**
 * Open a SQLite database and ensure the starter schema exists.
 *
 * Pass ":memory:" for an isolated database (used by tests).
 */
export function createDatabase(
  databasePath: string = process.env.DATABASE_PATH ?? DEFAULT_DATABASE_PATH,
): DatabaseSync {
  if (databasePath !== ":memory:") {
    mkdirSync(dirname(databasePath), { recursive: true });
  }

  const database = new DatabaseSync(databasePath);
  database.exec("PRAGMA foreign_keys = ON;");

  return initializeDatabase(database);
}

/**
 * Lazily open the process-wide database connection.
 */
export function getDatabase(): DatabaseSync {
  sharedDatabase ??= createDatabase();
  return sharedDatabase;
}

/**
 * Close the process-wide connection, if one is open.
 */
export function closeDatabase(): void {
  sharedDatabase?.close();
  sharedDatabase = undefined;
}

export function insertItem(
  name: string,
  database: DatabaseSync = getDatabase(),
): Item {
  const trimmedName = name.trim();

  if (trimmedName.length === 0) {
    throw new Error("Item name must not be empty.");
  }

  // Parameterized query: user input is never interpolated into SQL.
  const result = database
    .prepare("INSERT INTO items (name) VALUES (?)")
    .run(trimmedName);

  const row = database
    .prepare(
      "SELECT id, name, created_at AS createdAt FROM items WHERE id = ?",
    )
    .get(result.lastInsertRowid);

  if (row === undefined) {
    throw new Error("Failed to read the newly inserted item.");
  }

  return mapItemRow(row);
}

export function listItems(
  database: DatabaseSync = getDatabase(),
): Item[] {
  const rows = database
    .prepare(
      "SELECT id, name, created_at AS createdAt FROM items ORDER BY id DESC",
    )
    .all();

  return rows.map(mapItemRow);
}

export function countItems(
  database: DatabaseSync = getDatabase(),
): number {
  const row = database
    .prepare("SELECT COUNT(*) AS count FROM items")
    .get();

  return Number(row?.count ?? 0);
}

function mapItemRow(row: Record<string, SQLOutputValue>): Item {
  return {
    id: Number(row.id),
    name: String(row.name),
    createdAt: String(row.createdAt),
  };
}
