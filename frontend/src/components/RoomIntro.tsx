/**
 * Module: RoomIntro.tsx
 * Description: Opening screen for the interactive room. Shows at once (it lives in
 * the main bundle), types the room's first line under a hanging bulb, and switches
 * the light on and fades away once the Phaser scene reports it has drawn. It covers
 * the room's load time and never holds the visitor longer than the load needs, apart
 * from a short minimum so it does not read as a flicker.
 */
import "../styles/room-intro.css";
import { useCallback, useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "../hooks/useMotion";
import { loadRoomFont, onRoomReady } from "../services/roomLoader";

const INTRO_LINE = "you wake up in a quiet little room.";
const SEEN_THIS_SESSION_KEY = "ayaans-room-intro-seen";
const TYPE_START_DELAY_MS = 120;
// Longest the line waits for the handwritten font before typing in the fallback face.
const FONT_WAIT_MS = 450;
const TYPE_INTERVAL_MS = 28;
const MIN_VISIBLE_MS = 1000;
const MIN_VISIBLE_REPEAT_MS = 450;
const LIGHT_ON_MS = 380;
const FADE_OUT_MS = 480;
// If the scene never reports ready (a failed asset, an old browser), do not trap the visitor.
const READY_TIMEOUT_MS = 12000;

type IntroPhase = "dark" | "lit" | "leaving";

function readSeenThisSession() {
  try {
    return sessionStorage.getItem(SEEN_THIS_SESSION_KEY) === "1";
  } catch {
    return false;
  }
}

export function RoomIntro({ onDone }: { onDone: () => void }) {
  const [repeatVisit] = useState(readSeenThisSession);
  const [reducedMotion] = useState(prefersReducedMotion);
  const instant = reducedMotion || repeatVisit;
  const [typed, setTyped] = useState(instant ? INTRO_LINE.length : 0);
  const [ready, setReady] = useState(false);
  const [minElapsed, setMinElapsed] = useState(false);
  const [skipped, setSkipped] = useState(false);
  const [phase, setPhase] = useState<IntroPhase>("dark");
  const [fontReady, setFontReady] = useState(false);
  const mountedAt = useRef(performance.now());
  const doneRef = useRef(onDone);

  useEffect(() => {
    doneRef.current = onDone;
  }, [onDone]);

  const typingDone = typed >= INTRO_LINE.length;

  useEffect(() => {
    try {
      sessionStorage.setItem(SEEN_THIS_SESSION_KEY, "1");
    } catch {
      // Storage can be unavailable in private modes; the intro still works without it.
    }
    let active = true;
    void loadRoomFont(FONT_WAIT_MS).then(() => {
      if (active) setFontReady(true);
    });
    const stopListening = onRoomReady(mountedAt.current, () => setReady(true));
    const minTimer = window.setTimeout(() => setMinElapsed(true), repeatVisit ? MIN_VISIBLE_REPEAT_MS : MIN_VISIBLE_MS);
    const failsafe = window.setTimeout(() => setReady(true), READY_TIMEOUT_MS);
    return () => {
      active = false;
      stopListening();
      window.clearTimeout(minTimer);
      window.clearTimeout(failsafe);
    };
  }, [repeatVisit]);

  useEffect(() => {
    if (typingDone || !fontReady) return;
    const timer = window.setTimeout(
      () => setTyped((count) => count + 1),
      typed === 0 ? TYPE_START_DELAY_MS : TYPE_INTERVAL_MS,
    );
    return () => window.clearTimeout(timer);
  }, [fontReady, typed, typingDone]);

  // Lights on once the line is written and the room is ready; a skip only waits for readiness.
  useEffect(() => {
    if (phase !== "dark" || !ready) return;
    if (!skipped && !(typingDone && minElapsed)) return;
    setPhase("lit");
  }, [minElapsed, phase, ready, skipped, typingDone]);

  useEffect(() => {
    if (phase === "lit") {
      const timer = window.setTimeout(() => setPhase("leaving"), reducedMotion || skipped ? 0 : LIGHT_ON_MS);
      return () => window.clearTimeout(timer);
    }
    if (phase === "leaving") {
      const timer = window.setTimeout(() => doneRef.current(), reducedMotion ? 120 : FADE_OUT_MS);
      return () => window.clearTimeout(timer);
    }
    return undefined;
  }, [phase, reducedMotion, skipped]);

  const skip = useCallback(() => {
    setTyped(INTRO_LINE.length);
    setSkipped(true);
  }, []);

  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;
      skip();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [skip]);

  const waiting = typingDone && !ready && (minElapsed || skipped);

  return (
    <div
      aria-busy={phase === "dark"}
      className={`room-intro is-${phase}${reducedMotion ? " is-reduced" : ""}`}
      onPointerDown={skip}
      role="status"
    >
      <div aria-hidden="true" className="room-intro-light">
        <span className="room-intro-glow" />
        <img alt="" className="room-intro-bulb" draggable={false} src="/assets/sprites/lightbulb.png" />
      </div>

      <div className="room-intro-copy">
        <p className="room-intro-kicker">Ayaan&apos;s Room</p>
        <p className={`room-intro-line${fontReady ? " is-ready" : ""}`}>
          <span className="visually-hidden">{INTRO_LINE}</span>
          <span aria-hidden="true">
            {INTRO_LINE.slice(0, typed)}
            <span className="room-intro-ghost">{INTRO_LINE.slice(typed)}</span>
          </span>
        </p>
        <p aria-hidden="true" className={`room-intro-wait${waiting ? " is-on" : ""}`}>
          <span />
          <span />
          <span />
        </p>
      </div>

      <button className="room-intro-skip" onClick={skip} type="button">
        Skip <kbd>any key</kbd>
      </button>
    </div>
  );
}
