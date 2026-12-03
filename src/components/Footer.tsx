"use client";

import Link from "next/link";

import { resetConsent } from "@/components/CookieConsent";
import { useDictionary } from "@/context/LanguageContext";

const NAV_ITEMS = [
  { href: "/", key: "home", testId: "footer-home" },
  { href: "/rolam", key: "about", testId: "footer-about" },
  { href: "/kapcsolat", key: "contact", testId: "footer-contact" },
] as const;

const LEGAL_ITEMS = [
  { href: "/impresszum", key: "impresszum", testId: "footer-impresszum" },
  { href: "/adatvedelem", key: "privacy", testId: "footer-privacy" },
] as const;

export default function Footer() {
  const dictionary = useDictionary();

  return (
    <footer className="site-footer" data-testid="main-footer">
      <div className="footer-grid">
        <section
          aria-labelledby="footer-brand-heading"
          className="footer-column footer-brand"
        >
          <h2 className="footer-heading" id="footer-brand-heading">
            {dictionary.common.brand}
          </h2>
          <p className="footer-bio">{dictionary.footer.bio}</p>
          <p className="footer-location">{dictionary.footer.location}</p>
        </section>

        <nav aria-labelledby="footer-nav-heading" className="footer-column">
          <h2 className="footer-heading" id="footer-nav-heading">
            {dictionary.common.navigationLabel}
          </h2>
          <ul className="footer-links">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link data-testid={item.testId} href={item.href}>
                  {dictionary.common.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal-heading" className="footer-column">
          <h2 className="footer-heading" id="footer-legal-heading">
            {dictionary.common.legalLabel}
          </h2>
          <ul className="footer-links">
            {LEGAL_ITEMS.map((item) => (
              <li key={item.href}>
                <Link data-testid={item.testId} href={item.href}>
                  {dictionary.common.nav[item.key]}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p className="footer-copyright" data-testid="footer-copyright">
          {dictionary.footer.copyright}
        </p>
        <button
          className="footer-cookie-settings"
          data-testid="cookie-settings"
          onClick={resetConsent}
          type="button"
        >
          {dictionary.cookieConsent.settings}
        </button>
      </div>
    </footer>
  );
}
