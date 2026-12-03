"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import {
  DEFAULT_LOCALE,
  LOCALE_STORAGE_KEY,
  getDictionary,
  parseLocale,
  readLocaleFromCookie,
  serializeLocaleCookie,
  type Dictionary,
  type Locale,
} from "@/lib/i18n";

export interface LanguageContextValue {
  locale: Locale;
  setLocale: (locale: Locale) => void;
}

export const LOCALE_CHANGE_EVENT = "locale-change";

const LanguageContext = createContext<LanguageContextValue | null>(null);

/**
 * Resolve the persisted locale from localStorage first, then from the
 * `locale` cookie. The server (and the first hydration pass) always uses the
 * default locale, so the markup stays deterministic.
 */
export function readStoredLocale(): Locale {
  if (typeof window === "undefined") {
    return DEFAULT_LOCALE;
  }

  try {
    const storage = window.localStorage;
    const stored = parseLocale(
      storage ? storage.getItem(LOCALE_STORAGE_KEY) : null,
    );

    if (stored) {
      return stored;
    }
  } catch {
    // Storage can be unavailable (e.g. strict privacy modes); use the cookie.
  }

  try {
    return readLocaleFromCookie(document.cookie) ?? DEFAULT_LOCALE;
  } catch {
    // Some privacy modes throw on `document.cookie`. Fall back to the default
    // locale instead of crashing the provider (and the rest of the layout).
    return DEFAULT_LOCALE;
  }
}

export function persistLocale(locale: Locale): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, locale);
  } catch {
    // The cookie below still remembers the choice when storage is blocked.
  }

  try {
    document.cookie = serializeLocaleCookie(locale);
  } catch {
    // Cookies can be blocked independently of localStorage.
  }
}

function subscribeToLocale(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(LOCALE_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(LOCALE_CHANGE_EVENT, callback);
  };
}

function getServerSnapshot(): Locale {
  return DEFAULT_LOCALE;
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const locale = useSyncExternalStore<Locale>(
    subscribeToLocale,
    readStoredLocale,
    getServerSnapshot,
  );

  useEffect(() => {
    document.documentElement.lang = locale;
  }, [locale]);

  const setLocale = useCallback((nextLocale: Locale) => {
    persistLocale(nextLocale);
    window.dispatchEvent(new Event(LOCALE_CHANGE_EVENT));
  }, []);

  const value = useMemo<LanguageContextValue>(
    () => ({ locale, setLocale }),
    [locale, setLocale],
  );

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage(): LanguageContextValue {
  const context = useContext(LanguageContext);

  if (context === null) {
    throw new Error("useLanguage must be used within a LanguageProvider.");
  }

  return context;
}

export function useDictionary(): Dictionary {
  return getDictionary(useLanguage().locale);
}
