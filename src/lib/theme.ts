export const THEMES = ["light", "dark"] as const;

export type Theme = (typeof THEMES)[number];

export const DEFAULT_THEME: Theme = "light";

export const THEME_STORAGE_KEY = "app_theme";

export const SYSTEM_THEME_QUERY = "(prefers-color-scheme: dark)";

export function isTheme(value: unknown): value is Theme {
  return value === "light" || value === "dark";
}

export function parseTheme(value: string | null | undefined): Theme | null {
  return isTheme(value) ? value : null;
}

/**
 * Resolve the active theme from an optional persisted value, falling back to
 * the current system preference. Invalid stored values are ignored so a stale
 * or hand-edited entry can never break the page.
 */
export function resolveTheme(
  storedValue: string | null | undefined,
  systemTheme: Theme,
): Theme {
  return parseTheme(storedValue) ?? systemTheme;
}

export function getSystemTheme(): Theme {
  if (
    typeof window === "undefined" ||
    typeof window.matchMedia !== "function"
  ) {
    return DEFAULT_THEME;
  }

  try {
    return window.matchMedia(SYSTEM_THEME_QUERY).matches ? "dark" : "light";
  } catch {
    return DEFAULT_THEME;
  }
}

/**
 * Runs synchronously in `<head>` before the first paint so the saved (or
 * system) theme is on `<html>` before any content is rendered. It is a plain
 * string because it must survive the static export untouched.
 */
export const THEME_INIT_SCRIPT = `(function(){var t=${JSON.stringify(
  DEFAULT_THEME,
)};try{var s=window.localStorage.getItem(${JSON.stringify(
  THEME_STORAGE_KEY,
)});if(s==="light"||s==="dark"){t=s}else if(window.matchMedia&&window.matchMedia(${JSON.stringify(
  SYSTEM_THEME_QUERY,
)}).matches){t="dark"}}catch(e){}document.documentElement.setAttribute("data-theme",t)})();`;
