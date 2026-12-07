/**
 * Module: useMotion.ts
 * Description: Lightweight, dependency-free motion helpers for the professional pages:
 * scroll reveal, scroll-linked progress, scrolled state, and reduced-motion detection.
 * All helpers degrade to static content when the user prefers reduced motion.
 */
import type { RefObject } from "react";
import { useEffect, useState } from "react";

const REDUCED_MOTION_QUERY = "(prefers-reduced-motion: reduce)";

/**
 * Returns whether the user has requested reduced motion.
 *
 * Returns
 * -------
 * boolean
 *     True when motion should be suppressed.
 */
export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && window.matchMedia(REDUCED_MOTION_QUERY).matches;
}

/**
 * Reveals every `[data-reveal]` element inside the root once it scrolls into view by
 * adding the `is-visible` class. Re-scans whenever a dependency changes so newly
 * mounted elements (for example after filtering) are picked up.
 *
 * Parameters
 * ----------
 * rootRef : RefObject<HTMLElement | null>
 *     Container to scan.
 * deps : readonly unknown[]
 *     Values that should trigger a re-scan.
 */
export function useReveal(rootRef: RefObject<HTMLElement | null>, deps: readonly unknown[] = []): void {
  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const targets = Array.from(root.querySelectorAll<HTMLElement>("[data-reveal]:not(.is-visible)"));

    if (prefersReducedMotion() || !("IntersectionObserver" in window)) {
      targets.forEach((target) => target.classList.add("is-visible"));
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          entry.target.classList.add("is-visible");
          observer.unobserve(entry.target);
        });
      },
      { rootMargin: "0px 0px -8% 0px", threshold: 0.08 },
    );
    targets.forEach((target) => observer.observe(target));
    return () => observer.disconnect();
  }, deps);
}

/**
 * Writes a 0..1 scroll progress value to a CSS custom property on the element.
 *
 * Parameters
 * ----------
 * ref : RefObject<HTMLElement | null>
 *     Element that receives the property.
 * mode : "enter" | "leave"
 *     "enter": 0 when the element's top reaches the viewport bottom, 1 when it nears the top.
 *     "leave": 0 at page top, 1 after scrolling the element's own height out of view.
 * property : string
 *     CSS custom property name to write.
 */
export function useScrollProgress(
  ref: RefObject<HTMLElement | null>,
  mode: "enter" | "leave" = "enter",
  property = "--progress",
): void {
  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    if (prefersReducedMotion()) {
      element.style.setProperty(property, mode === "enter" ? "1" : "0");
      return;
    }

    let frame = 0;
    const update = () => {
      frame = 0;
      const rect = element.getBoundingClientRect();
      const viewport = window.innerHeight || 1;
      const raw = mode === "enter"
        ? (viewport - rect.top) / (viewport * 0.8)
        : -rect.top / Math.max(rect.height * 0.75, 1);
      element.style.setProperty(property, Math.min(1, Math.max(0, raw)).toFixed(3));
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, [ref, mode, property]);
}

/**
 * Tracks whether the window has scrolled past a threshold.
 *
 * Parameters
 * ----------
 * threshold : number
 *     Scroll offset in pixels.
 *
 * Returns
 * -------
 * boolean
 *     True once scrollY exceeds the threshold.
 */
export function useScrolled(threshold = 24): boolean {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(window.scrollY > threshold);
    update();
    window.addEventListener("scroll", update, { passive: true });
    return () => window.removeEventListener("scroll", update);
  }, [threshold]);
  return scrolled;
}
