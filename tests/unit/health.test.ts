import type { DatabaseSync } from "node:sqlite";
import { afterEach, describe, expect, it } from "vitest";

import { GET } from "@/app/api/health/route";
import {
  countItems,
  createDatabase,
  initializeDatabase,
  insertItem,
  listItems,
} from "@/lib/db";

describe("GET /api/health", () => {
  it("returns 200 with an ok status and a valid timestamp", async () => {
    const before = Date.now();
    const response = GET();
    const after = Date.now();

    expect(response.status).toBe(200);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toBe("no-store");

    const body = (await response.json()) as {
      status: string;
      timestamp: string;
    };

    expect(body.status).toBe("ok");

    const timestamp = Date.parse(body.timestamp);
    expect(Number.isNaN(timestamp)).toBe(false);
    expect(timestamp).toBeGreaterThanOrEqual(before);
    expect(timestamp).toBeLessThanOrEqual(after);
  });

  it("only exposes the status and timestamp fields", async () => {
    const body = (await GET().json()) as Record<string, unknown>;

    expect(Object.keys(body).sort()).toEqual(["status", "timestamp"]);
  });
});

describe("SQLite database helper", () => {
  const databases: DatabaseSync[] = [];

  function openDatabase(): DatabaseSync {
    const database = createDatabase(":memory:");
    databases.push(database);
    return database;
  }

  afterEach(() => {
    for (const database of databases.splice(0)) {
      database.close();
    }
  });

  it("initializes the sample items table", () => {
    const database = openDatabase();

    expect(countItems(database)).toBe(0);
    expect(listItems(database)).toEqual([]);
  });

  it("can be initialized repeatedly without losing data", () => {
    const database = openDatabase();

    initializeDatabase(database);

    expect(countItems(database)).toBe(0);
  });

  it("inserts and lists items with parameterized queries", () => {
    const database = openDatabase();

    const first = insertItem("  Write unit tests  ", database);
    const second = insertItem("Ship the starter", database);

    expect(first).toMatchObject({ name: "Write unit tests" });
    expect(first.id).toBeTypeOf("number");
    expect(Number.isNaN(Date.parse(first.createdAt))).toBe(false);
    expect(second.id).toBeGreaterThan(first.id);
    expect(countItems(database)).toBe(2);
    expect(listItems(database)).toEqual([second, first]);
  });

  it("treats SQL injection payloads as literal values", () => {
    const database = openDatabase();
    const payload = "'); DROP TABLE items; --";

    const item = insertItem(payload, database);

    expect(item.name).toBe(payload);
    expect(countItems(database)).toBe(1);
    // The table still exists because the payload was bound, not executed.
    expect(() => listItems(database)).not.toThrow();
  });

  it("rejects empty item names", () => {
    const database = openDatabase();

    expect(() => insertItem("   ", database)).toThrow(
      "Item name must not be empty.",
    );
    expect(countItems(database)).toBe(0);
  });
});
