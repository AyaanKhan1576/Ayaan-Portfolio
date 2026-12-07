/**
 * Module: RpgDialogue.tsx
 * Description: In-world text box shown when the player is near, or hovers,
 * a room object. A name tab sits on a paper card; the line types out and an
 * input prompt appears once it finishes. Mount/unmount animation is driven by
 * the parent AnimatePresence.
 */
import { motion } from "framer-motion";
import { useEffect, useState } from "react";
import { prefersReducedMotion } from "../hooks/useMotion";

const TYPE_INTERVAL_MS = 26;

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
  const usesKey = /^press e/i.test(prompt);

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
      exit={{ opacity: 0, x: "-50%", y: 6, transition: { duration: 0.12, ease: "easeIn" } }}
      initial={{ opacity: 0, x: "-50%", y: 12 }}
      transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
    >
      <div className="dlg" role="status" aria-live="polite">
        <motion.p
          animate={{ opacity: 1, x: 0 }}
          className="dlg-name"
          initial={{ opacity: 0, x: -6 }}
          transition={{ duration: 0.2, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
        >
          {title}
        </motion.p>
        {/* The full line is reserved invisibly so the box never reflows while typing. */}
        <p className="dlg-text" aria-label={text}>
          <span aria-hidden="true">{text.slice(0, visibleCount)}</span>
          <span aria-hidden="true" className="dlg-ghost">{text.slice(visibleCount)}</span>
        </p>
        <p className={done ? "dlg-prompt ready" : "dlg-prompt"}>
          {usesKey ? (
            <>
              <kbd>E</kbd>
              <span>open</span>
            </>
          ) : (
            <span>{prompt.toLowerCase()}</span>
          )}
          <span aria-hidden="true" className="dlg-caret" />
        </p>
      </div>
    </motion.div>
  );
}
