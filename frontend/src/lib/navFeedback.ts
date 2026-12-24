/**
 * Module: navFeedback.ts
 * Description: Haptic feedback for the professional page's section index and company tabs.
 *
 * Android uses navigator.vibrate once the page has been touched. iPhone Safari (iOS 18+)
 * has no vibrate API, but toggling a native switch inside a tap produces a system haptic,
 * so taps get one there. Desktops have no motor and get none.
 */
import { prefersReducedMotion } from "../hooks/useMotion";

let switchLabel: HTMLLabelElement | null = null;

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
