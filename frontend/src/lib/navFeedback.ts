/**
 * Module: navFeedback.ts
 * Description: Sound and haptic feedback for the professional page's section ruler and
 * company tabs.
 *
 * Sound: ruler ticks and section detents are synthesised with Web Audio, so no files are
 * fetched for them; selecting a section or company reuses the room's SYS_select sound.
 * Nothing plays on hover. Browsers allow audio only after the first click, key press,
 * touch or wheel, so the page stays silent until then.
 *
 * Haptics: Android uses navigator.vibrate once the page has been touched. iPhone Safari
 * (iOS 18+) has no vibrate API, but toggling a native switch inside a tap produces a
 * system haptic, so taps get one there. Desktops have no motor and get none.
 */
import { config } from "../config";
import { prefersReducedMotion } from "../hooks/useMotion";

const STORAGE_KEY = "ruler-sound";
const SELECT_SOUND_URL = "/assets/audio/sound_effects/UI/SYS_select.ogg";
const TICK_MIN_GAP_MS = 28;
// C major pentatonic, rising along the page so deeper sections sound higher.
const DETENT_NOTES = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.51];
const UNLOCK_EVENTS = ["pointerdown", "keydown", "touchstart", "wheel"] as const;

type AudioContextConstructor = typeof AudioContext;

let context: AudioContext | null = null;
let noise: AudioBuffer | null = null;
let selectAudio: HTMLAudioElement | null = null;
let lastTickAt = 0;
let enabled = readStoredPreference();
let unlockListening = false;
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

function unlock(): void {
  if (context) {
    if (context.state === "suspended") void context.resume();
    return;
  }
  const Constructor: AudioContextConstructor | undefined =
    window.AudioContext ?? (window as unknown as { webkitAudioContext?: AudioContextConstructor }).webkitAudioContext;
  if (!Constructor) return;
  try {
    context = new Constructor();
    // A 30 ms burst of decaying noise, reused for every tick's click.
    noise = context.createBuffer(1, Math.floor(context.sampleRate * 0.03), context.sampleRate);
    const samples = noise.getChannelData(0);
    for (let index = 0; index < samples.length; index += 1) {
      samples[index] = (Math.random() * 2 - 1) * (1 - index / samples.length) ** 3;
    }
  } catch (error) {
    console.warn("Navigation sounds unavailable", error);
    context = null;
  }
}

/** Starts listening for the first user gesture so audio can be unlocked. Safe to call repeatedly. */
export function listenForAudioUnlock(): void {
  if (unlockListening || typeof window === "undefined") return;
  unlockListening = true;
  UNLOCK_EVENTS.forEach((type) => window.addEventListener(type, unlock, { passive: true }));
}

function ready(): AudioContext | null {
  return enabled && context && context.state === "running" ? context : null;
}

function envelope(gain: GainNode, start: number, peak: number, decay: number): void {
  gain.gain.setValueAtTime(0.0001, start);
  gain.gain.exponentialRampToValueAtTime(peak, start + 0.002);
  gain.gain.exponentialRampToValueAtTime(0.0001, start + decay);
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

  /**
   * A ratchet click with a short pitched body. Pitch climbs with `progress` (0..1 through
   * the current section), so scrolling feels like winding toward the next stop.
   */
  tick(progress: number): void {
    const ctx = ready();
    if (!ctx || !noise) return;
    const now = performance.now();
    if (now - lastTickAt < TICK_MIN_GAP_MS) return;
    lastTickAt = now;

    const start = ctx.currentTime;
    const source = ctx.createBufferSource();
    const highpass = ctx.createBiquadFilter();
    const clickGain = ctx.createGain();
    source.buffer = noise;
    highpass.type = "highpass";
    highpass.frequency.value = 2200;
    envelope(clickGain, start, 0.16, 0.018);
    source.connect(highpass).connect(clickGain).connect(ctx.destination);
    source.start(start);
    source.stop(start + 0.03);

    const body = ctx.createOscillator();
    const bodyGain = ctx.createGain();
    body.type = "triangle";
    body.frequency.value = 1500 + 500 * progress + Math.random() * 40;
    envelope(bodyGain, start, 0.05, 0.03);
    body.connect(bodyGain).connect(ctx.destination);
    body.start(start);
    body.stop(start + 0.04);
  },

  /** A soft thud plus a pitched pluck; `index` picks the note, higher for later sections. */
  detent(index: number): void {
    const ctx = ready();
    if (!ctx) return;
    const start = ctx.currentTime;

    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = "sine";
    thud.frequency.setValueAtTime(170, start);
    thud.frequency.exponentialRampToValueAtTime(80, start + 0.07);
    envelope(thudGain, start, 0.14, 0.09);
    thud.connect(thudGain).connect(ctx.destination);
    thud.start(start);
    thud.stop(start + 0.1);

    const note = DETENT_NOTES[Math.max(0, Math.min(DETENT_NOTES.length - 1, index))];
    const partials: Array<[number, OscillatorType, number, number]> = [
      [note, "triangle", 0.055, 0.32],
      [note * 2, "sine", 0.015, 0.16],
    ];
    partials.forEach(([frequency, type, peak, decay]) => {
      const oscillator = ctx.createOscillator();
      const gain = ctx.createGain();
      oscillator.type = type;
      oscillator.frequency.value = frequency;
      envelope(gain, start + 0.01, peak, decay + 0.01);
      oscillator.connect(gain).connect(ctx.destination);
      oscillator.start(start);
      oscillator.stop(start + decay + 0.05);
    });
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
