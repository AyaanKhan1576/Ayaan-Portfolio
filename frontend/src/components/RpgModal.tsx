/**
 * Module: RpgModal.tsx
 * Description: "Memory page" window opened from a room object or the Memory
 * Log. It unfolds like an in-game menu, carries the memory's number, a
 * handwritten title and the object's line as an epigraph. Clicking the dimmed
 * backdrop or pressing Esc (handled by RoomPage) closes it.
 */
import { AnimatePresence, motion, useIsPresent } from "framer-motion";
import { X } from "lucide-react";
import { useEffect, useRef, type ReactNode } from "react";
import { getSectionLine, MEMORY_LOG_ORDER, SECTION_LABELS } from "../game/assets/sectionConfig";
import type { SectionId } from "../types";

const unfold = [0.65, 0, 0.35, 1] as const;
const settle = [0.22, 1, 0.36, 1] as const;

function memoryNumber(section: SectionId): string | null {
  const index = MEMORY_LOG_ORDER.indexOf(section);
  if (index < 0) return null;
  const pad = (value: number) => String(value).padStart(2, "0");
  return `${pad(index + 1)} / ${pad(MEMORY_LOG_ORDER.length)}`;
}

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

  const number = section ? memoryNumber(section) : null;
  const line = section ? getSectionLine(section) : null;

  return (
    <AnimatePresence>
      {section ? (
        <ModalOverlay onClose={onClose}>
          <motion.div
            animate={{ scaleY: 1, opacity: 1 }}
            aria-labelledby="rpg-modal-title"
            aria-modal="true"
            className={`rpg-window mem-window mem-window-${section}`}
            exit={{ scaleY: 0.02, opacity: 0, transition: { duration: 0.2, ease: unfold } }}
            initial={{ scaleY: 0.02, opacity: 0.6 }}
            ref={windowRef}
            role="dialog"
            tabIndex={-1}
            transition={{ duration: 0.3, ease: unfold }}
          >
            <motion.div
              animate={{ opacity: 1, y: 0 }}
              className="mem-window-inner"
              exit={{ opacity: 0, transition: { duration: 0.08 } }}
              initial={{ opacity: 0, y: 6 }}
              key={section}
              transition={{ duration: 0.28, delay: 0.2, ease: settle }}
            >
              <header className="mem-window-header">
                <div className="mem-window-heading">
                  <p className="mem-window-kicker">
                    <span>Memory</span>
                    {number ? <span className="mem-window-number">{number}</span> : null}
                  </p>
                  <h2 id="rpg-modal-title">{SECTION_LABELS[section]}</h2>
                  {line ? <p className="mem-window-line">&ldquo;{line}&rdquo;</p> : null}
                </div>
                <button aria-label="Close" className="mem-close" onClick={onClose} title="Close (Esc)" type="button">
                  <kbd>Esc</kbd>
                  <X aria-hidden="true" size={16} strokeWidth={2.25} />
                </button>
              </header>
              <div className="mem-window-body" ref={bodyRef}>{children}</div>
            </motion.div>
          </motion.div>
        </ModalOverlay>
      ) : null}
    </AnimatePresence>
  );
}

/**
 * Dimmed backdrop. While it fades out it stops taking pointer events, so a
 * click on the Memory Log during the close animation reaches the log.
 */
function ModalOverlay({ children, onClose }: { children: ReactNode; onClose: () => void }) {
  const isPresent = useIsPresent();
  return (
    <motion.div
      animate={{ opacity: 1 }}
      className="rpg-overlay rpg-modal"
      exit={{ opacity: 0, transition: { duration: 0.18, delay: 0.06 } }}
      initial={{ opacity: 0 }}
      onPointerDown={(event) => {
        if (isPresent && event.target === event.currentTarget) onClose();
      }}
      style={{ pointerEvents: isPresent ? "auto" : "none" }}
      transition={{ duration: 0.2 }}
    >
      {children}
    </motion.div>
  );
}
