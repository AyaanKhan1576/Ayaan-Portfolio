import { describe, expect, it } from "vitest";
import { measureReading, scrollForPosition } from "./sectionProgress";

// Reading line at 400px; sections become current at scroll 0, 600 and 1600; page ends at 2000.
const metrics = { tops: [0, 1000, 2000], viewport: 1000, maxScroll: 2000 };

describe("measureReading", () => {
  it("starts on the first section with nothing read", () => {
    expect(measureReading(0, metrics)).toEqual({ current: 0, progress: [0, 0, 0] });
  });

  it("makes a section current once it crosses the reading line", () => {
    expect(measureReading(590, metrics).current).toBe(0);
    expect(measureReading(600, metrics).current).toBe(1);
  });

  it("reports earlier sections as read and the current one as partly read", () => {
    const { current, progress } = measureReading(1100, metrics);
    expect(current).toBe(1);
    expect(progress[0]).toBe(1);
    expect(progress[1]).toBeCloseTo(0.5, 1);
    expect(progress[2]).toBe(0);
  });

  it("ends on the last section, fully read, even when it is too short to reach the line", () => {
    const short = { tops: [0, 1000, 2900], viewport: 1000, maxScroll: 2000 };
    expect(measureReading(1900, short).current).toBe(1);
    expect(measureReading(2000, short)).toEqual({ current: 2, progress: [1, 1, 1] });
  });

  it("ignores overscroll", () => {
    expect(measureReading(-80, metrics).current).toBe(0);
    expect(measureReading(2300, metrics).current).toBe(2);
  });

  it("handles a page with no sections", () => {
    expect(measureReading(0, { tops: [], viewport: 1000, maxScroll: 0 })).toEqual({ current: 0, progress: [] });
  });
});

describe("scrollForPosition", () => {
  it("maps whole and fractional positions to scroll offsets", () => {
    expect(scrollForPosition(0, metrics)).toBe(0);
    expect(scrollForPosition(1, metrics)).toBe(600);
    expect(scrollForPosition(1.5, metrics)).toBe(1100);
    expect(scrollForPosition(3, metrics)).toBe(2000);
  });

  it("clamps positions outside the index", () => {
    expect(scrollForPosition(-1, metrics)).toBe(0);
    expect(scrollForPosition(9, metrics)).toBe(2000);
  });
});
