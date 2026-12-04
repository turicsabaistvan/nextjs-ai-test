"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

import LanguageSwitcher from "@/components/LanguageSwitcher";
import ThemeToggle from "@/components/ThemeToggle";
import { useDictionary } from "@/context/LanguageContext";

const NAV_ITEMS = [
  { href: "/", key: "home", testId: "nav-home" },
  { href: "/rolam", key: "about", testId: "nav-about" },
  { href: "/kapcsolat", key: "contact", testId: "nav-contact" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const dictionary = useDictionary();

  return (
    <header className="site-header">
      <nav
        aria-label="Primary navigation"
        className="nav"
        data-testid="main-nav"
      >
        <Link className="nav-brand" href="/">
          {dictionary.common.brand}
        </Link>
        <ul className="nav-links">
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={isActive ? "nav-link is-active" : "nav-link"}
                  data-testid={item.testId}
                  href={item.href}
                >
                  {dictionary.common.nav[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
        <div className="nav-actions">
          <ThemeToggle />
          <LanguageSwitcher />
          <button
            aria-controls="nav-mobile-menu"
            aria-expanded={isMenuOpen}
            aria-label={
              isMenuOpen
                ? dictionary.common.navToggle.close
                : dictionary.common.navToggle.open
            }
            className="nav-toggle"
            data-testid="nav-toggle"
            onClick={() => setIsMenuOpen((open) => !open)}
            type="button"
          >
            <span aria-hidden="true">{isMenuOpen ? "✕" : "☰"}</span>
          </button>
        </div>
        <ul
          className="nav-mobile-menu"
          data-testid="nav-mobile-menu"
          hidden={!isMenuOpen}
          id="nav-mobile-menu"
        >
          {NAV_ITEMS.map((item) => {
            const isActive = pathname === item.href;

            return (
              <li key={item.href}>
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={isActive ? "nav-link is-active" : "nav-link"}
                  data-testid={`mobile-${item.testId}`}
                  href={item.href}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {dictionary.common.nav[item.key]}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
