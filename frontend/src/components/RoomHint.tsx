/**
 * Module: RoomHint.tsx
 * Description: First-visit controls hint for the room. Visibility is owned by
 * RoomPage; this component only renders the desktop and touch variants and
 * animates in and out.
 */
import { AnimatePresence, motion } from "framer-motion";

const desktopRows: Array<{ keys: string[]; action: string }> = [
  { keys: ["W", "A", "S", "D"], action: "Move" },
  { keys: ["E"], action: "Interact" },
  { keys: ["M"], action: "Intro" },
  { keys: ["Esc"], action: "Close" },
];

export function RoomHint({ visible }: { visible: boolean }) {
  return (
    <AnimatePresence>
      {visible ? (
        <motion.aside
          animate={{ opacity: 1, y: 0 }}
          aria-label="How to explore"
          className="room-hint"
          exit={{ opacity: 0, y: 6, transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] } }}
          initial={{ opacity: 0, y: 8 }}
          transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
        >
          <p className="pixel-label">How to explore</p>
          <ul className="room-hint-rows desktop-hint">
            {desktopRows.map((row) => (
              <li key={row.action}>
                <span className="room-hint-keys">
                  {row.keys.map((key) => <kbd key={key}>{key}</kbd>)}
                </span>
                <span>{row.action}</span>
              </li>
            ))}
          </ul>
          <p className="room-hint-note desktop-hint">Objects can also be clicked.</p>
          <ul className="room-hint-rows mobile-hint">
            <li>Use the pad to walk around</li>
            <li>Tap an object, tap again to open</li>
            <li>Log lists every section</li>
          </ul>
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
