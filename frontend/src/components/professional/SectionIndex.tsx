/**
 * Module: SectionIndex.tsx
 * Description: The professional page's section navigation. On desktops it is a list of
 * section names beside the content, with a line under the current name that grows as the
 * section is read. Below 860px it becomes a strip under the navigation bar: the current
 * name and one bar per section, which can be tapped or dragged to move through the page.
 *
 * Sections opt in with a `data-stop="Label"` attribute and an id. Reading progress is
 * written straight to each link's style on scroll; React re-renders only when the current
 * section changes.
 */
import type { KeyboardEvent, MouseEvent, PointerEvent } from "react";
import { useCallback, useEffect, useRef, useState } from "react";
import { hapticPulse, registerHapticSwitch } from "../../lib/navFeedback";
import { measureReading, scrollForPosition, type Reading } from "../../lib/sectionProgress";
import { scrollToSection } from "./ProfessionalChrome";

type Stop = { id: string; label: string };

// Movement before a press on the strip counts as a drag rather than a tap.
const DRAG_THRESHOLD_PX = 6;
// Smooth scrolling started by a tap passes other sections; they give no haptics meanwhile.
const JUMP_QUIET_MS = 900;

function findSections(): HTMLElement[] {
  return Array.from(document.querySelectorAll<HTMLElement>("[data-stop]"));
}

function pageMetrics(sections: HTMLElement[]) {
  return {
    tops: sections.map((section) => section.getBoundingClientRect().top + window.scrollY),
    viewport: window.innerHeight,
    maxScroll: Math.max(0, document.documentElement.scrollHeight - window.innerHeight),
  };
}

export function SectionIndex() {
  const linkRefs = useRef<Array<HTMLAnchorElement | null>>([]);
  const listRef = useRef<HTMLOListElement | null>(null);
  const switchRef = useRef<HTMLLabelElement | null>(null);
  const dragRef = useRef<{ startX: number; moved: boolean } | null>(null);
  const suppressClickRef = useRef(false);
  const quietUntilRef = useRef(0);
  const [stops, setStops] = useState<Stop[]>([]);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    registerHapticSwitch(switchRef.current);
    const sections = findSections();
    setStops(sections.map((section) => ({ id: section.id, label: section.dataset.stop ?? section.id })));

    let frame = 0;
    let lastCurrent: number | null = null;
    const update = () => {
      frame = 0;
      const reading: Reading = measureReading(window.scrollY, pageMetrics(sections));
      reading.progress.forEach((value, index) => linkRefs.current[index]?.style.setProperty("--read", value.toFixed(3)));
      if (reading.current === lastCurrent) return;
      if (lastCurrent !== null && performance.now() > quietUntilRef.current) hapticPulse(14);
      lastCurrent = reading.current;
      setCurrent(reading.current);
    };
    const schedule = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };

    // Lazy images and fonts move sections after mount, so re-measure when the page resizes.
    const resizeObserver = typeof ResizeObserver === "function" ? new ResizeObserver(schedule) : null;
    resizeObserver?.observe(document.body);
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    schedule();

    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      resizeObserver?.disconnect();
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
      registerHapticSwitch(null);
    };
  }, []);

  const onClick = (event: MouseEvent, id: string) => {
    event.preventDefault();
    if (suppressClickRef.current) {
      suppressClickRef.current = false;
      return;
    }
    quietUntilRef.current = performance.now() + JUMP_QUIET_MS;
    scrollToSection(id);
    hapticPulse(10, true);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    const move = ({ ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 } as Record<string, number>)[event.key];
    const focused = linkRefs.current.findIndex((link) => link === document.activeElement);
    if (!move || focused < 0) return;
    event.preventDefault();
    linkRefs.current[(focused + move + stops.length) % stops.length]?.focus();
  };

  /** Scrolls to the point of the page that matches a horizontal position on the strip. */
  const scrubTo = useCallback((clientX: number) => {
    const list = listRef.current;
    if (!list) return;
    const box = list.getBoundingClientRect();
    const sections = findSections();
    const position = Math.min(1, Math.max(0, (clientX - box.left) / Math.max(box.width, 1))) * sections.length;
    window.scrollTo({ top: scrollForPosition(position, pageMetrics(sections)), behavior: "auto" });
  }, []);

  const onPointerDown = (event: PointerEvent) => {
    suppressClickRef.current = false;
    // Only touch drags scrub; a mouse gets plain links.
    if (event.pointerType !== "mouse") dragRef.current = { startX: event.clientX, moved: false };
  };
  const onPointerMove = (event: PointerEvent<HTMLOListElement>) => {
    const drag = dragRef.current;
    // The vertical desktop list is not a scrubber.
    if (!drag || getComputedStyle(event.currentTarget).display !== "flex") return;
    if (!drag.moved && Math.abs(event.clientX - drag.startX) < DRAG_THRESHOLD_PX) return;
    if (!drag.moved) event.currentTarget.setPointerCapture(event.pointerId);
    drag.moved = true;
    scrubTo(event.clientX);
  };
  const onPointerEnd = () => {
    suppressClickRef.current = Boolean(dragRef.current?.moved);
    dragRef.current = null;
  };

  // `switch` is not in React's attribute types; it turns the checkbox into the iOS switch that yields a haptic.
  const switchAttribute = { switch: "" } as Record<string, string>;

  return (
    <nav aria-label="Sections" className="pf-index" onKeyDown={onKeyDown}>
      <span aria-hidden="true" className="pf-index-now">{stops[current]?.label}</span>
      <ol
        onPointerCancel={onPointerEnd}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerEnd}
        ref={listRef}
      >
        {stops.map((stop, index) => (
          <li key={stop.id}>
            <a
              aria-current={index === current ? "location" : undefined}
              aria-label={stop.label}
              draggable={false}
              href={`#${stop.id}`}
              onClick={(event) => onClick(event, stop.id)}
              ref={(node) => {
                linkRefs.current[index] = node;
              }}
            >
              <span>{stop.label}</span>
            </a>
          </li>
        ))}
      </ol>
      <label aria-hidden="true" className="pf-haptic-switch" ref={switchRef}>
        <input tabIndex={-1} type="checkbox" {...switchAttribute} />
      </label>
    </nav>
  );
}
