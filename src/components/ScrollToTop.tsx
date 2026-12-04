"use client";

import { useCallback, useEffect, useState } from "react";

/**
 * The button must stay hidden until the visitor has scrolled a meaningful
 * distance, so it never covers content near the top of the page.
 */
export const SCROLL_TO_TOP_THRESHOLD = 320;

function prefersReducedMotion(): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") {
    return false;
  }

  try {
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  } catch {
    // Some embedded browsers expose `matchMedia` but throw when it is called.
    return false;
  }
}

/**
 * A "back to top" control that is rendered only after the window has been
 * scrolled past {@link SCROLL_TO_TOP_THRESHOLD} pixels.
 *
 * The initial state is `false` on both the server and the first client render,
 * so the static export and the hydrated page agree on the markup. The real
 * scroll position is read in an effect once the listener can be attached,
 * which avoids hydration mismatches and layout shifts.
 */
export default function ScrollToTop() {
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const updateVisibility = () => {
      setIsVisible(window.scrollY > SCROLL_TO_TOP_THRESHOLD);
    };

    updateVisibility();
    window.addEventListener("scroll", updateVisibility, { passive: true });

    return () => {
      window.removeEventListener("scroll", updateVisibility);
    };
  }, []);

  const scrollToTop = useCallback(() => {
    if (typeof window === "undefined") {
      return;
    }

    window.scrollTo({
      top: 0,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, []);

  if (!isVisible) {
    return null;
  }

  return (
    <button
      aria-label="Scroll to top"
      className="scroll-to-top"
      data-testid="scroll-to-top"
      onClick={scrollToTop}
      title="Scroll to top"
      type="button"
    >
      <span aria-hidden="true" className="scroll-to-top-icon">
        ↑
      </span>
    </button>
  );
}
