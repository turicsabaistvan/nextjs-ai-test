"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useSyncExternalStore,
} from "react";
import type { ReactNode } from "react";

import {
  DEFAULT_THEME,
  SYSTEM_THEME_QUERY,
  THEME_STORAGE_KEY,
  getSystemTheme,
  resolveTheme,
  type Theme,
} from "@/lib/theme";

export interface ThemeContextValue {
  theme: Theme;
  setTheme: (theme: Theme) => void;
  toggleTheme: () => void;
}

export const THEME_CHANGE_EVENT = "theme-change";

const ThemeContext = createContext<ThemeContextValue | null>(null);

// `useLayoutEffect` warns during server rendering, so fall back to `useEffect`
// on the server. The browser uses the layout effect to re-apply the theme
// before paint when React resets `<html>` during development Strict Mode.
const useIsomorphicLayoutEffect =
  typeof window !== "undefined" ? useLayoutEffect : useEffect;

/**
 * Resolve the active theme from localStorage first, then from the system
 * preference. The server (and the first hydration pass) always uses the
 * default theme so the markup stays deterministic; the inline script in the
 * root layout applies the real choice before the browser paints.
 */
export function readStoredTheme(): Theme {
  if (typeof window === "undefined") {
    return DEFAULT_THEME;
  }

  let stored: string | null = null;

  try {
    const storage = window.localStorage;
    stored = storage ? storage.getItem(THEME_STORAGE_KEY) : null;
  } catch {
    // Storage can be unavailable (e.g. strict privacy modes); fall back to the
    // system preference below instead of crashing the provider.
  }

  return resolveTheme(stored, getSystemTheme());
}

export function persistTheme(theme: Theme): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(THEME_STORAGE_KEY, theme);
  } catch {
    // The in-memory theme still applies for this session when storage is
    // blocked; the choice simply cannot be restored on the next visit.
  }
}

function applyThemeAttribute(theme: Theme): void {
  if (typeof document === "undefined") {
    return;
  }

  document.documentElement.setAttribute("data-theme", theme);
}

function subscribeToTheme(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(THEME_CHANGE_EVENT, callback);

  let mediaQuery: MediaQueryList | null = null;

  if (typeof window.matchMedia === "function") {
    mediaQuery = window.matchMedia(SYSTEM_THEME_QUERY);
    mediaQuery.addEventListener("change", callback);
  }

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(THEME_CHANGE_EVENT, callback);
    mediaQuery?.removeEventListener("change", callback);
  };
}

function getServerSnapshot(): Theme {
  return DEFAULT_THEME;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const theme = useSyncExternalStore<Theme>(
    subscribeToTheme,
    readStoredTheme,
    getServerSnapshot,
  );
  useIsomorphicLayoutEffect(() => {
    // Always resolve from the source of truth instead of the (possibly
    // server-default) snapshot so the inline script's choice is never
    // overwritten before hydration finishes.
    applyThemeAttribute(readStoredTheme());
  }, [theme]);

  const setTheme = useCallback((nextTheme: Theme) => {
    persistTheme(nextTheme);
    applyThemeAttribute(nextTheme);
    window.dispatchEvent(new Event(THEME_CHANGE_EVENT));
  }, []);

  const toggleTheme = useCallback(() => {
    setTheme(theme === "dark" ? "light" : "dark");
  }, [setTheme, theme]);

  const value = useMemo<ThemeContextValue>(
    () => ({ theme, setTheme, toggleTheme }),
    [setTheme, theme, toggleTheme],
  );

  return (
    <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>
  );
}

export function useTheme(): ThemeContextValue {
  const context = useContext(ThemeContext);

  if (context === null) {
    throw new Error("useTheme must be used within a ThemeProvider.");
  }

  return context;
}
