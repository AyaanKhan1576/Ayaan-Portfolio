/**
 * Module: QuestLog.tsx
 * Description: Memory Log navigation for the room. Lists every portfolio
 * section, marks the ones already opened and shows overall progress.
 */
import { useState } from "react";
import type { SectionId } from "../types";

const labels: Record<SectionId, string> = {
  intro: "Intro",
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

const logOrder: SectionId[] = ["about", "contact", "resume", "education", "experience", "featured", "skills", "projects", "media"];

export function QuestLog({
  discovered,
  onMobileOpenChange,
  onOpenSection,
}: {
  discovered: SectionId[];
  onMobileOpenChange?: (open: boolean) => void;
  onOpenSection: (section: SectionId) => void;
}) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const foundCount = logOrder.filter((section) => discovered.includes(section)).length;
  const complete = foundCount === logOrder.length;

  function setMobileDrawerOpen(open: boolean) {
    setMobileOpen(open);
    onMobileOpenChange?.(open);
  }

  return (
    <>
      {mobileOpen ? <button aria-label="Close Memory Log" className="quest-log-backdrop" onClick={() => setMobileDrawerOpen(false)} type="button" /> : null}
      <aside aria-label="Memory Log" className={`quest-log unlocked ${mobileOpen ? "mobile-open" : ""}`}>
        <button
          aria-expanded={mobileOpen}
          className="quest-log-toggle"
          onClick={() => setMobileDrawerOpen(!mobileOpen)}
          type="button"
        >
          <span>Log</span>
          <span className="quest-log-toggle-count">{foundCount}/{logOrder.length}</span>
        </button>
        <div className="quest-log-head">
          <p className="pixel-label">Memory Log</p>
          <p className={complete ? "quest-log-progress complete" : "quest-log-progress"} aria-live="polite">
            {foundCount} / {logOrder.length}
          </p>
        </div>
        <div className="quest-log-meter" aria-hidden="true">
          <span style={{ transform: `scaleX(${foundCount / logOrder.length})` }} />
        </div>
        <div className="quest-log-items">
          {logOrder.map((section) => {
            const visited = discovered.includes(section);
            return (
              <button
                aria-label={visited ? `${labels[section]} (visited)` : labels[section]}
                className={visited ? "found visited" : "found"}
                key={section}
                onClick={() => {
                  onOpenSection(section);
                  setMobileDrawerOpen(false);
                }}
                type="button"
              >
                <span className="quest-log-dot" aria-hidden="true" />
                <span>{labels[section]}</span>
              </button>
            );
          })}
        </div>
      </aside>
    </>
  );
}
