/**
 * Module: sectionProgress.ts
 * Description: Scroll arithmetic for the professional page's section index: which section
 * is being read, how far through each one the reader is, and the scroll offset that matches
 * a point on the index.
 */

// A section becomes current once its top is 40% of the way down the viewport.
const READING_LINE = 0.4;

export type PageMetrics = {
  /** Section tops in document order, in px from the top of the page. */
  tops: number[];
  viewport: number;
  maxScroll: number;
};

export type Reading = {
  current: number;
  /** 0 to 1 for each section. */
  progress: number[];
};

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/**
 * Scroll offsets at which each section becomes current, followed by the end of the page.
 * Sections too close to the end to reach the reading line are clamped to the last offset.
 */
function boundaries({ tops, viewport, maxScroll }: PageMetrics): number[] {
  const starts = tops.map((top, index) => (index === 0 ? 0 : clamp(top - viewport * READING_LINE, 0, maxScroll)));
  return [...starts, maxScroll];
}

/**
 * Finds the section being read and the progress through every section.
 *
 * Parameters
 * ----------
 * scrollY : number
 *     Current scroll offset. Overscroll past either end is clamped.
 * metrics : PageMetrics
 *     Section positions and page size.
 */
export function measureReading(scrollY: number, metrics: PageMetrics): Reading {
  const edges = boundaries(metrics);
  // Fractional scroll offsets can stop just short of the end, hence the 1px allowance.
  const y = clamp(scrollY, 0, metrics.maxScroll) + 1;
  let current = 0;
  metrics.tops.forEach((_, index) => {
    if (edges[index] <= y) current = index;
  });
  const progress = metrics.tops.map((_, index) => {
    const length = edges[index + 1] - edges[index];
    if (length <= 0) return y >= edges[index] ? 1 : 0;
    return index === 0 && scrollY <= 0 ? 0 : clamp((y - edges[index]) / length, 0, 1);
  });
  return { current, progress };
}

/**
 * Converts a position on the index to a scroll offset.
 *
 * Parameters
 * ----------
 * position : number
 *     Section index plus the fraction through it, for example 2.5 for halfway through the third.
 * metrics : PageMetrics
 *     Section positions and page size.
 */
export function scrollForPosition(position: number, metrics: PageMetrics): number {
  const edges = boundaries(metrics);
  const bounded = clamp(position, 0, metrics.tops.length);
  const index = Math.min(Math.floor(bounded), metrics.tops.length - 1);
  if (index < 0) return 0;
  return edges[index] + (edges[index + 1] - edges[index]) * (bounded - index);
}
