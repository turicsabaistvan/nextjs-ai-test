import { mkdirSync } from "node:fs";
import { dirname } from "node:path";
import { DatabaseSync, type SQLOutputValue } from "node:sqlite";

export interface Item {
  id: number;
  name: string;
  createdAt: string;
}

export interface ContactSubmission {
  id: number;
  name: string;
  email: string;
  message: string;
  createdAt: string;
}

export interface NewContactSubmission {
  name: string;
  email: string;
  message: string;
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

    CREATE TABLE IF NOT EXISTS contact_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL,
      message TEXT NOT NULL,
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

export function insertContactSubmission(
  submission: NewContactSubmission,
  database: DatabaseSync = getDatabase(),
): ContactSubmission {
  const name = submission.name.trim();
  const email = submission.email.trim();
  const message = submission.message.trim();

  if (name.length === 0 || email.length === 0 || message.length === 0) {
    throw new Error("Contact submission fields must not be empty.");
  }

  // Parameterized query: user input is never interpolated into SQL.
  const result = database
    .prepare(
      "INSERT INTO contact_submissions (name, email, message) VALUES (?, ?, ?)",
    )
    .run(name, email, message);

  const row = database
    .prepare(
      "SELECT id, name, email, message, created_at AS createdAt FROM contact_submissions WHERE id = ?",
    )
    .get(result.lastInsertRowid);

  if (row === undefined) {
    throw new Error("Failed to read the newly inserted contact submission.");
  }

  return mapContactSubmissionRow(row);
}

export function listContactSubmissions(
  database: DatabaseSync = getDatabase(),
): ContactSubmission[] {
  const rows = database
    .prepare(
      "SELECT id, name, email, message, created_at AS createdAt FROM contact_submissions ORDER BY id DESC",
    )
    .all();

  return rows.map(mapContactSubmissionRow);
}

export function countContactSubmissions(
  database: DatabaseSync = getDatabase(),
): number {
  const row = database
    .prepare("SELECT COUNT(*) AS count FROM contact_submissions")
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

function mapContactSubmissionRow(
  row: Record<string, SQLOutputValue>,
): ContactSubmission {
  return {
    id: Number(row.id),
    name: String(row.name),
    email: String(row.email),
    message: String(row.message),
    createdAt: String(row.createdAt),
  };
}
