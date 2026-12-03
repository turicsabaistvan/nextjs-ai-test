"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const NAV_LINKS = [
  { href: "/", label: "Főoldal", testId: "nav-home" },
  { href: "/rolam", label: "Rólam", testId: "nav-about" },
  { href: "/kapcsolat", label: "Kapcsolat", testId: "nav-contact" },
] as const;

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="site-header">
      <nav
        aria-label="Fő navigáció"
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
      </nav>
    </header>
  );
}
