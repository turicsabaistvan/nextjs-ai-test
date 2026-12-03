// @vitest-environment jsdom

import type { ReactNode } from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { renderToStaticMarkup } from "react-dom/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CookieConsent, {
  COOKIE_CONSENT_COOKIE_NAME,
  COOKIE_CONSENT_STORAGE_KEY,
  parseConsentStatus,
  readConsentFromCookie,
  resetConsent,
  serializeConsentCookie,
} from "@/components/CookieConsent";
import Footer from "@/components/Footer";
import { LanguageProvider } from "@/context/LanguageContext";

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

function clearConsentCookie(): void {
  document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=; Path=/; Max-Age=0`;
}

function readCookieValue(): string | null {
  const prefix = `${COOKIE_CONSENT_COOKIE_NAME}=`;

  for (const part of document.cookie.split(";")) {
    const entry = part.trim();

    if (entry.startsWith(prefix)) {
      return entry.slice(prefix.length);
    }
  }

  return null;
}

describe("CookieConsent", () => {
  beforeEach(() => {
    window.localStorage.clear();
    clearConsentCookie();
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
    window.localStorage.clear();
    clearConsentCookie();
  });

  it("renders a usable banner in the server markup", () => {
    const html = renderToStaticMarkup(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    // The banner and its controls must exist before hydration so static
    // exports still show it when JavaScript is slow or unavailable.
    expect(html).toContain('data-testid="cookie-consent"');
    expect(html).toContain('role="dialog"');
    expect(html).toContain("Sütik használata");
    expect(html).toContain('data-testid="cookie-accept-all"');
    expect(html).toContain('data-testid="cookie-essential-only"');
    expect(html).toContain('href="/adatvedelem"');
  });

  it("renders the banner with Hungarian copy and the privacy link when no choice is stored", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    const banner = screen.getByTestId("cookie-consent");

    expect(banner).toBeTruthy();
    expect(banner.getAttribute("role")).toBe("dialog");
    expect(banner.textContent).toContain("Elengedhetetlen sütik");
    expect(banner.textContent).toContain("Statisztikai / opcionális sütik");
    expect(banner.textContent).toContain("Elfogadom mindet");
    expect(banner.textContent).toContain("Csak elengedhetetlen");

    const privacyLink = screen.getByRole("link", {
      name: "Adatkezelési tájékoztató",
    });
    expect(privacyLink.getAttribute("href")).toBe("/adatvedelem");
  });

  it("persists full consent and hides the banner when accepting all", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByTestId("cookie-accept-all"));

    expect(screen.queryByTestId("cookie-consent")).toBeNull();
    expect(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(
      "accepted",
    );
    expect(readCookieValue()).toBe("accepted");
  });

  it("persists essential-only consent and hides the banner", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByTestId("cookie-essential-only"));

    expect(screen.queryByTestId("cookie-consent")).toBeNull();
    expect(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBe(
      "essential",
    );
    expect(readCookieValue()).toBe("essential");
  });

  it("does not render when a choice is already stored in localStorage", () => {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, "accepted");

    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    expect(screen.queryByTestId("cookie-consent")).toBeNull();
  });

  it("falls back to the consent cookie when localStorage is empty", () => {
    document.cookie = `${COOKIE_CONSENT_COOKIE_NAME}=essential; Path=/`;

    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    expect(screen.queryByTestId("cookie-consent")).toBeNull();
  });

  it("shows the banner again after the stored consent is reset", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByTestId("cookie-accept-all"));
    expect(screen.queryByTestId("cookie-consent")).toBeNull();

    act(() => {
      resetConsent();
    });

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();
    expect(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBeNull();
    expect(readCookieValue()).toBeNull();
  });

  it("shows the banner when the stored value is invalid", () => {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, "yes-please");

    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();
  });

  it("shows the banner when browser storage access throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new Error("storage blocked");
    });

    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();
  });

  it("shows the banner when cookie access throws", () => {
    const descriptor = Object.getOwnPropertyDescriptor(
      Document.prototype,
      "cookie",
    );

    Object.defineProperty(document, "cookie", {
      configurable: true,
      get() {
        throw new Error("cookies blocked");
      },
    });

    try {
      render(
        <LanguageProvider>
          <CookieConsent />
        </LanguageProvider>,
      );

      expect(screen.getByTestId("cookie-consent")).toBeTruthy();
    } finally {
      delete (document as unknown as Record<string, unknown>).cookie;

      if (descriptor) {
        Object.defineProperty(Document.prototype, "cookie", descriptor);
      }
    }
  });

  it("still remembers the choice in a cookie when storage writes throw", () => {
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new Error("storage read-only");
    });

    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByTestId("cookie-accept-all"));

    expect(screen.queryByTestId("cookie-consent")).toBeNull();
    expect(readCookieValue()).toBe("accepted");
  });

  it("re-syncs when the page is restored or another tab changes the consent", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
      </LanguageProvider>,
    );

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();

    act(() => {
      window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, "accepted");
      window.dispatchEvent(new Event("pageshow"));
    });

    expect(screen.queryByTestId("cookie-consent")).toBeNull();

    act(() => {
      window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
      window.dispatchEvent(new Event("storage"));
    });

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();
  });

  it("re-opens the banner from the footer cookie settings control", () => {
    render(
      <LanguageProvider>
        <CookieConsent />
        <Footer />
      </LanguageProvider>,
    );

    fireEvent.click(screen.getByTestId("cookie-accept-all"));
    expect(screen.queryByTestId("cookie-consent")).toBeNull();

    fireEvent.click(screen.getByTestId("cookie-settings"));

    expect(screen.getByTestId("cookie-consent")).toBeTruthy();
    expect(window.localStorage.getItem(COOKIE_CONSENT_STORAGE_KEY)).toBeNull();
    expect(readCookieValue()).toBeNull();
  });
});

describe("cookie consent helpers", () => {
  it("parses only the known consent values", () => {
    expect(parseConsentStatus("accepted")).toBe("accepted");
    expect(parseConsentStatus("essential")).toBe("essential");
    expect(parseConsentStatus("other")).toBeNull();
    expect(parseConsentStatus(null)).toBeNull();
    expect(parseConsentStatus(undefined)).toBeNull();
  });

  it("reads the consent value from a cookie string", () => {
    expect(
      readConsentFromCookie("theme=dark; cookie_consent=accepted; lang=hu"),
    ).toBe("accepted");
    expect(readConsentFromCookie("cookie_consent=essential")).toBe("essential");
    expect(readConsentFromCookie("theme=dark")).toBeNull();
  });

  it("serializes the consent cookie with path, lifetime and SameSite", () => {
    const cookie = serializeConsentCookie("accepted");

    expect(cookie).toContain("cookie_consent=accepted");
    expect(cookie).toContain("Path=/");
    expect(cookie).toContain("Max-Age=31536000");
    expect(cookie).toContain("SameSite=Lax");
  });
});
