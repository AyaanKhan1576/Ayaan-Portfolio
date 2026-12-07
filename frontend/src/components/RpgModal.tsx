/**
 * Module: RpgModal.tsx
 * Description: Section window opened from the room or the Memory Log.
 * Clicking the dimmed backdrop or pressing Esc (handled by RoomPage) closes it.
 */
import { AnimatePresence, motion } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import type { SectionId } from "../types";

const titles: Record<SectionId, string> = {
  intro: "A small room between projects",
  about: "About Me",
  skills: "Skills",
  featured: "Featured Projects",
  projects: "All Projects",
  media: "Leadership and Honors",
  education: "Education",
  experience: "Experience",
  resume: "Resume",
  contact: "Contact",
  fluff: "Fluff",
};

const windowTransition = { type: "spring", stiffness: 420, damping: 36, mass: 0.9 } as const;

export function RpgModal({
  section,
  children,
  onClose,
}: {
  section: SectionId | null;
  children: ReactNode;
  onClose: () => void;
}) {
  const windowRef = useRef<HTMLDivElement | null>(null);
  const bodyRef = useRef<HTMLDivElement | null>(null);

  // Move focus into the window when it opens or switches section, and reset scroll for the new content.
  useEffect(() => {
    if (!section) return;
    bodyRef.current?.scrollTo({ top: 0 });
    windowRef.current?.focus({ preventScroll: true });
  }, [section]);

  return (
    <AnimatePresence>
      {section ? (
        <motion.div
          animate={{ opacity: 1 }}
          className="rpg-overlay rpg-modal"
          exit={{ opacity: 0, transition: { duration: 0.16 } }}
          initial={{ opacity: 0 }}
          onPointerDown={(event) => {
            if (event.target === event.currentTarget) onClose();
          }}
          transition={{ duration: 0.2 }}
        >
          <motion.div
            animate={{ y: 0, scale: 1, opacity: 1 }}
            aria-labelledby="rpg-modal-title"
            aria-modal="true"
            className={`rpg-window ${section === "resume" ? "rpg-window-resume" : ""}`}
            ref={windowRef}
            tabIndex={-1}
            exit={{ y: 8, scale: 0.985, opacity: 0, transition: { duration: 0.14, ease: "easeIn" } }}
            initial={{ y: 16, scale: 0.97, opacity: 0 }}
            role="dialog"
            transition={windowTransition}
          >
            <div className="rpg-window-header">
              <div>
                <p className="pixel-label">Ayaan&apos;s Room</p>
                <h2 id="rpg-modal-title">{titles[section]}</h2>
              </div>
              <button aria-label="Close" className="pixel-icon-button" onClick={onClose} title="Close (Esc)" type="button">
                <X size={18} strokeWidth={2} />
              </button>
            </div>
            <div className="rpg-window-body" ref={bodyRef}>{children}</div>
          </motion.div>
        </motion.div>
      ) : null}
    </AnimatePresence>
  );
}
