import type { NewContactSubmission } from "@/lib/db";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_NAME_LENGTH = 100;
const MAX_EMAIL_LENGTH = 254;
const MAX_MESSAGE_LENGTH = 5000;

export type ValidationResult =
  | { ok: true; value: NewContactSubmission }
  | { ok: false; error: string };

/**
 * Validate and normalize a contact form payload.
 *
 * Pure function: the API route and the client form use the same rules.
 */
export function validateContactPayload(payload: unknown): ValidationResult {
  if (typeof payload !== "object" || payload === null || Array.isArray(payload)) {
    return { ok: false, error: "A kérés tartalma érvénytelen." };
  }

  const { name, email, message } = payload as Record<string, unknown>;

  if (typeof name !== "string" || name.trim().length === 0) {
    return { ok: false, error: "A név megadása kötelező." };
  }

  if (typeof email !== "string" || email.trim().length === 0) {
    return { ok: false, error: "Az e-mail cím megadása kötelező." };
  }

  if (typeof message !== "string" || message.trim().length === 0) {
    return { ok: false, error: "Az üzenet megadása kötelező." };
  }

  const trimmedName = name.trim();
  const trimmedEmail = email.trim();
  const trimmedMessage = message.trim();

  if (trimmedName.length > MAX_NAME_LENGTH) {
    return {
      ok: false,
      error: `A név legfeljebb ${MAX_NAME_LENGTH} karakter lehet.`,
    };
  }

  if (trimmedEmail.length > MAX_EMAIL_LENGTH) {
    return {
      ok: false,
      error: `Az e-mail cím legfeljebb ${MAX_EMAIL_LENGTH} karakter lehet.`,
    };
  }

  if (!EMAIL_PATTERN.test(trimmedEmail)) {
    return { ok: false, error: "Az e-mail cím formátuma érvénytelen." };
  }

  if (trimmedMessage.length > MAX_MESSAGE_LENGTH) {
    return {
      ok: false,
      error: `Az üzenet legfeljebb ${MAX_MESSAGE_LENGTH} karakter lehet.`,
    };
  }

  return {
    ok: true,
    value: {
      name: trimmedName,
      email: trimmedEmail,
      message: trimmedMessage,
    },
  };
}
