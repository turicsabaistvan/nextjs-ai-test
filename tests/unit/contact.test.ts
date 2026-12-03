import { afterEach, beforeEach, describe, expect, it } from "vitest";

import { POST } from "@/app/api/contact/route";
import { validateContactPayload } from "@/lib/contact";
import {
  closeDatabase,
  countContactSubmissions,
  getDatabase,
  listContactSubmissions,
} from "@/lib/db";

const ENDPOINT = "http://localhost/api/contact";

function contactRequest(body: unknown): Request {
  return new Request(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
}

function rawRequest(body: string): Request {
  return new Request(ENDPOINT, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body,
  });
}

describe("validateContactPayload", () => {
  it("accepts and trims a valid payload", () => {
    const result = validateContactPayload({
      name: "  Túri Csaba ",
      email: "  contact@turicsaba.hu ",
      message: "  Szia!  ",
    });

    expect(result).toEqual({
      ok: true,
      value: {
        name: "Túri Csaba",
        email: "contact@turicsaba.hu",
        message: "Szia!",
      },
    });
  });

  it("rejects a non-object payload", () => {
    expect(validateContactPayload(null)).toMatchObject({ ok: false });
    expect(validateContactPayload("hello")).toMatchObject({ ok: false });
    expect(validateContactPayload([])).toMatchObject({ ok: false });
  });

  it("rejects an invalid e-mail address", () => {
    expect(
      validateContactPayload({
        name: "Teszt Elek",
        email: "not-an-email",
        message: "Szia!",
      }),
    ).toMatchObject({ ok: false });
  });
});

describe("POST /api/contact", () => {
  beforeEach(() => {
    closeDatabase();
    process.env.DATABASE_PATH = ":memory:";
  });

  afterEach(() => {
    closeDatabase();
    delete process.env.DATABASE_PATH;
  });

  it("returns 201 and persists a valid submission in SQLite", async () => {
    const response = await POST(
      contactRequest({
        name: "Teszt Elek",
        email: "teszt@example.com",
        message: "Érdekel a teszt automatizálás.",
      }),
    );

    expect(response.status).toBe(201);
    expect(response.headers.get("content-type")).toContain("application/json");
    expect(response.headers.get("cache-control")).toBe("no-store");
    await expect(response.json()).resolves.toEqual({ success: true });

    const database = getDatabase();
    expect(countContactSubmissions(database)).toBe(1);
    expect(listContactSubmissions(database)).toEqual([
      expect.objectContaining({
        name: "Teszt Elek",
        email: "teszt@example.com",
        message: "Érdekel a teszt automatizálás.",
      }),
    ]);
  });

  it.each([
    ["name", { email: "teszt@example.com", message: "Szia!" }],
    ["email", { name: "Teszt Elek", message: "Szia!" }],
    ["message", { name: "Teszt Elek", email: "teszt@example.com" }],
  ])("returns 400 when %s is missing", async (_field, payload) => {
    const response = await POST(contactRequest(payload));

    expect(response.status).toBe(400);
    const body = (await response.json()) as {
      success: boolean;
      error: string;
    };
    expect(body.success).toBe(false);
    expect(body.error).toBeTypeOf("string");
    expect(countContactSubmissions(getDatabase())).toBe(0);
  });

  it.each([
    ["name", { name: "   ", email: "teszt@example.com", message: "Szia!" }],
    ["email", { name: "Teszt Elek", email: "   ", message: "Szia!" }],
    ["message", { name: "Teszt Elek", email: "teszt@example.com", message: " " }],
  ])("returns 400 when %s is only whitespace", async (_field, payload) => {
    const response = await POST(contactRequest(payload));

    expect(response.status).toBe(400);
    expect(countContactSubmissions(getDatabase())).toBe(0);
  });

  it.each([
    "not-an-email",
    "missing-at-sign.hu",
    "user@localhost",
    "@example.com",
    "user@.com",
  ])("returns 400 for the invalid e-mail address %s", async (email) => {
    const response = await POST(
      contactRequest({ name: "Teszt Elek", email, message: "Szia!" }),
    );

    expect(response.status).toBe(400);
    expect(countContactSubmissions(getDatabase())).toBe(0);
  });

  it("returns 400 when a field has a non-string value", async () => {
    const response = await POST(
      contactRequest({ name: 42, email: "teszt@example.com", message: "Szia!" }),
    );

    expect(response.status).toBe(400);
    expect(countContactSubmissions(getDatabase())).toBe(0);
  });

  it("returns 400 for malformed JSON bodies", async () => {
    const response = await POST(rawRequest("{not-json"));

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toMatchObject({ success: false });
  });

  it("stores SQL injection payloads as literal text", async () => {
    const payload = "'); DROP TABLE contact_submissions; --";

    const response = await POST(
      contactRequest({
        name: payload,
        email: "teszt@example.com",
        message: payload,
      }),
    );

    expect(response.status).toBe(201);

    const database = getDatabase();
    const [submission] = listContactSubmissions(database);
    expect(submission).toMatchObject({ name: payload, message: payload });
    // A parameterized insert keeps the table intact.
    expect(countContactSubmissions(database)).toBe(1);
  });
});
