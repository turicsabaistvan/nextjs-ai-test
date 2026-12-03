"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

const REVEAL_SELECTOR = "[data-reveal]";
const HERO_VARIANTS = new Set(["hero", "hero-pop"]);

/**
 * Progressive-enhancement scroll reveals.
 *
 * The CSS animations are armed by `@media (scripting: enabled)` at first
 * paint, so server-rendered content is always visible when JavaScript is
 * unavailable. This component marks elements as they enter the viewport so
 * their paused scroll animation can play.
 *
 * Elements already in the initial viewport are revealed immediately (so the
 * page never appears empty after hydration), and environments without
 * IntersectionObserver fall back to revealing everything.
 */
export default function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    const elements = Array.from(
      document.querySelectorAll<HTMLElement>(REVEAL_SELECTOR),
    );
    const scrollElements = elements.filter(
      (element) => !HERO_VARIANTS.has(element.dataset.reveal ?? ""),
    );

    const revealElement = (element: Element) => {
      (element as HTMLElement).dataset.revealState = "visible";
    };

    if (typeof IntersectionObserver === "undefined") {
      scrollElements.forEach(revealElement);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            continue;
          }

          revealElement(entry.target);
          observer.unobserve(entry.target);
        }
      },
      {
        rootMargin: "0px 0px -6% 0px",
        threshold: 0.08,
      },
    );

    const viewportHeight =
      window.innerHeight || document.documentElement.clientHeight;

    for (const element of scrollElements) {
      const rect = element.getBoundingClientRect();

      // Already on screen after hydration: run the entrance animation now
      // rather than waiting for a scroll that may never happen.
      if (rect.top < viewportHeight * 0.94 && rect.bottom > 0) {
        revealElement(element);
      } else {
        observer.observe(element);
      }
    }

    return () => {
      observer.disconnect();
    };
  }, [pathname]);

  return null;
}
