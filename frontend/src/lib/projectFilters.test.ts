import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { displayText, projectFilters, projectMatches } from "./projectFilters";

describe("projectMatches", () => {
  it("matches every project for the All filter", () => {
    expect(projects.every((project) => projectMatches(project, "All"))).toBe(true);
  });

  it("returns a non-empty subset for each category filter", () => {
    for (const filter of projectFilters) {
      const matched = projects.filter((project) => projectMatches(project, filter));
      expect(matched.length).toBeGreaterThan(0);
      expect(matched.length).toBeLessThanOrEqual(projects.length);
    }
  });

  it("honours explicit category exclusions", () => {
    const excluded = projects.find((project) => project.id === "multimodal-pdf-rag");
    if (excluded) expect(projectMatches(excluded, "Computer Vision")).toBe(false);
  });
});

describe("displayText", () => {
  it("restores the mis-encoded company name", () => {
    expect(displayText("Intern - sÃ¯Paradigm")).toBe("Intern - sïParadigm");
  });
});
