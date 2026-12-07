"use client";

/**
 * Small helpers every effect in lib/effects/ uses. Copy this file with any
 * effect you take.
 */

import { useEffect, useState, useSyncExternalStore, type RefObject } from "react";
export { useContainerWidth } from "../pretext/hooks";

export const DEFAULT_FONT_FAMILY = "Georgia, 'Times New Roman', serif";

export const clamp = (value: number, min: number, max: number) =>
  Math.min(max, Math.max(min, value));

/** Canvas and CSS font shorthand, e.g. `500 32px Georgia, serif`. */
export function fontString(
  sizePx: number,
  family: string = DEFAULT_FONT_FAMILY,
  weight: number | string = 400,
  style: "normal" | "italic" = "normal"
): string {
  return `${style === "italic" ? "italic " : ""}${weight} ${sizePx}px ${family}`;
}

const loading = new Map<string, Promise<void>>();

function loadFont(font: string): Promise<void> {
  let p = loading.get(font);
  if (!p) {
    const load = document.fonts
      .load(font)
      .then(() => document.fonts.ready)
      .then(() => undefined);
    // Never block an effect forever on a font that fails to load.
    const timeout = new Promise<void>((resolve) => setTimeout(resolve, 4000));
    p = Promise.race([load, timeout]);
    loading.set(font, p);
  }
  return p;
}

/**
 * True once `font` (a canvas font shorthand) is loaded. pretext caches glyph
 * widths per font, so measuring before this is true caches the fallback
 * font's widths and the line breaks come out wrong.
 */
export function useFontLoaded(font: string): boolean {
  const [loaded, setLoaded] = useState<string | null>(null);
  useEffect(() => {
    let alive = true;
    loadFont(font).then(() => {
      if (alive) setLoaded(font);
    });
    return () => {
      alive = false;
    };
  }, [font]);
  return loaded === font;
}

const REDUCED = "(prefers-reduced-motion: reduce)";

export function useReducedMotion(): boolean {
  return useSyncExternalStore(
    (notify) => {
      const query = window.matchMedia(REDUCED);
      query.addEventListener("change", notify);
      return () => query.removeEventListener("change", notify);
    },
    () => window.matchMedia(REDUCED).matches,
    () => false
  );
}

/** True while the element is within `rootMargin` of the viewport. */
export function useInView(ref: RefObject<HTMLElement | null>, rootMargin = "80px"): boolean {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), {
      rootMargin,
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
