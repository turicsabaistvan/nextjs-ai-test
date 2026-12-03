// @vitest-environment jsdom

import type { ReactNode } from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import HomeContent from "@/components/pages/HomeContent";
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

function renderHome() {
  return render(
    <LanguageProvider>
      <HomeContent databaseState="connected" itemCount={3} />
    </LanguageProvider>,
  );
}

describe("HomeContent", () => {
  afterEach(() => {
    cleanup();
  });

  it("renders the hero with the expected heading and status", () => {
    renderHome();

    expect(screen.getByTestId("app-heading").textContent).toBe("Túri Csaba");
    expect(screen.getByTestId("hero-eyebrow").textContent).toBe(
      "Üdvözlöm, a nevem",
    );
    expect(screen.getByTestId("health-link").textContent).toContain(
      "API állapot: 3 rekord",
    );
  });

  it("renders every redesigned homepage section", () => {
    renderHome();

    for (const testId of [
      "home-metrics",
      "home-logos",
      "home-services",
      "home-process",
      "home-work",
      "home-testimonial",
      "home-faq",
      "home-contact",
    ]) {
      expect(screen.getByTestId(testId)).toBeTruthy();
    }
  });

  it("renders the service cards with their stable test ids", () => {
    renderHome();

    for (const testId of [
      "expertise-test-automation",
      "expertise-devops",
      "expertise-ai",
      "expertise-audit",
    ]) {
      expect(screen.getByTestId(testId)).toBeTruthy();
    }
  });

  it("opens one FAQ answer at a time", () => {
    renderHome();

    const firstToggle = screen.getByTestId("faq-toggle-0");
    const secondToggle = screen.getByTestId("faq-toggle-1");
    const firstPanel = screen.getByTestId("faq-panel-0");
    const secondPanel = screen.getByTestId("faq-panel-1");

    expect(firstToggle.getAttribute("aria-expanded")).toBe("true");
    expect(firstPanel.hasAttribute("hidden")).toBe(false);
    expect(secondToggle.getAttribute("aria-expanded")).toBe("false");
    expect(secondPanel.hasAttribute("hidden")).toBe(true);

    fireEvent.click(secondToggle);

    expect(secondToggle.getAttribute("aria-expanded")).toBe("true");
    expect(secondPanel.hasAttribute("hidden")).toBe(false);
    expect(firstToggle.getAttribute("aria-expanded")).toBe("false");
    expect(firstPanel.hasAttribute("hidden")).toBe(true);
  });

  it("points the primary calls to action at the contact section", () => {
    renderHome();

    expect(screen.getByTestId("cta-contact").getAttribute("href")).toBe(
      "#contact",
    );
    expect(screen.getByTestId("cta-contact-panel").getAttribute("href")).toBe(
      "#contact",
    );
    expect(screen.getByTestId("home-contact")).toHaveProperty("id", "contact");
  });
});
