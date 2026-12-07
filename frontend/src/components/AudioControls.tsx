/**
 * Module: AudioControls.tsx
 * Description: Compact room audio control. Mute toggle, volume slider and a
 * track button that opens a small popover listing the available music modes.
 */
import { AnimatePresence, motion } from "framer-motion";
import { Check, ChevronDown, Volume2, VolumeX } from "lucide-react";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { availableMusicModes, type MusicMode } from "../hooks/useAudioSystem";

export function AudioControls({
  enabled,
  audioEnabled,
  muted,
  volume,
  musicMode,
  enableAudio,
  setMuted,
  setVolume,
  setMusicMode,
}: {
  enabled: boolean;
  audioEnabled: boolean;
  muted: boolean;
  volume: number;
  musicMode: MusicMode;
  enableAudio: () => void;
  setMuted: (value: boolean) => void;
  setVolume: (value: number) => void;
  setMusicMode: (value: MusicMode) => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement | null>(null);

  // Close the track popover on outside pointer or Escape so it never traps focus over the room.
  useEffect(() => {
    if (!menuOpen) return;
    const handlePointer = (event: PointerEvent) => {
      if (rootRef.current && !rootRef.current.contains(event.target as Node)) setMenuOpen(false);
    };
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        event.stopPropagation();
        setMenuOpen(false);
      }
    };
    window.addEventListener("pointerdown", handlePointer);
    window.addEventListener("keydown", handleKey, true);
    return () => {
      window.removeEventListener("pointerdown", handlePointer);
      window.removeEventListener("keydown", handleKey, true);
    };
  }, [menuOpen]);

  if (!enabled) return null;

  const soundOn = audioEnabled && !muted;
  const currentTrack = availableMusicModes.find((mode) => mode.id === musicMode) ?? availableMusicModes[0];

  const activateAudio = () => {
    if (!audioEnabled) enableAudio();
    if (muted) setMuted(false);
  };

  const changeVolume = (value: number) => {
    activateAudio();
    setVolume(value);
  };

  const selectTrack = (mode: MusicMode) => {
    setMusicMode(mode);
    activateAudio();
    setMenuOpen(false);
  };

  return (
    <div className="audio-card" ref={rootRef}>
      <button
        aria-label={soundOn ? "Mute sound" : "Enable sound"}
        aria-pressed={soundOn}
        className="audio-toggle"
        onClick={() => (audioEnabled ? setMuted(!muted) : enableAudio())}
        title={soundOn ? "Mute sound" : "Enable sound"}
        type="button"
      >
        {soundOn ? <Volume2 size={16} strokeWidth={2} /> : <VolumeX size={16} strokeWidth={2} />}
      </button>
      <input
        aria-label="Volume"
        className="audio-volume"
        max="0.45"
        min="0"
        onChange={(event) => changeVolume(Number(event.target.value))}
        onPointerDown={activateAudio}
        step="0.01"
        style={{ "--fill": `${(volume / 0.45) * 100}%` } as CSSProperties}
        type="range"
        value={volume}
      />
      {availableMusicModes.length > 1 ? (
        <div className="audio-track">
          <button
            aria-expanded={menuOpen}
            aria-haspopup="listbox"
            className="audio-track-button"
            onClick={() => setMenuOpen((open) => !open)}
            type="button"
          >
            <span className={soundOn ? "audio-eq playing" : "audio-eq"} aria-hidden="true">
              <i /><i /><i />
            </span>
            <span className="audio-track-label">{currentTrack?.label ?? "Music"}</span>
            <ChevronDown aria-hidden="true" className="audio-track-chevron" size={14} strokeWidth={2} />
          </button>
          <AnimatePresence>
            {menuOpen ? (
              <motion.ul
                animate={{ opacity: 1, y: 0 }}
                aria-label="Music"
                className="audio-menu"
                exit={{ opacity: 0, y: -4 }}
                initial={{ opacity: 0, y: -6 }}
                role="listbox"
                transition={{ duration: 0.16, ease: [0.22, 1, 0.36, 1] }}
              >
                <li className="audio-menu-label" role="presentation">Music</li>
                {availableMusicModes.map((mode) => (
                  <li key={mode.id} role="presentation">
                    <button
                      aria-selected={musicMode === mode.id}
                      className={musicMode === mode.id ? "selected" : ""}
                      onClick={() => selectTrack(mode.id)}
                      role="option"
                      type="button"
                    >
                      <span>{mode.label}</span>
                      {musicMode === mode.id ? <Check aria-hidden="true" size={14} strokeWidth={2.25} /> : null}
                    </button>
                  </li>
                ))}
              </motion.ul>
            ) : null}
          </AnimatePresence>
        </div>
      ) : null}
    </div>
  );
}
