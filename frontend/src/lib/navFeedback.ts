/**
 * Module: navFeedback.ts
 * Description: Sound and haptic feedback for the professional page's section ruler and
 * company tabs.
 *
 * Sound: selecting a section or company plays the room's SYS_select sound. Scrolling and
 * hovering are silent.
 *
 * Haptics: Android uses navigator.vibrate once the page has been touched. iPhone Safari
 * (iOS 18+) has no vibrate API, but toggling a native switch inside a tap produces a
 * system haptic, so taps get one there. Desktops have no motor and get none.
 */
import { config } from "../config";
import { prefersReducedMotion } from "../hooks/useMotion";

const STORAGE_KEY = "ruler-sound";
const SELECT_SOUND_URL = "/assets/audio/sound_effects/UI/SYS_select.ogg";

let selectAudio: HTMLAudioElement | null = null;
let enabled = readStoredPreference();
let switchLabel: HTMLLabelElement | null = null;

function readStoredPreference(): boolean {
  if (!config.enableAudio) return false;
  try {
    return window.localStorage.getItem(STORAGE_KEY) !== "off";
  } catch {
    // Storage can be blocked (private mode, embedded frames); sound then defaults to on.
    return true;
  }
}

export const navSound = {
  get enabled(): boolean {
    return enabled;
  },

  /** Flips sound on or off and remembers the choice. Returns the new state. */
  toggle(): boolean {
    enabled = !enabled;
    try {
      window.localStorage.setItem(STORAGE_KEY, enabled ? "on" : "off");
    } catch {
      // Not persisted; the choice still holds for this visit.
    }
    return enabled;
  },

  /** The room's select sound, for clicks on a section or a company. */
  select(): void {
    if (!enabled) return;
    try {
      selectAudio ??= new Audio(SELECT_SOUND_URL);
      selectAudio.volume = 0.28;
      selectAudio.currentTime = 0;
      selectAudio.play().catch(() => {
        // Playback refused before the first gesture; nothing to do.
      });
    } catch {
      // Audio element unsupported; stay silent.
    }
  },
};

/**
 * Registers the hidden iOS switch used for tap haptics. The label must be in the DOM and
 * wrap an `<input type="checkbox" switch>`.
 */
export function registerHapticSwitch(label: HTMLLabelElement | null): void {
  switchLabel = label;
}

/**
 * Gives a short haptic pulse where the device supports one.
 *
 * Parameters
 * ----------
 * durationMs : number
 *     Vibration length on Android.
 * fromTap : boolean
 *     True inside a tap handler; only then can iOS produce its switch haptic.
 */
export function hapticPulse(durationMs: number, fromTap = false): void {
  if (prefersReducedMotion()) return;
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } }).userActivation;
  const touched = !activation || activation.hasBeenActive;
  if (typeof navigator.vibrate === "function") {
    if (touched && window.matchMedia("(pointer: coarse)").matches) navigator.vibrate(durationMs);
    return;
  }
  if (fromTap) switchLabel?.click();
}
