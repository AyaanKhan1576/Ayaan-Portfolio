/**
 * Module: HeroOrbit.tsx
 * Description: Employers and work domains revolving on two tilted rings around the name
 * in the professional hero. Items in front are larger and brighter; items behind
 * shrink, dim and blur. An item fades out as it nears any line of the hero copy (the
 * anchor and its siblings), so it can pass above and below short lines but never covers
 * text.
 *
 * Positions are written straight to each item's style on every animation frame rather
 * than through React state, to avoid re-rendering the hero 60 times a second. The loop
 * runs only while the hero is on screen, renders one still frame under reduced motion,
 * and is hidden by CSS below 1200px, where there is no room beside the name. It is
 * decorative (aria-hidden): the same companies are listed in the Experience section.
 */
import type { RefObject } from "react";
import { useEffect, useRef } from "react";
import { domains, employers } from "../../data/affiliations";
import { prefersReducedMotion } from "../../hooks/useMotion";

type RingConfig = {
  /** Horizontal and vertical radii in px, before shrinking to fit the hero. */
  rx: number;
  ry: number;
  /** Vertical lean in px at the ring's ends; opposite leans keep the rings' ends apart. */
  tilt: number;
  /** Radians per second; negative turns the other way. */
  speed: number;
  /** Scale and opacity of the whole ring, so outer rings recede. */
  weight: number;
};

const RINGS: RingConfig[] = [
  // Employers ride the widest ring, which spends the most time clear of the copy.
  { rx: 620, ry: 120, tilt: 0, speed: 0.045, weight: 1 },
  { rx: 560, ry: 195, tilt: 60, speed: -0.035, weight: 0.9 },
];
const WIDEST_RX = Math.max(...RINGS.map((ring) => ring.rx));
// Space between an item's centre and the hero's side edge: the section index (about 140px)
// plus half of a wide item.
const SIDE_GUTTER_PX = 230;
// Gap kept around each line of copy, and the distance over which items fade back in.
const TEXT_PADDING_PX = 14;
const FADE_PX = 48;
// Copy shifts as it animates in; re-measure it every this many frames.
const REMEASURE_FRAMES = 30;

type Box = { left: number; top: number; right: number; bottom: number };

/** Chebyshev gap between two boxes; 0 when they overlap. */
function gapBetween(a: Box, b: Box): number {
  const dx = Math.max(b.left - a.right, a.left - b.right, 0);
  const dy = Math.max(b.top - a.bottom, a.top - b.bottom, 0);
  return Math.max(dx, dy);
}

export function HeroOrbit({ anchorRef }: { anchorRef: RefObject<HTMLElement | null> }) {
  const rootRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const root = rootRef.current;
    const anchor = anchorRef.current;
    if (!root || !anchor) return undefined;

    const rings = Array.from(root.querySelectorAll<HTMLElement>(".pf-orbit-ring")).map((element, index) => ({
      element,
      items: Array.from(element.children) as HTMLElement[],
      config: RINGS[index],
    }));

    const copyLines = anchor.parentElement ? Array.from(anchor.parentElement.children) : [anchor];
    const itemSizes = new Map<HTMLElement, { width: number; height: number }>();
    let centerX = 0;
    let centerY = 0;
    let fit = 1;
    let obstacles: Box[] = [];
    let frame = 0;
    let framesSinceMeasure = 0;
    let running = false;

    const measure = () => {
      const rootBox = root.getBoundingClientRect();
      const anchorBox = anchor.getBoundingClientRect();
      centerX = rootBox.width / 2;
      centerY = anchorBox.top - rootBox.top + anchorBox.height / 2;
      // Narrower heroes shrink every ring by the same factor, so the rings keep their spacing.
      fit = Math.min(1, Math.max(0, rootBox.width / 2 - SIDE_GUTTER_PX) / WIDEST_RX);
      obstacles = copyLines.map((line) => {
        const box = line.getBoundingClientRect();
        return {
          left: box.left - rootBox.left - TEXT_PADDING_PX,
          top: box.top - rootBox.top - TEXT_PADDING_PX,
          right: box.right - rootBox.left + TEXT_PADDING_PX,
          bottom: box.bottom - rootBox.top + TEXT_PADDING_PX,
        };
      });
      // Layout sizes ignore transforms, so these are the items' unscaled sizes.
      rings.forEach(({ items }) => items.forEach((item) => itemSizes.set(item, { width: item.offsetWidth, height: item.offsetHeight })));
      framesSinceMeasure = 0;
    };

    const draw = (timeMs: number) => {
      const seconds = timeMs / 1000;
      rings.forEach(({ element, items, config }) => {
        element.style.top = `${centerY}px`;
        const rx = config.rx * fit;
        items.forEach((item, index) => {
          const angle = (index / items.length) * Math.PI * 2 + seconds * config.speed;
          const x = Math.cos(angle) * rx;
          const y = Math.sin(angle) * config.ry + Math.cos(angle) * config.tilt;
          // 0 at the back of the ring, 1 at the front.
          const depth = (Math.sin(angle) + 1) / 2;
          const scale = (0.6 + depth * 0.5) * config.weight;
          const size = itemSizes.get(item) ?? { width: 0, height: 0 };
          const halfWidth = (size.width * scale) / 2;
          const halfHeight = (size.height * scale) / 2;
          const box = { left: centerX + x - halfWidth, right: centerX + x + halfWidth, top: centerY + y - halfHeight, bottom: centerY + y + halfHeight };
          const gap = obstacles.reduce((nearest, obstacle) => Math.min(nearest, gapBetween(box, obstacle)), Infinity);
          const clear = Math.min(1, gap / FADE_PX);
          item.style.transform = `translate3d(-50%, -50%, 0) translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${scale.toFixed(3)})`;
          item.style.opacity = ((0.1 + depth * 0.9) * config.weight * clear).toFixed(3);
          item.style.filter = depth < 0.35 ? `blur(${((0.35 - depth) * 4).toFixed(2)}px)` : "none";
          // Where rings cross, the nearer item draws on top.
          item.style.zIndex = String(Math.round(depth * 100));
        });
      });
    };

    const tick = (timeMs: number) => {
      framesSinceMeasure += 1;
      if (framesSinceMeasure >= REMEASURE_FRAMES) measure();
      draw(timeMs);
      if (running) frame = window.requestAnimationFrame(tick);
    };

    const start = () => {
      if (running || prefersReducedMotion()) return;
      running = true;
      frame = window.requestAnimationFrame(tick);
    };

    const stop = () => {
      running = false;
      window.cancelAnimationFrame(frame);
    };

    measure();
    draw(0);

    // Run only while the hero is visible; this also stops it while CSS hides the orbit.
    const visibility = new IntersectionObserver(([entry]) => (entry.isIntersecting ? start() : stop()));
    visibility.observe(root);

    // Fonts and the hero's own entrance change the name's box after mount.
    const resize = new ResizeObserver(() => {
      measure();
      if (!running) draw(0);
    });
    resize.observe(root);
    resize.observe(anchor);

    return () => {
      stop();
      visibility.disconnect();
      resize.disconnect();
    };
  }, [anchorRef]);

  return (
    <div aria-hidden="true" className="pf-orbit" ref={rootRef}>
      {/* One stacking context for all rings, so items from different rings layer by depth. */}
      <div className="pf-orbit-stage">
        <div className="pf-orbit-ring">
          {employers.map((employer) => (
            <span className="pf-orbit-item pf-orbit-employer" key={employer.name}>
              <img alt="" decoding="async" src={employer.logo} />
              {employer.shortName}
            </span>
          ))}
        </div>
        <div className="pf-orbit-ring">
          {domains.map((domain) => (
            <span className="pf-orbit-item pf-orbit-domain" key={domain}>{domain}</span>
          ))}
        </div>
      </div>
    </div>
  );
}
