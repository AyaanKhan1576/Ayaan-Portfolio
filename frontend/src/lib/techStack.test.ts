import { describe, expect, it } from "vitest";
import { projects } from "../data/projects";
import { techLogos } from "../data/techStack";
import type { Project } from "../types";
import { dealIntoRows, rankTech } from "./techStack";

const project = (id: string, technologies: string[]) => ({ id, technologies }) as Project;

describe("rankTech", () => {
  it("counts each project once per tool, across alias spellings", () => {
    const ranked = rankTech(
      [{ name: "Spark", logo: "", aliases: ["Apache Spark", "PySpark"] }],
      [project("a", ["PySpark", "Apache Spark"]), project("b", ["pyspark"]), project("c", ["Pandas"])],
    );
    expect(ranked).toEqual([expect.objectContaining({ name: "Spark", projectCount: 2 })]);
  });

  it("drops unused tools and orders by count, keeping input order on ties", () => {
    const ranked = rankTech(
      [
        { name: "A", logo: "", aliases: ["A"] },
        { name: "B", logo: "", aliases: ["B"] },
        { name: "C", logo: "", aliases: ["C"] },
        { name: "Unused", logo: "", aliases: ["Z"] },
      ],
      [project("1", ["B"]), project("2", ["B", "A"]), project("3", ["C"])],
    );
    expect(ranked.map((tech) => tech.name)).toEqual(["B", "A", "C"]);
  });

  it("finds every logo in the real project data, with Python first", () => {
    const ranked = rankTech(techLogos, projects);
    expect(ranked).toHaveLength(techLogos.length);
    expect(ranked[0].name).toBe("Python");
  });
});

describe("dealIntoRows", () => {
  it("deals items into rows in turn", () => {
    expect(dealIntoRows([1, 2, 3, 4, 5], 2)).toEqual([[1, 3, 5], [2, 4]]);
  });
});
