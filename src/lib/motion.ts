import type { CSSProperties } from "react";

/**
 * The reveal vocabulary shared by the marketing pages and the CSS layer in
 * `globals.css`.
 *
 * - `hero` / `hero-pop`: time-based entrance animations that play on first
 *   paint (the hero is above the fold).
 * - `up` / `scale` / `clip` / `fade`: scroll-triggered reveals driven by
 *   `ScrollReveal` (IntersectionObserver) with a CSS fallback that keeps the
 *   content visible when JavaScript never runs.
 */
export type RevealVariant =
  | "hero"
  | "hero-pop"
  | "up"
  | "scale"
  | "clip"
  | "fade";

export interface RevealAttributes {
  "data-reveal": RevealVariant;
  style?: CSSProperties;
}

/**
 * Returns the `data-reveal` attribute plus an optional stagger delay.
 *
 * The delay is exposed as a CSS custom property so the same markup works for
 * the time-based hero animation and the interactive scroll reveal.
 */
export function reveal(
  variant: RevealVariant = "up",
  delayMs = 0,
): RevealAttributes {
  return {
    "data-reveal": variant,
    style:
      delayMs > 0
        ? ({ "--reveal-delay": `${delayMs}ms` } as CSSProperties)
        : undefined,
  };
}
