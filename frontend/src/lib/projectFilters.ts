/**
 * Module: projectFilters.ts
 * Description: Project category filters and text helpers shared by the
 * professional home page and the project archive page.
 */
import type { Project } from "../types";

export type ProjectFilter = "All" | "AI/ML" | "Computer Vision" | "RAG" | "AI Agents" | "Backend" | "DevOps" | "Data Science";

export const projectFilters: ProjectFilter[] = ["All", "AI/ML", "Computer Vision", "RAG", "AI Agents", "Backend", "DevOps", "Data Science"];

const categoryMatchers: Record<ProjectFilter, string[]> = {
  All: [],
  "AI/ML": ["AI", "ML", "NLP", "GenAI", "Generative", "Translation", "Audio", "Classical AI", "Distributed ML"],
  "Computer Vision": ["Computer Vision", "Vision", "CycleGAN", "Image", "Pose", "Plant"],
  RAG: ["RAG", "Retrieval"],
  "AI Agents": ["Agent", "Agentic", "Simulation", "Control"],
  Backend: ["Backend", "Fullstack", "Microservices", "Flask", "FastAPI", "Node", "REST"],
  DevOps: ["DevOps", "Cloud", "Kubernetes", "Docker", "AWS", "Terraform"],
  "Data Science": ["Data", "Analytics", "Streaming", "Kafka", "Spark", "MapReduce", "Big Data"],
};

// Keyword matching over-includes a few projects; these are excluded explicitly per category.
const projectFilterExclusions: Partial<Record<ProjectFilter, string[]>> = {
  "AI/ML": ["hotel-booking-microservices"],
  "Computer Vision": ["real-time-crime-analytics", "nyc-taxi-kafka", "multimodal-pdf-rag"],
};

/**
 * Returns whether a project belongs to the given filter category.
 *
 * Parameters
 * ----------
 * project : Project
 *     Project to test.
 * filter : ProjectFilter
 *     Category to match against.
 *
 * Returns
 * -------
 * boolean
 *     True when the project's tags, technologies, title, or summary match the category.
 */
export function projectMatches(project: Project, filter: ProjectFilter): boolean {
  if (filter === "All") return true;
  if (projectFilterExclusions[filter]?.includes(project.id)) return false;
  const haystack = [...project.tags, ...project.technologies, project.title, project.short_description].join(" ").toLowerCase();
  return categoryMatchers[filter].some((keyword) => haystack.includes(keyword.toLowerCase()));
}

/**
 * Repairs known mis-encoded company names in data strings.
 *
 * Parameters
 * ----------
 * value : string
 *     Raw text that may contain a mojibake variant of "sïParadigm".
 *
 * Returns
 * -------
 * string
 *     Text with the company name restored.
 */
export function displayText(value: string): string {
  return value
    .replace("sÃ¯Paradigm", "sïParadigm")
    .replace("sÃƒÂ¯Paradigm", "sïParadigm")
    .replace("sÃƒÆ’Ã‚Â¯Paradigm", "sïParadigm");
}
