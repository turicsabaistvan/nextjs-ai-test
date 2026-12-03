"use client";

import Link from "next/link";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { useDictionary } from "@/context/LanguageContext";

export type CookieConsentStatus = "accepted" | "essential";

/**
 * The server cannot read browser storage, so it renders the banner. After
 * hydration the client snapshot replaces it and hides the banner for visitors
 * who already made a choice, without causing a hydration mismatch.
 */
type CookieConsentSnapshot = CookieConsentStatus | null;

export const COOKIE_CONSENT_STORAGE_KEY = "cookie_consent_status";
export const COOKIE_CONSENT_COOKIE_NAME = "cookie_consent";

const COOKIE_CONSENT_MAX_AGE_SECONDS = 60 * 60 * 24 * 365;
const COOKIE_CONSENT_CHANGE_EVENT = "cookie-consent-change";

export function parseConsentStatus(
  value: string | null | undefined,
): CookieConsentStatus | null {
  return value === "accepted" || value === "essential" ? value : null;
}

export function readConsentFromCookie(
  cookieString: string,
): CookieConsentStatus | null {
  const prefix = `${COOKIE_CONSENT_COOKIE_NAME}=`;

  for (const part of cookieString.split(";")) {
    const entry = part.trim();

    if (!entry.startsWith(prefix)) {
      continue;
    }

    try {
      return parseConsentStatus(decodeURIComponent(entry.slice(prefix.length)));
    } catch {
      return null;
    }
  }

  return null;
}

export function serializeConsentCookie(status: CookieConsentStatus): string {
  return [
    `${COOKIE_CONSENT_COOKIE_NAME}=${status}`,
    "Path=/",
    `Max-Age=${COOKIE_CONSENT_MAX_AGE_SECONDS}`,
    "SameSite=Lax",
  ].join("; ");
}

function readCookieConsent(): CookieConsentStatus | null {
  if (typeof document === "undefined") {
    return null;
  }

  try {
    return readConsentFromCookie(document.cookie);
  } catch {
    // Some privacy modes throw on `document.cookie`; show the banner instead
    // of letting the error break the whole page.
    return null;
  }
}

function writeConsentCookie(value: string): void {
  if (typeof document === "undefined") {
    return;
  }

  try {
    document.cookie = value;
  } catch {
    // Cookies can be blocked independently of localStorage.
  }
}

function readConsentSnapshot(): CookieConsentStatus | null {
  if (typeof window === "undefined") {
    return null;
  }

  try {
    const storage = window.localStorage;
    const stored = parseConsentStatus(
      storage ? storage.getItem(COOKIE_CONSENT_STORAGE_KEY) : null,
    );

    if (stored) {
      return stored;
    }
  } catch {
    // Storage can be unavailable (e.g. strict privacy modes); use the cookie.
  }

  return readCookieConsent();
}

function subscribeToConsent(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  // `pageshow` re-syncs the snapshot when the page is restored from the
  // back/forward cache, and `focus` covers consent cleared in another tab.
  window.addEventListener("pageshow", callback);
  window.addEventListener("focus", callback);
  window.addEventListener(COOKIE_CONSENT_CHANGE_EVENT, callback);

  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener("pageshow", callback);
    window.removeEventListener("focus", callback);
    window.removeEventListener(COOKIE_CONSENT_CHANGE_EVENT, callback);
  };
}

function getServerConsentSnapshot(): CookieConsentSnapshot {
  return null;
}

export function persistConsent(status: CookieConsentStatus): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.setItem(COOKIE_CONSENT_STORAGE_KEY, status);
  } catch {
    // The cookie below still remembers the choice when storage is blocked.
  }

  writeConsentCookie(serializeConsentCookie(status));

  window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT));
}

export function resetConsent(): void {
  if (typeof window === "undefined") {
    return;
  }

  try {
    window.localStorage.removeItem(COOKIE_CONSENT_STORAGE_KEY);
  } catch {
    // Ignore unavailable storage; the cookie is cleared below.
  }

  writeConsentCookie(
    [
      `${COOKIE_CONSENT_COOKIE_NAME}=`,
      "Path=/",
      "Max-Age=0",
      "SameSite=Lax",
    ].join("; "),
  );

  window.dispatchEvent(new Event(COOKIE_CONSENT_CHANGE_EVENT));
}

export default function CookieConsent() {
  const consent = useSyncExternalStore<CookieConsentSnapshot>(
    subscribeToConsent,
    readConsentSnapshot,
    getServerConsentSnapshot,
  );
  const dictionary = useDictionary();
  const bannerRef = useRef<HTMLElement | null>(null);
  const previousConsent = useRef<CookieConsentSnapshot | undefined>(undefined);

  useEffect(() => {
    const previous = previousConsent.current;
    previousConsent.current = consent;

    // When consent is reset, bring the re-opened banner back into view.
    if (previous != null && consent === null) {
      bannerRef.current?.scrollIntoView?.({
        behavior: "smooth",
        block: "start",
      });
    }
  }, [consent]);

  if (consent !== null) {
    return null;
  }

  return (
    <section
      aria-describedby="cookie-consent-description"
      aria-labelledby="cookie-consent-title"
      className="cookie-consent"
      data-testid="cookie-consent"
      id="cookie-consent"
      ref={bannerRef}
      role="dialog"
    >
      <div className="cookie-consent-inner">
        <div className="cookie-consent-content">
          <h2 className="cookie-consent-title" id="cookie-consent-title">
            {dictionary.cookieConsent.title}
          </h2>
          <p className="cookie-consent-text" id="cookie-consent-description">
            <strong>{dictionary.cookieConsent.essentialStrong}</strong>
            {dictionary.cookieConsent.afterEssential}
            <strong>{dictionary.cookieConsent.optionalStrong}</strong>
            {dictionary.cookieConsent.afterOptional}
            <Link href="/adatvedelem">
              {dictionary.cookieConsent.privacyLink}
            </Link>
            {dictionary.cookieConsent.afterLink}
          </p>
        </div>
        <div className="cookie-consent-actions">
          <button
            className="button button-primary cookie-consent-button"
            data-testid="cookie-accept-all"
            onClick={() => persistConsent("accepted")}
            type="button"
          >
            {dictionary.cookieConsent.acceptAll}
          </button>
          <button
            className="button button-secondary cookie-consent-button"
            data-testid="cookie-essential-only"
            onClick={() => persistConsent("essential")}
            type="button"
          >
            {dictionary.cookieConsent.essentialOnly}
          </button>
        </div>
      </div>
    </section>
  );
}
