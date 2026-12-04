// @vitest-environment jsdom

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "@/components/Navbar";
import {
  LanguageProvider,
  persistLocale,
  readStoredLocale,
} from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE_NAME,
  LOCALE_STORAGE_KEY,
  getDictionary,
  parseLocale,
  readLocaleFromCookie,
  serializeLocaleCookie,
} from "@/lib/i18n";
import en from "@/locales/en.json";
import hu from "@/locales/hu.json";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

vi.mock("next/link", async () => {
  const React = await import("react");

  return {
    default: ({
      children,
      href,
      ...rest
    }: { children?: ReactNode; href: string } & Record<string, unknown>) =>
      React.createElement("a", { href, ...rest }, children),
  };
});

function renderNavbar() {
  return render(
    <LanguageProvider>
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>
    </LanguageProvider>,
  );
}

function clearLocaleCookie(): void {
  document.cookie = `${LOCALE_COOKIE_NAME}=; Path=/; Max-Age=0`;
}

function collectShape(value: unknown, prefix = ""): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((item, index) =>
      collectShape(item, `${prefix}[${index}]`),
    );
  }

  if (value !== null && typeof value === "object") {
    return Object.entries(value as Record<string, unknown>).flatMap(
      ([key, child]) => {
        const path = prefix ? `${prefix}.${key}` : key;
        return collectShape(child, path);
      },
    );
  }

  return [`${prefix}:${typeof value}`];
}

describe("translation dictionaries", () => {
  it("define exactly the same keys and value types in hu.json and en.json", () => {
    expect(collectShape(en).sort()).toEqual(collectShape(hu).sort());
  });

  it("resolve dictionaries for both supported locales", () => {
    expect(getDictionary("hu").common.nav.home).toBe("Főoldal");
    expect(getDictionary("en").common.nav.home).toBe("Home");
    expect(getDictionary("en").common.nav.about).toBe("About");
    expect(getDictionary("en").common.nav.contact).toBe("Contact");
    expect(getDictionary("en").common.nav.privacy).toBe("Privacy Policy");
  });
});

describe("locale helpers", () => {
  it("defaults to Hungarian and only accepts supported locales", () => {
    expect(DEFAULT_LOCALE).toBe("hu");
    expect(parseLocale("hu")).toBe("hu");
    expect(parseLocale("en")).toBe("en");
    expect(parseLocale("de")).toBeNull();
    expect(parseLocale(null)).toBeNull();
    expect(parseLocale(undefined)).toBeNull();
  });

  it("reads the locale from a cookie string", () => {
    expect(readLocaleFromCookie("theme=dark; locale=en; app_locale=hu")).toBe(
      "en",
    );
    expect(readLocaleFromCookie("locale=hu")).toBe("hu");
    expect(readLocaleFromCookie("locale=de")).toBeNull();
    expect(readLocaleFromCookie("theme=dark")).toBeNull();
  });

  it("serializes the locale cookie with path, lifetime and SameSite", () => {
    const cookie = serializeLocaleCookie("en");

    expect(cookie).toContain("locale=en");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=31536000");
    expect(cookie).toContain("SameSite=Lax");
  });
});

describe("LanguageProvider and LanguageSwitcher", () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearLocaleCookie();
    document.documentElement.lang = "";
  });

  afterEach(() => {
    cleanup();
    window.localStorage.clear();
    clearLocaleCookie();
    document.documentElement.lang = "";
  });

  it("renders Hungarian by default", async () => {
    renderNavbar();

    expect(screen.getByTestId("lang-switcher")).toBeTruthy();
    expect(screen.getByTestId("nav-home").textContent).toBe("Főoldal");
    expect(screen.getByTestId("lang-hu").getAttribute("aria-pressed")).toBe(
      "true",
    );

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("hu");
    });
  });

  it("switches the UI to English and persists app_locale and the locale cookie", async () => {
    renderNavbar();

    fireEvent.click(screen.getByTestId("lang-en"));

    expect(screen.getByTestId("nav-home").textContent).toBe("Home");
    expect(screen.getByTestId("nav-about").textContent).toBe("About");
    expect(screen.getByTestId("nav-contact").textContent).toBe("Contact");
    expect(screen.getByTestId("lang-en").getAttribute("aria-pressed")).toBe(
      "true",
    );
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.cookie).toContain("locale=en");

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("en");
    });
  });

  it("restores the English locale from localStorage on the next visit", async () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");

    renderNavbar();

    expect(screen.getByTestId("nav-home").textContent).toBe("Home");
    expect(screen.getByTestId("nav-about").textContent).toBe("About");

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("en");
    });
  });

  it("falls back to the locale cookie when localStorage is empty", () => {
    document.cookie = `${LOCALE_COOKIE_NAME}=en; Path=/`;

    renderNavbar();

    expect(screen.getByTestId("nav-home").textContent).toBe("Home");
    expect(readStoredLocale()).toBe("en");
  });

  it("switches back to Hungarian and persists the choice", async () => {
    window.localStorage.setItem(LOCALE_STORAGE_KEY, "en");
    renderNavbar();

    fireEvent.click(screen.getByTestId("lang-hu"));

    expect(screen.getByTestId("nav-home").textContent).toBe("Főoldal");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("hu");
    expect(document.cookie).toContain("locale=hu");

    await waitFor(() => {
      expect(document.documentElement.lang).toBe("hu");
    });
  });

  it("persistLocale writes both storage mechanisms", () => {
    persistLocale("en");

    expect(readStoredLocale()).toBe("en");
    expect(window.localStorage.getItem(LOCALE_STORAGE_KEY)).toBe("en");
    expect(document.cookie).toContain("locale=en");
  });
});
