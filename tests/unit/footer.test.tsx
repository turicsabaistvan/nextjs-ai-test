import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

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

function renderFooter(): string {
  return renderToStaticMarkup(
    <LanguageProvider>
      <Footer />
    </LanguageProvider>,
  );
}

function findLink(html: string, testId: string): string {
  const match = html.match(
    new RegExp(`<a[^>]*data-testid="${testId}"[^>]*>[^<]*</a>`),
  );

  if (!match) {
    throw new Error(`Footer link "${testId}" was not rendered.`);
  }

  return match[0];
}

describe("Footer", () => {
  it("renders the footer landmark", () => {
    const html = renderFooter();

    expect(html).toMatch(/^<footer[^>]*data-testid="main-footer"/);
  });

  it("renders the brand column with the specialist description", () => {
    const html = renderFooter();

    expect(html).toContain("Túri Csaba");
    expect(html).toContain(
      "QA Test Automation, DevOps &amp; AI Automation Specialist",
    );
    expect(html).toContain("Szeged, Magyarország");
  });

  it("renders the navigation links", () => {
    const html = renderFooter();

    const links = [
      { href: "/", label: "Főoldal", testId: "footer-home" },
      { href: "/rolam", label: "Rólam", testId: "footer-about" },
      { href: "/kapcsolat", label: "Kapcsolat", testId: "footer-contact" },
    ] as const;

    for (const link of links) {
      const anchor = findLink(html, link.testId);

      expect(anchor).toContain(`href="${link.href}"`);
      expect(anchor).toContain(link.label);
    }
  });

  it("links to the Impresszum page", () => {
    const anchor = findLink(renderFooter(), "footer-impresszum");

    expect(anchor).toContain('href="/impresszum"');
    expect(anchor).toContain("Impresszum");
  });

  it("links to the privacy policy page", () => {
    const anchor = findLink(renderFooter(), "footer-privacy");

    expect(anchor).toContain('href="/adatvedelem"');
    expect(anchor).toContain("Adatkezelési tájékoztató");
  });

  it("renders the copyright notice", () => {
    const html = renderFooter();

    expect(html).toContain('data-testid="footer-copyright"');
    expect(html).toContain("© 2026 Túri Csaba");
    expect(html).toContain("Minden jog fenntartva.");
  });

  it("renders a control to re-open the cookie settings", () => {
    const html = renderFooter();

    expect(html).toContain('data-testid="cookie-settings"');
    expect(html).toContain("Sütik beállításai");
  });
});
