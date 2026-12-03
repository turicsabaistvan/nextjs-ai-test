// @vitest-environment jsdom

import { cleanup, render } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";

import ScrollReveal from "@/components/ScrollReveal";
import { reveal } from "@/lib/motion";

vi.mock("next/navigation", () => ({
  usePathname: () => "/",
}));

type ObserverCallback = (
  entries: Array<{ isIntersecting: boolean; target: Element }>,
  observer: MockIntersectionObserver,
) => void;

class MockIntersectionObserver {
  static last: MockIntersectionObserver | null = null;

  readonly disconnect = vi.fn();
  readonly observe = vi.fn();
  readonly unobserve = vi.fn();
  readonly root = null;
  readonly rootMargin = "0px";
  readonly thresholds = [0];

  private readonly callback: ObserverCallback;

  constructor(callback: ObserverCallback) {
    this.callback = callback;
    MockIntersectionObserver.last = this;
  }

  takeRecords(): [] {
    return [];
  }

  trigger(target: Element, isIntersecting = true): void {
    this.callback([{ isIntersecting, target }], this);
  }
}

function scrollRevealFixture() {
  return render(
    <>
      <div data-reveal="up" data-testid="scroll-target" />
      <div data-reveal="hero" data-testid="hero-target" />
      <ScrollReveal />
    </>,
  );
}

describe("reveal", () => {
  it("returns the reveal variant without a style when there is no delay", () => {
    expect(reveal("up")).toEqual({ "data-reveal": "up", style: undefined });
  });

  it("exposes the stagger delay as a CSS custom property", () => {
    const attributes = reveal("scale", 180);

    expect(attributes["data-reveal"]).toBe("scale");
    expect(attributes.style).toEqual({ "--reveal-delay": "180ms" });
  });
});

describe("ScrollReveal", () => {
  afterEach(() => {
    cleanup();
    MockIntersectionObserver.last = null;
    vi.unstubAllGlobals();
  });

  it("reveals everything when IntersectionObserver is unavailable", () => {
    const { getByTestId } = scrollRevealFixture();

    expect(getByTestId("scroll-target").dataset.revealState).toBe("visible");
  });

  it("observes off-screen elements until they intersect", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      MockIntersectionObserver as unknown as typeof IntersectionObserver,
    );

    const { getByTestId } = scrollRevealFixture();
    const target = getByTestId("scroll-target");
    const observer = MockIntersectionObserver.last;

    expect(observer).not.toBeNull();
    expect(target.dataset.revealState).toBeUndefined();
    expect(observer?.observe).toHaveBeenCalledWith(target);
    // Hero elements animate through CSS and are never observed.
    expect(observer?.observe).not.toHaveBeenCalledWith(
      getByTestId("hero-target"),
    );

    observer?.trigger(target);
    expect(target.dataset.revealState).toBe("visible");
    expect(observer?.unobserve).toHaveBeenCalledWith(target);
  });

  it("ignores observer entries that are not intersecting", () => {
    vi.stubGlobal(
      "IntersectionObserver",
      MockIntersectionObserver as unknown as typeof IntersectionObserver,
    );

    const { getByTestId } = scrollRevealFixture();
    const target = getByTestId("scroll-target");
    const observer = MockIntersectionObserver.last;

    observer?.trigger(target, false);

    expect(target.dataset.revealState).toBeUndefined();
    expect(observer?.unobserve).not.toHaveBeenCalled();
  });
});
