import { describe, expect, it } from "vitest";
import { optimizedImages } from "../data/optimizedImages";
import { imageCandidates, imageSize } from "./imageSources";

const table = {
  "/assets/projects/a b.png": { src: "/media/optimized/projects/a-b.webp", width: 1600, height: 900 },
};

describe("imageCandidates", () => {
  it("tries the optimized copy before the original", () => {
    expect(imageCandidates("/assets/projects/a b.png", table)).toEqual(["/media/optimized/projects/a-b.webp", "/assets/projects/a b.png"]);
  });

  it("falls back to the original alone when no copy exists", () => {
    expect(imageCandidates("/media/portrait.jpg", table)).toEqual(["/media/portrait.jpg"]);
  });

  it("returns nothing for an empty source", () => {
    expect(imageCandidates("", table)).toEqual([]);
  });

  it("maps every generated entry to a distinct webp file outside the game asset folder", () => {
    const outputs = Object.values(optimizedImages).map((entry) => entry.src);
    expect(outputs.length).toBeGreaterThan(0);
    expect(new Set(outputs).size).toBe(outputs.length);
    for (const output of outputs) {
      expect(output).toMatch(/^\/media\/optimized\/.+\.webp$/);
    }
  });
});

describe("imageSize", () => {
  it("reports intrinsic size for known images only", () => {
    expect(imageSize("/assets/projects/a b.png", table)).toEqual({ width: 1600, height: 900 });
    expect(imageSize("/unknown.png", table)).toBeUndefined();
  });
});
