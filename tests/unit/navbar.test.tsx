import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { beforeEach, describe, expect, it, vi } from "vitest";

import Navbar from "@/components/Navbar";
import { LanguageProvider } from "@/context/LanguageContext";
import { ThemeProvider } from "@/context/ThemeContext";

const pathnameMock = vi.hoisted(() => ({ current: "/" }));

vi.mock("next/navigation", () => ({
  usePathname: () => pathnameMock.current,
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

function renderAt(pathname: string): string {
  pathnameMock.current = pathname;
  return renderToStaticMarkup(
    <LanguageProvider>
      <ThemeProvider>
        <Navbar />
      </ThemeProvider>
    </LanguageProvider>,
  );
}

function findLink(html: string, testId: string): string {
  const match = html.match(
    new RegExp(`<a[^>]*data-testid="${testId}"[^>]*>[^<]*</a>`),
  );

  if (!match) {
    throw new Error(`Navigation link "${testId}" was not rendered.`);
  }

  return match[0];
}

const LINKS = [
  { href: "/", label: "Főoldal", testId: "nav-home" },
  { href: "/rolam", label: "Rólam", testId: "nav-about" },
  { href: "/kapcsolat", label: "Kapcsolat", testId: "nav-contact" },
] as const;

describe("Navbar", () => {
  beforeEach(() => {
    pathnameMock.current = "/";
  });

  it("renders the primary navigation landmark", () => {
    const html = renderAt("/");

    expect(html).toContain('data-testid="main-nav"');
    expect(html).toContain('aria-label="Primary navigation"');
  });

  it("renders every navigation link with its label and href", () => {
    const html = renderAt("/");

    for (const link of LINKS) {
      const anchor = findLink(html, link.testId);

      expect(anchor).toContain(`href="${link.href}"`);
      expect(anchor).toContain(link.label);
    }
  });

  it("marks only the current route with aria-current=page", () => {
    const html = renderAt("/rolam");

    expect(findLink(html, "nav-about")).toContain('aria-current="page"');
    expect(findLink(html, "nav-home")).not.toContain('aria-current="page"');
    expect(findLink(html, "nav-contact")).not.toContain('aria-current="page"');
  });

  it("marks the home link when the root route is active", () => {
    const html = renderAt("/");

    expect(findLink(html, "nav-home")).toContain('aria-current="page"');
    expect(findLink(html, "nav-about")).not.toContain('aria-current="page"');
  });

  it("renders a collapsed mobile menu toggle by default", () => {
    const html = renderAt("/");

    expect(html).toMatch(/<button[^>]*aria-expanded="false"[^>]*>/);
    expect(html).toContain('data-testid="nav-toggle"');
    expect(html).toMatch(/data-testid="nav-mobile-menu"[^>]*hidden/);
  });
});
