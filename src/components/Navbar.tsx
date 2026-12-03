"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

const NAV_LINKS = [
  { href: "/", label: "Főoldal", testId: "nav-home" },
  { href: "/rolam", label: "Rólam", testId: "nav-about" },
  { href: "/kapcsolat", label: "Kapcsolat", testId: "nav-contact" },
] as const;

export default function Navbar() {
  const pathname = usePathname();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  return (
    <header className="site-header">
      <nav
        aria-label="Primary navigation"
        className="nav"
        data-testid="main-nav"
      >
        <Link className="nav-brand" href="/">
          Túri Csaba
        </Link>
        <ul className="nav-links">
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;

            return (
              <li key={link.href}>
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={isActive ? "nav-link is-active" : "nav-link"}
                  data-testid={link.testId}
                  href={link.href}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
        <button
          aria-controls="nav-mobile-menu"
          aria-expanded={isMenuOpen}
          aria-label={isMenuOpen ? "Menü bezárása" : "Menü megnyitása"}
          className="nav-toggle"
          data-testid="nav-toggle"
          onClick={() => setIsMenuOpen((open) => !open)}
          type="button"
        >
          <span aria-hidden="true">{isMenuOpen ? "✕" : "☰"}</span>
        </button>
        <ul
          className="nav-mobile-menu"
          data-testid="nav-mobile-menu"
          hidden={!isMenuOpen}
          id="nav-mobile-menu"
        >
          {NAV_LINKS.map((link) => {
            const isActive = pathname === link.href;

            return (
              <li key={link.href}>
                <Link
                  aria-current={isActive ? "page" : undefined}
                  className={isActive ? "nav-link is-active" : "nav-link"}
                  data-testid={`mobile-${link.testId}`}
                  href={link.href}
                  onClick={() => setIsMenuOpen(false)}
                >
                  {link.label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}
