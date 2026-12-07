/**
 * Module: RoomPage.tsx
 * Description: Interactive portfolio route. Hosts the Phaser room, the Memory
 * Log, the dialogue preview, section modals and the first-visit controls hint.
 */
import "@fontsource/ibm-plex-mono/latin-400.css";
import "@fontsource/ibm-plex-mono/latin-500.css";
import "@fontsource/ibm-plex-mono/latin-600.css";
import "../styles/room.css";
import "../styles/room-sections.css";
import { AnimatePresence, MotionConfig } from "framer-motion";
import { ArrowUpRight } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { AudioControls } from "../components/AudioControls";
import { GameRoom } from "../components/GameRoom";
import { MobileControls } from "../components/MobileControls";
import { QuestLog } from "../components/QuestLog";
import { RoomHint } from "../components/RoomHint";
import { RpgDialogue } from "../components/RpgDialogue";
import { RpgModal } from "../components/RpgModal";
import { config } from "../config";
import type { MobileInputState } from "../game/RoomScene";
import { getInteractionPreview, opensPortfolio, type InteractionSource } from "../game/assets/interactionConfig";
import { useAudioSystem } from "../hooks/useAudioSystem";
import { trackEvent } from "../services/analytics";
import { PortfolioContent } from "../sections/PortfolioContent";
import type { RoomObject, SectionId } from "../types";

const DISCOVERED_STORAGE_KEY = "ayaans-room-discovered";
const HINT_STORAGE_KEY = "ayaans-room-hint-seen";
// Keys that count as the visitor's first deliberate action in the room.
const ROOM_ACTION_KEYS = new Set(["w", "a", "s", "d", "e", " ", "arrowup", "arrowdown", "arrowleft", "arrowright"]);
// Grace period so the hint does not vanish the instant a key is touched.
const HINT_DISMISS_DELAY_MS = 1400;

function readDiscovered(): SectionId[] {
  try {
    const stored = localStorage.getItem(DISCOVERED_STORAGE_KEY);
    const parsed: unknown = stored ? JSON.parse(stored) : null;
    return Array.isArray(parsed) ? (parsed as SectionId[]) : ["intro"];
  } catch {
    return ["intro"];
  }
}

export function RoomPage({ onNavigate }: { onNavigate: (path: "/professional" | "/room" | "/") => void }) {
  const [activeSection, setActiveSection] = useState<SectionId | null>(null);
  const [nearbyObject, setNearbyObject] = useState<RoomObject | null>(null);
  const [hoveredObject, setHoveredObject] = useState<RoomObject | null>(null);
  const [mobileInput, setMobileInput] = useState<MobileInputState>({ up: false, down: false, left: false, right: false });
  const [interactSignal, setInteractSignal] = useState(0);
  const [mobileLogOpen, setMobileLogOpen] = useState(false);
  const [discovered, setDiscovered] = useState<SectionId[]>(readDiscovered);
  const [hintVisible, setHintVisible] = useState(() => localStorage.getItem(HINT_STORAGE_KEY) !== "1");
  const hintTimerRef = useRef<number | undefined>(undefined);
  const audio = useAudioSystem(config.enableAudio);

  useEffect(() => {
    localStorage.setItem(DISCOVERED_STORAGE_KEY, JSON.stringify(discovered));
  }, [discovered]);

  useEffect(() => {
    if (nearbyObject) audio.play("prompt");
  }, [audio, nearbyObject]);

  const scheduleHintDismiss = useCallback(() => {
    if (!hintVisible || hintTimerRef.current !== undefined) return;
    hintTimerRef.current = window.setTimeout(() => {
      hintTimerRef.current = undefined;
      setHintVisible(false);
      localStorage.setItem(HINT_STORAGE_KEY, "1");
    }, HINT_DISMISS_DELAY_MS);
  }, [hintVisible]);

  useEffect(() => () => window.clearTimeout(hintTimerRef.current), []);

  const toggleHint = useCallback(() => {
    window.clearTimeout(hintTimerRef.current);
    hintTimerRef.current = undefined;
    setHintVisible((visible) => !visible);
  }, []);

  useEffect(() => {
    if (Object.values(mobileInput).some(Boolean)) scheduleHintDismiss();
  }, [mobileInput, scheduleHintDismiss]);

  const openSection = useCallback((section: SectionId) => {
    setActiveSection(section);
    setDiscovered((current) => (current.includes(section) ? current : [...current, section]));
    audio.play("menuOpen");
    scheduleHintDismiss();
    void trackEvent({ eventType: "section_open", metadata: { section } });
  }, [audio, scheduleHintDismiss]);

  const closeSection = useCallback(() => {
    if (activeSection === "resume" || activeSection === "about") audio.stopSfx();
    audio.play("menuClose");
    setActiveSection(null);
  }, [activeSection, audio]);

  const interact = useCallback((object: RoomObject) => {
    const interactionSounds: Record<string, Parameters<typeof audio.play>[0]> = {
      door: "door",
      piano: "click",
      laptop: "click",
      book: "click",
      ticket: "reward",
      tag: "click",
      watch: "prompt",
      phone: "prompt",
      cat: "cat",
    };

    if (!opensPortfolio(object)) {
      audio.play(interactionSounds[object.object_id] ?? "prompt");
      void trackEvent({
        eventType: "object_interaction",
        metadata: { objectId: object.object_id, displayName: object.display_name },
      });
      return;
    }

    openSection(object.linked_portfolio_section);
    audio.play(interactionSounds[object.object_id] ?? "prompt");
    void trackEvent({
      eventType: "object_interaction",
      metadata: { objectId: object.object_id, displayName: object.display_name },
    });
  }, [audio, openSection]);

  const activePreview = activeSection || mobileLogOpen ? null : nearbyObject ?? hoveredObject;
  const activePreviewSource: InteractionSource | null = nearbyObject ? "nearby" : hoveredObject ? "hover" : null;
  const preview = activePreview && activePreviewSource ? getInteractionPreview(activePreview, activePreviewSource) : null;

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      const key = event.key.toLowerCase();
      if (key === "escape" && activeSection) closeSection();
      if (!activeSection && key === "m" && !event.metaKey && !event.ctrlKey) setActiveSection("intro");
      if (!activeSection && ROOM_ACTION_KEYS.has(key)) scheduleHintDismiss();
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, [activeSection, closeSection, scheduleHintDismiss]);

  const modalContent = activeSection ? <PortfolioContent openSection={openSection} section={activeSection} /> : null;
  const interactionLocked = Boolean(activeSection) || mobileLogOpen;

  return (
    <MotionConfig reducedMotion="user">
    <main className="room-page">
      <header className="room-header">
        <div className="room-title">
          <p className="pixel-label">Playable Portfolio</p>
          <h1>Ayaan&apos;s Room</h1>
        </div>
        <div className="room-header-actions">
          <AudioControls
            audioEnabled={audio.audioEnabled}
            enableAudio={audio.enableAudio}
            enabled={config.enableAudio}
            muted={audio.muted}
            musicMode={audio.musicMode}
            setMuted={audio.setMuted}
            setMusicMode={audio.setMusicMode}
            setVolume={audio.setVolume}
            volume={audio.volume}
          />
          <button
            aria-label={hintVisible ? "Hide controls" : "Show controls"}
            aria-pressed={hintVisible}
            className="room-help-button"
            onClick={toggleHint}
            title={hintVisible ? "Hide controls" : "Show controls"}
            type="button"
          >
            ?
          </button>
          <button className="room-switch-link" onClick={() => onNavigate("/professional")} type="button">
            <span className="room-switch-full">Professional Portfolio</span>
            <span className="room-switch-short">Professional</span>
            <ArrowUpRight aria-hidden="true" size={15} strokeWidth={2.25} />
          </button>
        </div>
      </header>

      <section className="room-layout">
        <QuestLog discovered={discovered} onMobileOpenChange={setMobileLogOpen} onOpenSection={openSection} />
        <div className="game-panel" onPointerDown={scheduleHintDismiss}>
          <GameRoom
            interactSignal={interactSignal}
            interactionLocked={interactionLocked}
            onHoverChange={setHoveredObject}
            mobileInput={mobileInput}
            onInteract={interact}
            onNearbyChange={setNearbyObject}
          />
          <RoomHint visible={hintVisible && !interactionLocked} />
          <MobileControls
            hidden={interactionLocked}
            onInteract={() => setInteractSignal((value) => value + 1)}
            setInput={setMobileInput}
          />
        </div>
      </section>

      <AnimatePresence mode="wait">
        {preview ? (
          <RpgDialogue
            key={`${preview.objectId}-${activePreviewSource ?? "none"}`}
            prompt={preview.prompt}
            text={preview.text}
            title={preview.title}
          />
        ) : null}
      </AnimatePresence>

      <RpgModal onClose={closeSection} section={activeSection}>
        {modalContent}
      </RpgModal>
    </main>
    </MotionConfig>
  );
}
