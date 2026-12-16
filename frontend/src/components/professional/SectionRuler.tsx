/**
 * Module: SectionRuler.tsx
 * Description: The professional page's section navigation, drawn as a ruler to the scale
 * of the page. Its length is the page's scroll range, each section's long tick sits where
 * that section becomes current, and a short tick marks every step of scrolling, so feedback
 * comes at an even rhythm like the notches of a scroll wheel, with stronger detents at each
 * section. On desktops it is a vertical rail on the left; below 860px it becomes a strip
 * under the navigation bar that can be dragged to scrub through the page.
 *
 * Sections opt in with a `data-stop="Label"` attribute and an id. Ticks and stops are
 * positioned imperatively from measured section offsets, because they depend on layout and
 * update on every scroll frame; React renders only the static frame.
 */
import { useEffect, useRef, useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { hapticPulse, listenForAudioUnlock, navSound, registerHapticSwitch } from "../../lib/navFeedback";
import { prefersReducedMotion } from "../../hooks/useMotion";

const HORIZONTAL_QUERY = "(max-width: 860px)";
const MIN_STEP_PX = 120;
const MIN_TICK_SPACING_PX = 6;
// A section becomes current once its top is 40% of the way up the viewport.
const CURRENT_AT = 0.4;
const STRIP_HEIGHT = 40;
const MAGNIFY_RADIUS = 26;

/** Restarts a one-shot CSS animation class on an element. */
function replay(element: Element | undefined, className: string): void {
  if (!element) return;
  element.classList.remove(className);
  void (element as HTMLElement).offsetWidth;
  element.classList.add(className);
}

export function SectionRuler() {
  const rulerRef = useRef<HTMLElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const ticksRef = useRef<HTMLDivElement | null>(null);
  const stopsRef = useRef<HTMLDivElement | null>(null);
  const needleRef = useRef<HTMLDivElement | null>(null);
  const countRef = useRef<HTMLSpanElement | null>(null);
  const switchRef = useRef<HTMLLabelElement | null>(null);
  const [soundOn, setSoundOn] = useState(() => navSound.enabled);

  useEffect(() => {
    const ruler = rulerRef.current;
    const track = trackRef.current;
    const tickLayer = ticksRef.current;
    const stopLayer = stopsRef.current;
    const needle = needleRef.current;
    const count = countRef.current;
    if (!ruler || !track || !tickLayer || !stopLayer || !needle || !count) return undefined;

    listenForAudioUnlock();
    registerHapticSwitch(switchRef.current);

    const sections = Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"));
    if (sections.length === 0) return undefined;

    let horizontal = false;
    let length = 400;
    let maxScroll = 1;
    let step = MIN_STEP_PX;
    let stopsAt: number[] = [];
    let ticks: HTMLElement[] = [];
    let allTicks: HTMLElement[] = [];
    let stops: HTMLAnchorElement[] = [];
    let lastTick: number | null = null;
    let lastMajor: number | null = null;
    // Counts scrolls started by the ruler itself, so they do not tick on the way.
    let programmatic = 0;
    let frame = 0;

    const navHeight = () => parseFloat(getComputedStyle(ruler).getPropertyValue("--nav-h")) || 52;
    const toPx = (y: number) => (y / maxScroll) * length + 1;

    const update = () => {
      const y = Math.min(maxScroll, Math.max(0, window.scrollY));
      const needlePx = toPx(y);
      needle.style.setProperty("--np", `${needlePx}px`);

      let major = 0;
      while (major < stopsAt.length - 1 && stopsAt[major + 1] <= y + 1) major += 1;
      const tickIndex = Math.floor(y / step);

      // Ticks near the needle swell a little, like a magnifier passing over the scale.
      allTicks.forEach((tick) => {
        const distance = Math.abs(Number(tick.dataset.px) - needlePx);
        const isMajor = tick.classList.contains("is-major");
        const swell = Math.max(0, 1 - distance / MAGNIFY_RADIUS) * (isMajor ? 6 : 7);
        tick.style.setProperty("--w", `${(isMajor ? 12 : 5) + swell}px`);
        tick.classList.toggle("is-passed", Number(tick.dataset.y) <= y + 1);
      });

      if (lastTick !== null && tickIndex !== lastTick && programmatic === 0) {
        replay(ticks[Math.min(ticks.length - 1, Math.max(tickIndex, 0))], "is-kicked");
        if (major === lastMajor) {
          const span = (stopsAt[major + 1] ?? maxScroll) - stopsAt[major];
          navSound.tick(span > 0 ? (y - stopsAt[major]) / span : 0);
          hapticPulse(5);
        }
      }

      if (major !== lastMajor) {
        stops.forEach((stop, index) => stop.setAttribute("aria-current", index === major ? "location" : "false"));
        count.replaceChildren(sections[major].dataset.stop ?? "", Object.assign(document.createElement("small"), { textContent: `${major + 1}/${sections.length}` }));
        if (lastMajor !== null) {
          replay(needle, "is-settling");
          replay(stops[major], "is-arriving");
          if (programmatic === 0) {
            navSound.detent(major);
            hapticPulse(14);
          }
        }
        lastMajor = major;
      }
      lastTick = tickIndex;

      // The ruler's ink follows the band beneath it; it sits on top, hence elementsFromPoint.
      const probe = horizontal ? [10, navHeight() + STRIP_HEIGHT + 18] : [30, window.innerHeight / 2];
      const band = document
        .elementsFromPoint(probe[0], probe[1])
        .map((node) => node.closest(".pf-band"))
        .find(Boolean);
      ruler.classList.toggle("is-on-light", Boolean(band) && !band?.classList.contains("pf-band-dark"));
    };

    const layout = () => {
      horizontal = window.matchMedia(HORIZONTAL_QUERY).matches;
      length = horizontal ? track.clientWidth - 4 : track.clientHeight;
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      // Keep at least a few pixels between drawn ticks, but never more than one tick per step.
      step = Math.max(MIN_STEP_PX, Math.ceil((maxScroll * MIN_TICK_SPACING_PX) / Math.max(length, 1)));
      stopsAt = sections.map((section, index) => (index === 0 ? 0 : Math.min(maxScroll, section.offsetTop - window.innerHeight * CURRENT_AT)));

      const makeTick = (y: number, major: boolean) => {
        const tick = document.createElement("i");
        tick.className = major ? "pf-ruler-tick is-major" : "pf-ruler-tick";
        tick.dataset.y = String(y);
        tick.dataset.px = String(toPx(y));
        tick.style.setProperty("--p", `${toPx(y)}px`);
        return tick;
      };

      ticks = [];
      for (let y = 0; y <= maxScroll; y += step) {
        const tick = makeTick(y, false);
        // The section's long tick takes this slot.
        if (stopsAt.some((stopY) => Math.abs(stopY - y) < step * 0.5)) tick.style.visibility = "hidden";
        ticks.push(tick);
      }
      const majors = stopsAt.map((y) => makeTick(y, true));
      allTicks = [...ticks, ...majors];
      tickLayer.replaceChildren(...allTicks);

      stops = sections.map((section, index) => {
        const stop = document.createElement("a");
        const label = section.dataset.stop ?? section.id;
        stop.className = "pf-ruler-stop";
        stop.href = `#${section.id}`;
        stop.dataset.index = String(index);
        stop.setAttribute("aria-label", label);
        stop.style.setProperty("--p", `${toPx(stopsAt[index])}px`);
        stop.append(Object.assign(document.createElement("span"), { textContent: label }));
        return stop;
      });
      stopLayer.replaceChildren(...stops);

      lastTick = null;
      lastMajor = null;
      update();
    };

    const goTo = (index: number, fromTap: boolean) => {
      programmatic += 1;
      const offset = horizontal ? navHeight() + STRIP_HEIGHT : navHeight();
      const top = index === 0 ? 0 : sections[index].offsetTop - offset + 1;
      window.scrollTo({ top, behavior: prefersReducedMotion() ? "auto" : "smooth" });
      navSound.select();
      hapticPulse(10, fromTap);
      const done = () => {
        programmatic = Math.max(0, programmatic - 1);
        navSound.detent(index);
        update();
      };
      if ("onscrollend" in window) window.addEventListener("scrollend", done, { once: true });
      // Older Safari has no scrollend event; settle after a typical smooth-scroll duration.
      else globalThis.setTimeout(done, 700);
    };

    const onClick = (event: MouseEvent) => {
      const stop = (event.target as Element).closest<HTMLAnchorElement>(".pf-ruler-stop");
      if (!stop) return;
      event.preventDefault();
      goTo(Number(stop.dataset.index), true);
    };

    const onKeyDown = (event: KeyboardEvent) => {
      const stop = (document.activeElement as Element | null)?.closest<HTMLAnchorElement>(".pf-ruler-stop");
      const move = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[event.key];
      if (!stop || !move) return;
      event.preventDefault();
      stops[(Number(stop.dataset.index) + move + stops.length) % stops.length]?.focus();
    };

    // Phones: drag along the strip to scrub through the page; every tick passed gives feedback.
    let scrubbing = false;
    const scrubTo = (clientX: number) => {
      const rect = track.getBoundingClientRect();
      const ratio = Math.max(0, Math.min(1, (clientX - rect.left) / Math.max(length, 1)));
      window.scrollTo({ top: ratio * maxScroll, behavior: "auto" });
    };
    const onPointerDown = (event: PointerEvent) => {
      if (!horizontal || ((event.target as Element).closest(".pf-ruler-stop") && event.pointerType === "mouse")) return;
      scrubbing = true;
      track.setPointerCapture(event.pointerId);
      scrubTo(event.clientX);
    };
    const onPointerMove = (event: PointerEvent) => {
      if (scrubbing) scrubTo(event.clientX);
    };
    const onPointerUp = () => {
      scrubbing = false;
    };

    const onScroll = () => {
      if (!frame) {
        frame = window.requestAnimationFrame(() => {
          frame = 0;
          update();
        });
      }
    };

    // Lazy images and fonts change section offsets after mount, so re-measure on any resize.
    let layoutFrame = 0;
    const scheduleLayout = () => {
      if (!layoutFrame) {
        layoutFrame = window.requestAnimationFrame(() => {
          layoutFrame = 0;
          layout();
        });
      }
    };
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(scheduleLayout) : null;
    resizeObserver?.observe(document.body);

    track.addEventListener("click", onClick);
    ruler.addEventListener("keydown", onKeyDown);
    track.addEventListener("pointerdown", onPointerDown);
    track.addEventListener("pointermove", onPointerMove);
    track.addEventListener("pointerup", onPointerUp);
    track.addEventListener("pointercancel", onPointerUp);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", scheduleLayout);
    window.addEventListener("load", scheduleLayout);
    layout();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      if (layoutFrame) window.cancelAnimationFrame(layoutFrame);
      resizeObserver?.disconnect();
      track.removeEventListener("click", onClick);
      ruler.removeEventListener("keydown", onKeyDown);
      track.removeEventListener("pointerdown", onPointerDown);
      track.removeEventListener("pointermove", onPointerMove);
      track.removeEventListener("pointerup", onPointerUp);
      track.removeEventListener("pointercancel", onPointerUp);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", scheduleLayout);
      window.removeEventListener("load", scheduleLayout);
      registerHapticSwitch(null);
    };
  }, []);

  const toggleSound = () => {
    const next = navSound.toggle();
    setSoundOn(next);
    if (next) navSound.select();
  };

  // `switch` is not in React's attribute types; it turns the checkbox into the iOS switch that yields a haptic.
  const switchAttribute = { switch: "" } as Record<string, string>;

  return (
    <nav aria-label="Sections" className="pf-ruler" ref={rulerRef}>
      <span className="pf-ruler-count" ref={countRef} />
      <div className="pf-ruler-track" ref={trackRef}>
        <div className="pf-ruler-layer" ref={ticksRef} />
        <div className="pf-ruler-layer" ref={stopsRef} />
        <div aria-hidden="true" className="pf-ruler-needle" ref={needleRef} />
      </div>
      <button
        aria-label={soundOn ? "Turn navigation sounds off" : "Turn navigation sounds on"}
        aria-pressed={soundOn}
        className="pf-ruler-sound"
        onClick={toggleSound}
        type="button"
      >
        {soundOn ? <Volume2 aria-hidden="true" size={15} /> : <VolumeX aria-hidden="true" size={15} />}
      </button>
      <label aria-hidden="true" className="pf-haptic-switch" ref={switchRef}>
        <input tabIndex={-1} type="checkbox" {...switchAttribute} />
      </label>
    </nav>
  );
}
