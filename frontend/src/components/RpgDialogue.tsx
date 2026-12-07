/**
 * Module: RpgDialogue.tsx
 * Description: Bottom dialogue box shown when the player is near, or hovers,
 * a room object. Text is revealed with a typewriter effect. Mount/unmount
 * animation is driven by the parent AnimatePresence.
 */
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../hooks/useMotion";

const TYPE_INTERVAL_MS = 24;

export function RpgDialogue({
  title,
  text,
  prompt,
}: {
  title: string;
  text: string;
  prompt: string;
}) {
  const [visibleCount, setVisibleCount] = useState(() => (prefersReducedMotion() ? text.length : 0));
  const done = visibleCount >= text.length;

  useEffect(() => {
    if (visibleCount >= text.length) return;
    const timer = window.setTimeout(() => setVisibleCount((count) => count + 1), TYPE_INTERVAL_MS);
    return () => window.clearTimeout(timer);
  }, [text.length, visibleCount]);

  if (!title || !text) return null;

  return (
    <motion.div
      animate={{ opacity: 1, x: "-50%", y: 0 }}
      className="rpg-preview"
      exit={{ opacity: 0, x: "-50%", y: 4, transition: { duration: 0.12, ease: "easeIn" } }}
      initial={{ opacity: 0, x: "-50%", y: 10 }}
      transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="rpg-window" role="status" aria-live="polite">
        <div className="rpg-window-content">
          <h2 className="rpg-preview-title">{title}</h2>
          {/* The full line is reserved invisibly so the box never reflows while typing. */}
          <p className="rpg-preview-text" aria-label={text}>
            <span aria-hidden="true">{text.slice(0, visibleCount)}</span>
            <span aria-hidden="true" className="rpg-preview-ghost">{text.slice(visibleCount)}</span>
          </p>
          <p className={done ? "rpg-preview-prompt ready" : "rpg-preview-prompt"}>{prompt}</p>
        </div>
      </div>
    </motion.div>
  );
}
