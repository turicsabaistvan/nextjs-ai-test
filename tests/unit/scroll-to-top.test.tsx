// @vitest-environment jsdom

import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ScrollToTop, {
  SCROLL_TO_TOP_THRESHOLD,
} from "@/components/ScrollToTop";

let scrollPosition = 0;

function setScrollPosition(value: number): void {
  scrollPosition = value;
}

function dispatchScroll(): void {
  act(() => {
    window.dispatchEvent(new Event("scroll"));
  });
}

describe("ScrollToTop", () => {
  beforeEach(() => {
    scrollPosition = 0;
    Object.defineProperty(window, "scrollY", {
      configurable: true,
      get: () => scrollPosition,
    });
    vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  });

  afterEach(() => {
    cleanup();
    vi.restoreAllMocks();
  });

  it("stays hidden near the top of the page", () => {
    render(<ScrollToTop />);

    expect(screen.queryByTestId("scroll-to-top")).toBeNull();

    setScrollPosition(SCROLL_TO_TOP_THRESHOLD - 1);
    dispatchScroll();

    expect(screen.queryByTestId("scroll-to-top")).toBeNull();
  });

  it("appears once the page is scrolled past the threshold", () => {
    render(<ScrollToTop />);

    setScrollPosition(SCROLL_TO_TOP_THRESHOLD + 100);
    dispatchScroll();

    const button = screen.getByTestId("scroll-to-top");
    expect(button).toBeTruthy();
    expect(button.getAttribute("aria-label")).toBe("Scroll to top");
    expect(button.getAttribute("type")).toBe("button");
  });

  it("uses the current scroll position on mount", () => {
    setScrollPosition(SCROLL_TO_TOP_THRESHOLD + 100);

    render(<ScrollToTop />);

    expect(screen.getByTestId("scroll-to-top")).toBeTruthy();
  });

  it("hides again when the visitor scrolls back to the top", () => {
    render(<ScrollToTop />);

    setScrollPosition(SCROLL_TO_TOP_THRESHOLD + 100);
    dispatchScroll();
    expect(screen.getByTestId("scroll-to-top")).toBeTruthy();

    setScrollPosition(0);
    dispatchScroll();

    expect(screen.queryByTestId("scroll-to-top")).toBeNull();
  });

  it("scrolls smoothly to the top when clicked", () => {
    render(<ScrollToTop />);

    setScrollPosition(SCROLL_TO_TOP_THRESHOLD + 100);
    dispatchScroll();
    fireEvent.click(screen.getByTestId("scroll-to-top"));

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "smooth",
    });
  });

  it("respects prefers-reduced-motion when scrolling", () => {
    Object.defineProperty(window, "matchMedia", {
      configurable: true,
      writable: true,
      value: vi.fn().mockImplementation((query: string) => ({
        matches: query === "(prefers-reduced-motion: reduce)",
        media: query,
        onchange: null,
        addEventListener: vi.fn(),
        removeEventListener: vi.fn(),
        addListener: vi.fn(),
        removeListener: vi.fn(),
        dispatchEvent: vi.fn(),
      })),
    });

    render(<ScrollToTop />);

    setScrollPosition(SCROLL_TO_TOP_THRESHOLD + 100);
    dispatchScroll();
    fireEvent.click(screen.getByTestId("scroll-to-top"));

    expect(window.scrollTo).toHaveBeenCalledWith({
      top: 0,
      behavior: "auto",
    });
  });

  it("stops listening for scroll events after unmount", () => {
    const removeListener = vi.spyOn(window, "removeEventListener");
    const { unmount } = render(<ScrollToTop />);

    unmount();

    expect(removeListener).toHaveBeenCalledWith("scroll", expect.any(Function));
  });
});
