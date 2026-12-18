/**
 * Module: techStack.ts
 * Description: Orders the projects page's tech logos by how many projects use each tool,
 * and splits them into rows for the rolling strips.
 */
import type { TechLogo } from "../data/techStack";
import type { Project } from "../types";

export type RankedTech = TechLogo & { projectCount: number };

/**
 * Counts the projects that use each tool and returns the tools most used first.
 *
 * Parameters
 * ----------
 * logos : TechLogo[]
 *     Candidate tools with the `technologies` spellings they stand for.
 * projects : Project[]
 *     Projects whose `technologies` lists are counted.
 *
 * Returns
 * -------
 * RankedTech[]
 *     Tools used by at least one project, by descending count; ties keep the input order.
 */
export function rankTech(logos: TechLogo[], projects: Project[]): RankedTech[] {
  const ranked = logos.map((tech, index) => {
    const aliases = new Set(tech.aliases.map((alias) => alias.toLowerCase()));
    const projectCount = projects.filter((project) =>
      project.technologies.some((name) => aliases.has(name.toLowerCase())),
    ).length;
    return { tech: { ...tech, projectCount }, index };
  });
  return ranked
    .filter(({ tech }) => tech.projectCount > 0)
    .sort((a, b) => b.tech.projectCount - a.tech.projectCount || a.index - b.index)
    .map(({ tech }) => tech);
}

/**
 * Deals items into rows in turn (first to row 0, second to row 1, ...), so every row
 * starts with some of the most used tools.
 */
export function dealIntoRows<T>(items: T[], rowCount: number): T[][] {
  const rows: T[][] = Array.from({ length: Math.max(1, rowCount) }, () => []);
  items.forEach((item, index) => rows[index % rows.length].push(item));
  return rows;
}
