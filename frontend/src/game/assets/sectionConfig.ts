/**
 * Module: sectionConfig.ts
 * Description: Single source for portfolio section labels, Memory Log order and
 * the in-world line each section window opens with.
 */
import type { SectionId } from "../../types";
import { getInteractionPreview } from "./interactionConfig";
import { roomObjects } from "./objectConfig";

export const SECTION_LABELS: Record<SectionId, string> = {
  intro: "A small room between projects",
  about: "About Me",
  contact: "Contact",
  resume: "Resume",
  education: "Education",
  experience: "Experience",
  featured: "Featured Projects",
  skills: "Skills",
  projects: "All Projects",
  media: "Leadership & Honors",
  fluff: "Fluff",
};

/** Order of the Memory Log; also used to number section windows. */
export const MEMORY_LOG_ORDER: SectionId[] = ["about", "contact", "resume", "education", "experience", "featured", "skills", "projects", "media"];

const FALLBACK_LINES: Partial<Record<SectionId, string>> = {
  intro: "you wake up in a quiet little room.",
};

/** The flavour line of the room object linked to a section, reused as the window's epigraph. */
export function getSectionLine(section: SectionId): string | null {
  const object = roomObjects.find((item) => item.linked_portfolio_section === section);
  if (!object) return FALLBACK_LINES[section] ?? null;
  return getInteractionPreview(object, "nearby").text;
}
