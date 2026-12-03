import Link from "next/link";

const NAV_LINKS = [
  { href: "/", label: "Főoldal", testId: "footer-home" },
  { href: "/rolam", label: "Rólam", testId: "footer-about" },
  { href: "/kapcsolat", label: "Kapcsolat", testId: "footer-contact" },
] as const;

const LEGAL_LINKS = [
  { href: "/impresszum", label: "Impresszum", testId: "footer-impresszum" },
  {
    href: "/adatvedelem",
    label: "Adatkezelési tájékoztató",
    testId: "footer-privacy",
  },
] as const;

export default function Footer() {
  return (
    <footer className="site-footer" data-testid="main-footer">
      <div className="footer-grid">
        <section
          aria-labelledby="footer-brand-heading"
          className="footer-column footer-brand"
        >
          <h2 className="footer-heading" id="footer-brand-heading">
            Túri Csaba
          </h2>
          <p className="footer-bio">
            QA Test Automation, DevOps &amp; AI Automation Specialist
          </p>
          <p className="footer-location">Szeged, Magyarország</p>
        </section>

        <nav aria-labelledby="footer-nav-heading" className="footer-column">
          <h2 className="footer-heading" id="footer-nav-heading">
            Navigáció
          </h2>
          <ul className="footer-links">
            {NAV_LINKS.map((link) => (
              <li key={link.href}>
                <Link data-testid={link.testId} href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <nav aria-labelledby="footer-legal-heading" className="footer-column">
          <h2 className="footer-heading" id="footer-legal-heading">
            Jogi információk
          </h2>
          <ul className="footer-links">
            {LEGAL_LINKS.map((link) => (
              <li key={link.href}>
                <Link data-testid={link.testId} href={link.href}>
                  {link.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>

      <div className="footer-bottom">
        <p className="footer-copyright" data-testid="footer-copyright">
          © 2026 Túri Csaba. Minden jog fenntartva.
        </p>
      </div>
    </footer>
  );
}
