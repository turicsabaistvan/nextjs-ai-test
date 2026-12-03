import en from "@/locales/en.json";
import hu from "@/locales/hu.json";

export const LOCALES = ["hu", "en"] as const;

export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "hu";

export const LOCALE_STORAGE_KEY = "app_locale";
export const LOCALE_COOKIE_NAME = "locale";
export const LOCALE_COOKIE_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;

/**
 * The Hungarian dictionary is the source of truth for the shape of every
 * translation. `Dictionary` therefore also serves as the compile-time
 * contract that `en.json` has to satisfy.
 */
export type Dictionary = typeof hu;

const DICTIONARIES: Record<Locale, Dictionary> = { hu, en };

export function isLocale(value: unknown): value is Locale {
  return value === "hu" || value === "en";
}

export function parseLocale(value: string | null | undefined): Locale | null {
  return isLocale(value) ? value : null;
}

export function getDictionary(locale: Locale): Dictionary {
  return DICTIONARIES[locale];
}

export function readLocaleFromCookie(cookieString: string): Locale | null {
  const prefix = `${LOCALE_COOKIE_NAME}=`;

  for (const part of cookieString.split(";")) {
    const entry = part.trim();

    if (!entry.startsWith(prefix)) {
      continue;
    }

    try {
      return parseLocale(decodeURIComponent(entry.slice(prefix.length)));
    } catch {
      return null;
    }
  }

  return null;
}

export function serializeLocaleCookie(locale: Locale): string {
  return [
    `${LOCALE_COOKIE_NAME}=${locale}`,
    "Path=/",
    `Max-Age=${LOCALE_COOKIE_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
  ].join("; ");
}
