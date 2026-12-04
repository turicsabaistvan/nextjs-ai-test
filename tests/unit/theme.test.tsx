// @vitest-environment jsdom

import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ThemeToggle from "@/components/ThemeToggle";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider, readStoredTheme } from "@/context/ThemeContext";
import {
  DEFAULT_THEME,
  SYSTEM_THEME_QUERY,
  THEME_INIT_SCRIPT,
  THEME_STORAGE_KEY,
  getSystemTheme,
  parseTheme,
  resolveTheme,
} from "@/lib/theme";

interface MediaQueryController {
  setMatches: (matches: boolean) => void;
}

function mockMatchMedia(matches: boolean): MediaQueryController {
  const listeners = new Set<(event: MediaQueryListEvent) => void>();
  const mediaQuery = {
    matches,
    media: SYSTEM_THEME_QUERY,
    onchange: null,
    addEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => listeners.add(listener),
    removeEventListener: (
      _type: string,
      listener: (event: MediaQueryListEvent) => void,
    ) => listeners.delete(listener),
    addListener: () => undefined,
    removeListener: () => undefined,
    dispatchEvent: () => true,
  };

  Object.defineProperty(window, "matchMedia", {
    configurable: true,
    writable: true,
    value: vi.fn(() => mediaQuery as unknown as MediaQueryList),
  });

  return {
    setMatches(nextMatches: boolean) {
      mediaQuery.matches = nextMatches;
      const event = { matches: nextMatches } as MediaQueryListEvent;

      for (const listener of listeners) {
        listener(event);
      }
    },
  };
}

function renderToggle() {
  return render(
    <LanguageProvider>
      <ThemeProvider>
        <ThemeToggle />
      </ThemeProvider>
    </LanguageProvider>,
  );
}

describe("theme helpers", () => {
  it("only accepts the supported themes", () => {
    expect(parseTheme("light")).toBe("light");
    expect(parseTheme("dark")).toBe("dark");
    expect(parseTheme("system")).toBeNull();
    expect(parseTheme(null)).toBeNull();
    expect(parseTheme(undefined)).toBeNull();
  });

  it("prefers a valid stored theme and otherwise uses the system theme", () => {
    expect(resolveTheme("dark", "light")).toBe("dark");
    expect(resolveTheme("light", "dark")).toBe("light");
    expect(resolveTheme("invalid", "dark")).toBe("dark");
    expect(resolveTheme(null, "light")).toBe("light");
  });

  it("reads the system preference through matchMedia", () => {
    mockMatchMedia(true);
    expect(getSystemTheme()).toBe("dark");

    mockMatchMedia(false);
    expect(getSystemTheme()).toBe("light");
  });

  it("builds an init script that resolves the stored or system theme", () => {
    expect(THEME_INIT_SCRIPT).toContain(THEME_STORAGE_KEY);
    expect(THEME_INIT_SCRIPT).toContain(SYSTEM_THEME_QUERY);
    expect(THEME_INIT_SCRIPT).toContain("document.documentElement");
  });
});

describe("ThemeProvider and ThemeToggle", () => {
  beforeEach(() => {
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    mockMatchMedia(false);
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    document.documentElement.removeAttribute("data-theme");
    vi.restoreAllMocks();
    Reflect.deleteProperty(window, "matchMedia");
  });

  it("defaults to the light theme and advertises the next action", () => {
    renderToggle();

    const toggle = screen.getByTestId("theme-toggle");

    expect(toggle.getAttribute("aria-pressed")).toBe("false");
    expect(toggle.getAttribute("aria-label")).toBe("Váltás sötét módra");
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");
  });

  it("toggles to dark, persists the choice and updates the page attribute", async () => {
    renderToggle();

    fireEvent.click(screen.getByTestId("theme-toggle"));

    expect(window.localStorage.getItem(THEME_STORAGE_KEY)).toBe("dark");
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(
      screen.getByTestId("theme-toggle").getAttribute("aria-pressed"),
    ).toBe("true");
    expect(
      screen.getByTestId("theme-toggle").getAttribute("aria-label"),
    ).toBe("Váltás világos módra");

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });
  });

  it("restores a saved theme on the next visit", async () => {
    window.localStorage.setItem(THEME_STORAGE_KEY, "dark");

    renderToggle();

    await waitFor(() => {
      expect(
        screen.getByTestId("theme-toggle").getAttribute("aria-pressed"),
      ).toBe("true");
    });
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    expect(readStoredTheme()).toBe("dark");
  });

  it("falls back to the system preference when nothing is saved", async () => {
    mockMatchMedia(true);

    renderToggle();

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("dark");
    });
    expect(readStoredTheme()).toBe("dark");
  });

  it("ignores later system changes once the user picked a theme", async () => {
    const media = mockMatchMedia(false);

    renderToggle();

    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("dark");

    fireEvent.click(screen.getByTestId("theme-toggle"));
    expect(document.documentElement.getAttribute("data-theme")).toBe("light");

    media.setMatches(true);

    await waitFor(() => {
      expect(document.documentElement.getAttribute("data-theme")).toBe("light");
    });
    expect(readStoredTheme()).toBe("light");
  });

  it("exposes the default theme for server rendering", () => {
    expect(DEFAULT_THEME).toBe("light");
  });
});
